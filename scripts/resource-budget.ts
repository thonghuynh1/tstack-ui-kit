import { availableParallelism, freemem, tmpdir } from "node:os";
import { closeSync, openSync, readFileSync, unlinkSync, writeSync } from "node:fs";
import { env } from "node:process";
import path from "node:path";

type WorkerMode = "coverage" | "sim" | "sim-io" | "unit";

interface WorkerBudgetInput {
  readonly cpuCount: number;
  readonly freeMemoryBytes: number;
  readonly mode: WorkerMode;
  readonly requestedWorkers?: number | null;
}

interface HeavyLockPayload {
  readonly cwd: string;
  readonly label: string;
  readonly pid: number;
  readonly startedAt: number;
}

interface HeavyLockOptions {
  readonly lockPath?: string;
  readonly maxWaitMs?: number;
  readonly pollIntervalMs?: number;
  readonly staleAfterMs?: number;
}

const BYTES_PER_MIB = 1_048_576;
const BYTES_PER_GIB = 1_073_741_824;
const RESERVE_GIB = 4;
const RESERVE_BYTES = RESERVE_GIB * BYTES_PER_GIB;
const MIN_WORKERS = 1;
const HALF = 2;
const SIM_IO_CAP = 2;
const COVERAGE_CPU_CAP = 4;
const SIM_CPU_CAP = 4;
const UNIT_CPU_CAP = 6;
const UNIT_MIB = 1280;
const SIM_MIB = 1536;
const HEAVY_GIB = 2;
const UNIT_PER_WORKER_BYTES = UNIT_MIB * BYTES_PER_MIB;
const SIM_PER_WORKER_BYTES = SIM_MIB * BYTES_PER_MIB;
const HEAVY_PER_WORKER_BYTES = HEAVY_GIB * BYTES_PER_GIB;
const ZERO = 0;
const RADIX = 10;
const DEFAULT_POLL_MS = 250;
const DEFAULT_MAX_WAIT_MS = 600_000;
const DEFAULT_STALE_MS = 1_800_000;
const INT32_BYTES = 4;
const SLEEP_BUFFER = new Int32Array(new SharedArrayBuffer(INT32_BYTES));
const SLEEP_INDEX = 0;
const SLEEP_VALUE = 0;
const DEFAULT_LOCK_FILE = "my-work-heavy-test.lock";

function bytesPerWorkerFor(mode: WorkerMode): number {
  if (mode === "unit") {
    return UNIT_PER_WORKER_BYTES;
  }
  if (mode === "sim") {
    return SIM_PER_WORKER_BYTES;
  }
  return HEAVY_PER_WORKER_BYTES;
}

function cpuCapFor(mode: WorkerMode, cpuCount: number): number {
  const halfCpus = Math.max(MIN_WORKERS, Math.floor(cpuCount / HALF));
  if (mode === "sim-io") {
    return Math.min(SIM_IO_CAP, halfCpus);
  }
  if (mode === "coverage") {
    return Math.min(COVERAGE_CPU_CAP, halfCpus);
  }
  if (mode === "sim") {
    return Math.min(SIM_CPU_CAP, halfCpus);
  }
  return Math.min(UNIT_CPU_CAP, halfCpus);
}

function parsePositiveInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^[0-9]+$/u.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, RADIX);
  if (!Number.isSafeInteger(parsed) || parsed < MIN_WORKERS) {
    return null;
  }
  return parsed;
}

function planWorkerBudget(input: WorkerBudgetInput): number {
  if (typeof input.requestedWorkers === "number" && input.requestedWorkers >= MIN_WORKERS) {
    return Math.floor(input.requestedWorkers);
  }
  const availableBytes = Math.max(ZERO, input.freeMemoryBytes - RESERVE_BYTES);
  const ramWorkers = Math.max(MIN_WORKERS, Math.floor(availableBytes / bytesPerWorkerFor(input.mode)));
  return Math.max(MIN_WORKERS, Math.min(cpuCapFor(input.mode, input.cpuCount), ramWorkers));
}

function resolveMaxWorkers(mode: WorkerMode, baseEnv: Readonly<NodeJS.ProcessEnv> = env): number {
  const raw = baseEnv["TEST_WORKERS"] ?? baseEnv["TSTACK_TEST_WORKERS"] ?? "";
  return planWorkerBudget({
    cpuCount: availableParallelism(),
    freeMemoryBytes: freemem(),
    mode,
    requestedWorkers: parsePositiveInt(raw),
  });
}

