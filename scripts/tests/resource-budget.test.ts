import { expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { planWorkerBudget, withHeavyRunLock } from "../resource-budget.ts";
import path from "node:path";
import { removeTempDirSync } from "../temp-dir.ts";
import { tmpdir } from "node:os";

const GIB = 1_073_741_824;
const ONE = 1;
const TWO = 2;
const FOUR = 4;
const FIVE = 5;
const SIX = 6;
const SIXTEEN = 16;
const DEAD_PID = 999_999_999;
const POLL_MS = 10;
const SHORT_WAIT_MS = 200;

it("throttles worker count down to 1 when free RAM drops near reserve", { timeout: 5000 }, () => {
  expect.hasAssertions();

  const workers = planWorkerBudget({
    cpuCount: SIXTEEN,
    freeMemoryBytes: FIVE * GIB,
    mode: "unit",
  });

  expect(workers).toBe(ONE);
});

it("scales workers up to mode caps when free RAM is plentiful", { timeout: 5000 }, () => {
  expect.hasAssertions();

  expect(planWorkerBudget({ cpuCount: SIXTEEN, freeMemoryBytes: SIXTEEN * GIB, mode: "unit" })).toBe(SIX);
  expect(planWorkerBudget({ cpuCount: SIXTEEN, freeMemoryBytes: SIXTEEN * GIB, mode: "sim" })).toBe(FOUR);
  expect(planWorkerBudget({ cpuCount: SIXTEEN, freeMemoryBytes: SIXTEEN * GIB, mode: "coverage" })).toBe(FOUR);
  expect(planWorkerBudget({ cpuCount: SIXTEEN, freeMemoryBytes: SIXTEEN * GIB, mode: "sim-io" })).toBe(TWO);
});

it("honors explicit requestedWorkers overrides", { timeout: 5000 }, () => {
  expect.hasAssertions();

  const workers = planWorkerBudget({
    cpuCount: SIXTEEN,
    freeMemoryBytes: TWO * GIB,
    mode: "unit",
    requestedWorkers: TWO,
  });

  expect(workers).toBe(TWO);
});

it("acquires, reclaims stale locks, and releases the heavy run lock", { timeout: 5000 }, () => {
  expect.hasAssertions();

  const dir = mkdtempSync(path.join(tmpdir(), "heavy-lock-"));
  const lockPath = path.join(dir, "test.lock");
  try {
    writeFileSync(
      lockPath,
      JSON.stringify({ cwd: dir, label: "dead-job", pid: DEAD_PID, startedAt: Date.now() }),
      "utf8",
    );
    const result = withHeavyRunLock("live-job", () => "ok", {
      lockPath,
      maxWaitMs: SHORT_WAIT_MS,
      pollIntervalMs: POLL_MS,
    });

    expect(result).toBe("ok");
  } finally {
    removeTempDirSync(dir);
  }
});
