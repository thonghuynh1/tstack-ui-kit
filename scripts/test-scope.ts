import type { ChangedFile, StampKind } from "./sim-stamp.ts";
import { cachedPassHead, recordKindStamp, resolveScopeFiles } from "./sim-stamp.ts";
import {
  collectRepoSnapshot,
  computeFullTestFingerprint,
  recordFullTestPass,
  shortHash,
  shouldRecordStamp,
} from "./check-cache.ts";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { isFullCacheHit, tryRunPerFileFull } from "./test-cache-runner.ts";
import { env } from "node:process";
import { normalizePath } from "./check-cache-store.ts";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

interface ScopeOptions {
  readonly baseRef?: string;
  readonly dryRun?: boolean;
  readonly forceFull?: boolean;
  readonly kind?: StampKind;
  readonly noCache?: boolean;
  readonly passthrough?: readonly string[];
}
interface ScopePlan {
  readonly ignored: readonly string[];
  readonly targets: readonly string[];
}
interface RunRequest {
  readonly args: readonly string[];
  readonly full: boolean;
  readonly kind: StampKind;
  readonly passthrough: readonly string[];
}

const IGNORED_PREFIXES = [".scratch/", ".verification-evidence/", "docs/"] as const;
const UNIT_PROJECTS = ["--project", "app", "--project", "node", "--project", "lint"] as const;
const SIM_PROJECTS = ["--project", "sim"] as const;
const CODE_FILE = /\.(?:[cm]?[jt]sx?)$/u;
const UNIT_TEST_FILE = /\.test\.(?:[cm]?[jt]sx?)$/u;
const SIM_TEST_FILE = /\.sim\.ts$/u;
const MODULE_PATH = /^app\/modules\/(?<module>[^/]+)\//u;
const SMOKE_TIMEOUT_MS = "15000";
const SHORT_SHA_START = 0;
const SHORT_SHA_LEN = 7;
const ZERO = 0;
const ONE = 1;
const TWO = 2;
const SUCCESS = 0;
const FAILURE = 1;