function sleepSync(ms: number): void {
  Atomics.wait(SLEEP_BUFFER, SLEEP_INDEX, SLEEP_VALUE, ms);
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}

function isLockPayload(
  value: Readonly<Record<string, unknown>>,
): value is Readonly<Record<string, unknown>> & HeavyLockPayload {
  const stringsOk = typeof value["cwd"] === "string" && typeof value["label"] === "string";
  const numbersOk = typeof value["pid"] === "number" && typeof value["startedAt"] === "number";
  return stringsOk && numbersOk;
}

function readLockPayload(lockPath: string): HeavyLockPayload | null {
  try {
    const parsed: unknown = JSON.parse(readFileSync(lockPath, "utf8"));
    if (!isRecord(parsed) || !isLockPayload(parsed)) {
      return null;
    }
    return { cwd: parsed.cwd, label: parsed.label, pid: parsed.pid, startedAt: parsed.startedAt };
  } catch {
    return null;
  }
}

function isProcessAlive(pid: number): boolean {
  if (pid <= ZERO) {
    return false;
  }
  try {
    process.kill(pid, ZERO);
    return true;
  } catch (error: unknown) {
    return isRecord(error) && error["code"] === "EPERM";
  }
}

function isStaleLock(payload: HeavyLockPayload | null, staleAfterMs: number): boolean {
  if (payload === null) {
    return true;
  }
  if (Date.now() - payload.startedAt > staleAfterMs) {
    return true;
  }
  return !isProcessAlive(payload.pid);
}

function tryCreateLock(lockPath: string, payload: HeavyLockPayload): boolean {
  try {
    const fd = openSync(lockPath, "wx");
    try {
      writeSync(fd, `${JSON.stringify(payload)}\n`, null, "utf8");
    } finally {
      closeSync(fd);
    }
    return true;
  } catch {
    return false;
  }
}

function unlinkQuietly(lockPath: string): void {
  try {
    unlinkSync(lockPath);
  } catch (error: unknown) {
    if (!isRecord(error) || error["code"] !== "ENOENT") {
      console.error(`heavy-lock: unlink failed for ${lockPath}`);
    }
  }
}

function releaseLock(lockPath: string, ownerPid: number): void {
  const existing = readLockPayload(lockPath);
  if (existing !== null && existing.pid !== ownerPid) {
    return;
  }
  unlinkQuietly(lockPath);
}

function reclaimIfStale(lockPath: string, staleAfterMs: number): HeavyLockPayload | null {
  const existing = readLockPayload(lockPath);
  if (!isStaleLock(existing, staleAfterMs)) {
    return existing;
  }
  unlinkQuietly(lockPath);
  return null;
}

function announceWait(holder: HeavyLockPayload | null, announced: boolean): boolean {
  if (holder !== null && !announced) {
    console.log(`heavy-lock: waiting for ${holder.label} (pid ${String(holder.pid)})`);
    return true;
  }
  return announced;
}

interface AcquireConfig {
  readonly deadline: number;
  readonly lockPath: string;
  readonly payload: HeavyLockPayload;
  readonly pollMs: number;
  readonly staleMs: number;
}

function pollLock(config: AcquireConfig): boolean {
  let announced = false;
  while (Date.now() <= config.deadline) {
    if (tryCreateLock(config.lockPath, config.payload)) {
      return true;
    }
    announced = announceWait(reclaimIfStale(config.lockPath, config.staleMs), announced);
    sleepSync(config.pollMs);
  }
  return false;
}

function acquireLock(label: string, lockPath: string, options: HeavyLockOptions): boolean {
  return pollLock({
    deadline: Date.now() + (options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS),
    lockPath,
    payload: { cwd: process.cwd(), label, pid: process.pid, startedAt: Date.now() },
    pollMs: options.pollIntervalMs ?? DEFAULT_POLL_MS,
    staleMs: options.staleAfterMs ?? DEFAULT_STALE_MS,
  });
}

function withHeavyRunLock<Result>(label: string, action: () => Result, options: HeavyLockOptions = {}): Result {
  if (env["HEAVY_LOCK"] === "off") {
    return action();
  }
  const lockPath = options.lockPath ?? path.join(tmpdir(), DEFAULT_LOCK_FILE);
  const acquired = acquireLock(label, lockPath, options);
  try {
    return action();
  } finally {
    if (acquired) {
      releaseLock(lockPath, process.pid);
    }
  }
}

export { planWorkerBudget, resolveMaxWorkers, withHeavyRunLock };
export type { HeavyLockOptions, WorkerBudgetInput, WorkerMode };