function isIgnored(filePath: string): boolean {
  return IGNORED_PREFIXES.some((prefix) => filePath.startsWith(prefix)) || !CODE_FILE.test(filePath);
}
function existingPath(cwd: string, filePath: string): readonly string[] {
  if (existsSync(path.join(cwd, filePath))) {
    return [filePath];
  }
  return [];
}
function matchGroup(pattern: Readonly<RegExp>, text: string, key: string): string {
  const { groups } = pattern.exec(text) ?? {};
  if (groups) {
    return groups[key] ?? "";
  }
  return "";
}
function listMatchingFiles(rootDir: string, relDir: string, matcher: Readonly<RegExp>): readonly string[] {
  const absoluteDir = path.join(rootDir, relDir);
  if (!existsSync(absoluteDir)) {
    return [];
  }
  return readdirSync(absoluteDir, { encoding: "utf8", recursive: true })
    .map((entry) => normalizePath(path.posix.join(relDir, normalizePath(entry))))
    .filter((filePath) => matcher.test(filePath));
}
function unitTargetsForScript(cwd: string, filePath: string): readonly string[] {
  const baseName = path.posix.basename(filePath);
  const stem = baseName.replace(/\.(?:[cm]?[jt]s)$/u, "");
  return listMatchingFiles(cwd, "scripts/tests", UNIT_TEST_FILE).filter((testFile) => {
    const body = readFileSync(path.join(cwd, testFile), "utf8");
    return testFile.endsWith(`/${stem}.test.ts`) || body.includes(baseName);
  });
}
function unitTargetsForDirectory(cwd: string, filePath: string): readonly string[] {
  if (filePath.startsWith("src/")) {
    return listMatchingFiles(cwd, "test", UNIT_TEST_FILE);
  }
  if (filePath.startsWith("scripts/")) {
    return unitTargetsForScript(cwd, filePath);
  }
  if (filePath.startsWith("lint/")) {
    return listMatchingFiles(cwd, "lint", UNIT_TEST_FILE);
  }
  return [];
}
function unitTargetsForFile(cwd: string, filePath: string): readonly string[] {
  if (UNIT_TEST_FILE.test(filePath)) {
    return existingPath(cwd, filePath);
  }
  const mod = matchGroup(MODULE_PATH, filePath, "module");
  if (mod !== "") {
    return listMatchingFiles(cwd, `app/modules/${mod}/tests`, UNIT_TEST_FILE);
  }
  return unitTargetsForDirectory(cwd, filePath);
}
function simTargetsForFile(cwd: string, filePath: string): readonly string[] {
  if (filePath.endsWith(".sim.ts")) {
    return existingPath(cwd, filePath);
  }
  const mod = matchGroup(MODULE_PATH, filePath, "module");
  if (mod !== "") {
    return listMatchingFiles(cwd, `app/modules/${mod}/tests`, SIM_TEST_FILE);
  }
  return [];
}
function resolveTargets(cwd: string, filePath: string, kind: StampKind): readonly string[] {
  if (kind === "sim") {
    return simTargetsForFile(cwd, filePath);
  }
  return unitTargetsForFile(cwd, filePath);
}
function planDirectScope(cwd: string, files: readonly ChangedFile[], kind: StampKind): ScopePlan {
  const ignored: string[] = [];
  const targets = new Set<string>();
  for (const file of files) {
    const normalized = normalizePath(file.path);
    if (isIgnored(normalized)) {
      ignored.push(normalized);
    } else {
      for (const target of resolveTargets(cwd, normalized, kind)) {
        targets.add(target);
      }
    }
  }
  return {
    ignored: [...new Set(ignored)].toSorted((left, right) => left.localeCompare(right)),
    targets: [...targets].toSorted((left, right) => left.localeCompare(right)),
  };
}
function envForRun(kind: StampKind, full: boolean): Readonly<NodeJS.ProcessEnv> {
  if (kind !== "sim") {
    return env;
  }
  if (full) {
    return { ...env, DST_NO_SHRINK: "0", DST_PROFILE: "deep", HEGEL_DEFAULT_PROFILE: "deep" };
  }
  return { ...env, DST_NO_SHRINK: "1", DST_PROFILE: "smoke", HEGEL_DEFAULT_PROFILE: "smoke", SIM_NO_SHRINK: "1" };
}
function projectArgsFor(kind: StampKind, full: boolean): readonly string[] {
  if (kind === "unit") {
    return UNIT_PROJECTS;
  }
  if (full) {
    return SIM_PROJECTS;
  }
  return [...SIM_PROJECTS, "--testTimeout", SMOKE_TIMEOUT_MS];
}
function runAndStamp(cwd: string, request: RunRequest): number {
  const vitestEntry = path.join(cwd, "node_modules", "vitest", "vitest.mjs");
  const args = [...request.args, ...request.passthrough];
  const run = spawnSync(process.execPath, [vitestEntry, ...args], {
    cwd,
    env: envForRun(request.kind, request.full),
    stdio: "inherit",
  });
  const code = run.status ?? FAILURE;
  if (code === SUCCESS && shouldRecordStamp(request.passthrough)) {
    recordKindStamp(cwd, request.kind, request.full);
  }
  return code;
}
function runDirect(cwd: string, targets: readonly string[], options: ScopeOptions): number {
  const kind = options.kind ?? "unit";
  if (options.dryRun === true) {
    return SUCCESS;
  }
  if (targets.length === ZERO) {
    recordKindStamp(cwd, kind, false);
    return SUCCESS;
  }
  return runAndStamp(cwd, {
    args: ["run", ...projectArgsFor(kind, false), ...targets],
    full: false,
    kind,
    passthrough: options.passthrough ?? [],
  });
}
function runScoped(cwd: string, kind: StampKind, options: ScopeOptions): number {
  const cached = cachedPassHead(cwd, kind, options.dryRun === true);
  if (cached !== null) {
    console.log(`${kind}: PASS (cached for ${cached.slice(SHORT_SHA_START, SHORT_SHA_LEN)})`);
    return SUCCESS;
  }
  const { baseLabel, files } = resolveScopeFiles(cwd, options.baseRef ?? "", kind);
  const { targets } = planDirectScope(cwd, files, kind);
  if (targets.length === ZERO) {
    console.log(`${kind}: 0 direct test files against ${baseLabel}, skipping`);
  } else {
    console.log(
      `${kind}: running ${String(targets.length)} direct test file(s) against ${baseLabel}:\n  ${targets.join("\n  ")}`,
    );
  }
  return runDirect(cwd, targets, options);
}
function runFullBody(cwd: string, kind: StampKind, options: ScopeOptions): number {
  const passthrough = options.passthrough ?? [];
  const baseArgs = ["run", ...projectArgsFor(kind, true)];
  const perFileCode = tryRunPerFileFull(cwd, collectRepoSnapshot(cwd), {
    allowPerFile: options.dryRun !== true && options.noCache !== true,
    baseArgs,
    env: envForRun(kind, true),
    kind,
    passthrough,
  });
  if (perFileCode === null) {
    return runAndStamp(cwd, { args: baseArgs, full: true, kind, passthrough });
  }
  if (perFileCode === SUCCESS) {
    recordKindStamp(cwd, kind, true);
  }
  return perFileCode;
}
function runFullTests(cwd: string, kind: StampKind, options: ScopeOptions): number {
  const passthrough = options.passthrough ?? [];
  const cacheable = shouldRecordStamp(passthrough);
  const fp = computeFullTestFingerprint(cwd, { baseEnv: env, kind, passthrough });
  if (cacheable && isFullCacheHit(cwd, fp, options)) {
    console.log(`${kind}: PASS (cached ${shortHash(fp.hash)})`);
    return SUCCESS;
  }
  const code = runFullBody(cwd, kind, options);
  if (cacheable) {
    recordFullTestPass(cwd, fp, code);
  }
  return code;
}
function runScopedTests(cwd: string, options: ScopeOptions = {}): number {
  const kind = options.kind ?? "unit";
  if (options.forceFull === true) {
    return runFullTests(cwd, kind, options);
  }
  return runScoped(cwd, kind, options);
}
function readBaseFlag(flags: readonly string[]): string {
  const index = flags.indexOf("--base");
  if (index < ZERO) {
    return "";
  }
  const value = flags[index + ONE] ?? "";
  if (value === "") {
    throw new Error("--base expects a ref");
  }
  return value;
}
function parseScopeKind(flags: readonly string[]): StampKind {
  if (flags.includes("--sim")) {
    return "sim";
  }
  return "unit";
}
function splitScopeArgv(argv: readonly string[]): {
  readonly flags: readonly string[];
  readonly passthrough: readonly string[];
} {
  const sep = argv.indexOf("--");
  if (sep >= ZERO) {
    return { flags: argv.slice(ZERO, sep), passthrough: argv.slice(sep + ONE) };
  }
  return { flags: argv, passthrough: [] };
}
function parseScopeArgs(argv: readonly string[]): ScopeOptions {
  const { flags, passthrough } = splitScopeArgv(argv);
  const base: ScopeOptions = {
    baseRef: readBaseFlag(flags),
    dryRun: flags.includes("--dry-run"),
    forceFull: flags.includes("--full"),
    kind: parseScopeKind(flags),
    passthrough,
  };
  if (flags.includes("--no-cache")) {
    return { ...base, noCache: true };
  }
  return base;
}

if ((process.argv[ONE] ?? "") !== "" && import.meta.url === pathToFileURL(path.resolve(process.argv[ONE] ?? "")).href) {
  try {
    process.exitCode = runScopedTests(process.cwd(), parseScopeArgs(process.argv.slice(TWO)));
  } catch (error: unknown) {
    console.error(String(error));
    process.exitCode = FAILURE;
  }
}

export { parseScopeArgs, planDirectScope, runScopedTests };
export { shouldRecordStamp } from "./check-cache.ts";
export type { ScopeOptions, ScopePlan };
