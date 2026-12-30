import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { env } from "node:process";
import path from "node:path";
import { spawnSync } from "node:child_process";

interface ChangedFile {
  readonly path: string;
  readonly status: string;
}

type StampKind = "sim" | "unit";

const FULL_STAMP = ["node_modules", ".cache", "full-pass-sha"] as const;
const SIM_STAMP = ["node_modules", ".cache", "sim-pass-sha"] as const;
const SIM_CHANGED_STAMP = ["node_modules", ".cache", "sim-changed-pass-sha"] as const;
const TEST_STAMP = ["node_modules", ".cache", "test-pass-sha"] as const;
const TEST_CHANGED_STAMP = ["node_modules", ".cache", "test-changed-pass-sha"] as const;
const PORCELAIN_ARGS = ["status", "--porcelain", "--", ".", ":(exclude).scratch", ":(exclude).verification-evidence"];
const SUCCESS = 0;
const ZERO = 0;
const FIRST = 0;
const SECOND = 1;
const THIRD = 2;
const SHORT_SHA_LEN = 7;
const RENAMED = "R";

function readStampFile(file: string): string | null {
  if (!existsSync(file)) {
    return null;
  }
  const sha = readFileSync(file, "utf8").trim();
  if (sha === "") {
    return null;
  }
  return sha;
}

function writeStampFile(file: string, sha: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${sha.trim()}\n`, "utf8");
}

function readFullPassStamp(cwd: string): string | null {
  return readStampFile(path.join(cwd, ...FULL_STAMP));
}
function writeFullPassStamp(cwd: string, sha: string): void {
  writeStampFile(path.join(cwd, ...FULL_STAMP), sha);
}
function readSimStamp(cwd: string): string | null {
  return readStampFile(path.join(cwd, ...SIM_STAMP));
}
function writeSimStamp(cwd: string, sha: string): void {
  writeStampFile(path.join(cwd, ...SIM_STAMP), sha);
}
function readSimChangedStamp(cwd: string): string | null {
  return readStampFile(path.join(cwd, ...SIM_CHANGED_STAMP));
}
function writeSimChangedStamp(cwd: string, sha: string): void {
  writeStampFile(path.join(cwd, ...SIM_CHANGED_STAMP), sha);
}
function readTestStamp(cwd: string): string | null {
  return readStampFile(path.join(cwd, ...TEST_STAMP));
}
function writeTestStamp(cwd: string, sha: string): void {
  writeStampFile(path.join(cwd, ...TEST_STAMP), sha);
}
function readTestChangedStamp(cwd: string): string | null {
  return readStampFile(path.join(cwd, ...TEST_CHANGED_STAMP));
}
function writeTestChangedStamp(cwd: string, sha: string): void {
  writeStampFile(path.join(cwd, ...TEST_CHANGED_STAMP), sha);
}

function runGit(cwd: string, args: readonly string[]): { readonly ok: boolean; readonly stdout: string } {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  return { ok: result.status === SUCCESS, stdout: result.stdout.trim() };
}
function refExists(cwd: string, ref: string): boolean {
  return runGit(cwd, ["rev-parse", "--verify", "--quiet", ref]).ok;
}
function originHeadRef(cwd: string): string | null {
  const originHead = runGit(cwd, ["symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD"]);
  if (originHead.ok && originHead.stdout !== "" && refExists(cwd, originHead.stdout)) {
    return originHead.stdout;
  }
  return null;
}
function defaultBaseRef(cwd: string): string {
  const head = originHeadRef(cwd);
  if (head !== null) {
    return head;
  }
  if (refExists(cwd, "origin/main")) {
    return "origin/main";
  }
  if (refExists(cwd, "main")) {
    return "main";
  }
  return "HEAD";
}
function parentHeadRef(cwd: string): string {
  if (refExists(cwd, "HEAD~1")) {
    return "HEAD~1";
  }
  return defaultBaseRef(cwd);
}
function toChangedFile(status: string, firstPath: string, secondPath: string): ChangedFile | null {
  if (status === "" || firstPath === "") {
    return null;
  }
  if (status.startsWith(RENAMED) && secondPath !== "") {
    return { path: secondPath, status: RENAMED };
  }
  return { path: firstPath, status };
}
function parseNameStatusOutput(output: string): readonly ChangedFile[] {
  return output
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((line) => {
      const parts = line.split("\t");
      return toChangedFile(parts[FIRST] ?? "", parts[SECOND] ?? "", parts[THIRD] ?? "");
    })
    .filter((entry): entry is ChangedFile => entry !== null);
}
function untrackedFiles(cwd: string): readonly ChangedFile[] {
  const result = runGit(cwd, ["ls-files", "--others", "--exclude-standard"]);
  if (!result.ok || result.stdout === "") {
    return [];
  }
  return result.stdout
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((filePath) => ({ path: filePath, status: "A" }));
}
function collectWorkingTreeFiles(cwd: string): readonly ChangedFile[] {
  const staged = parseNameStatusOutput(runGit(cwd, ["diff", "--cached", "--name-status"]).stdout);
  const unstaged = parseNameStatusOutput(runGit(cwd, ["diff", "--name-status"]).stdout);
  return [...staged, ...unstaged, ...untrackedFiles(cwd)];
}
function collectChangedFiles(cwd: string, baseRef: string): readonly ChangedFile[] {
  if (baseRef === "" || baseRef === "HEAD") {
    return collectWorkingTreeFiles(cwd);
  }
  const committed = parseNameStatusOutput(runGit(cwd, ["diff", "--name-status", `${baseRef}...HEAD`]).stdout);
  return [...committed, ...collectWorkingTreeFiles(cwd)];
}
function commitDistanceToHead(cwd: string, sha: string): number | null {
  if (!refExists(cwd, sha) || !runGit(cwd, ["merge-base", "--is-ancestor", sha, "HEAD"]).ok) {
    return null;
  }
  const result = runGit(cwd, ["rev-list", "--count", `${sha}..HEAD`]);
  if (!result.ok) {
    return null;
  }
  const count = Math.trunc(Number(result.stdout));
  if (Number.isNaN(count)) {
    return null;
  }
  return count;
}
function passingStampsForKind(cwd: string, kind?: StampKind): readonly string[] {
  const raw = [readFullPassStamp(cwd)];
  if (kind === "sim") {
    raw.unshift(readSimChangedStamp(cwd), readSimStamp(cwd));
  } else {
    raw.unshift(readTestChangedStamp(cwd), readTestStamp(cwd));
  }
  return [...new Set(raw.filter((sha): sha is string => sha !== null && sha !== ""))];
}
function lastGreenBaseRef(cwd: string, kind?: StampKind): string | null {
  let bestSha: string | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const sha of passingStampsForKind(cwd, kind)) {
    const distance = commitDistanceToHead(cwd, sha);
    if (distance !== null && distance < bestDistance) {
      bestDistance = distance;
      bestSha = sha;
    }
  }
  return bestSha;
}
function currentHeadSha(cwd: string): string | null {
  const head = runGit(cwd, ["rev-parse", "HEAD"]);
  if (!head.ok || head.stdout === "") {
    return null;
  }
  return head.stdout;
}

function fallbackScopeFiles(
  cwd: string,
  kind?: StampKind,
): { readonly baseLabel: string; readonly files: readonly ChangedFile[] } {
  const head = currentHeadSha(cwd);
  const lastGreen = lastGreenBaseRef(cwd, kind);
  if (lastGreen !== null && head !== null && lastGreen !== head) {
    return {
      baseLabel: `last-green:${lastGreen.slice(FIRST, SHORT_SHA_LEN)}`,
      files: collectChangedFiles(cwd, lastGreen),
    };
  }
  const dirty = collectWorkingTreeFiles(cwd);
  if (dirty.length > ZERO) {
    return { baseLabel: "working-tree", files: dirty };
  }
  const parent = parentHeadRef(cwd);
  return { baseLabel: parent, files: collectChangedFiles(cwd, parent) };
}

function resolveScopeFiles(
  cwd: string,
  explicitBase: string,
  kind?: StampKind,
): { readonly baseLabel: string; readonly files: readonly ChangedFile[] } {
  if (explicitBase !== "") {
    return { baseLabel: explicitBase, files: collectChangedFiles(cwd, explicitBase) };
  }
  const checkBase = (env["TSTACK_CHECK_BASE"] ?? "").trim();
  if (checkBase !== "" && refExists(cwd, checkBase)) {
    return { baseLabel: checkBase, files: collectChangedFiles(cwd, checkBase) };
  }
  return fallbackScopeFiles(cwd, kind);
}

function cleanHeadSha(cwd: string): string | null {
  const status = runGit(cwd, PORCELAIN_ARGS);
  if (!status.ok || status.stdout !== "") {
    return null;
  }
  return currentHeadSha(cwd);
}

function matchesStamp(cwd: string, kind: StampKind, head: string): boolean {
  if (kind === "sim") {
    return readSimStamp(cwd) === head || readSimChangedStamp(cwd) === head;
  }
  return readTestStamp(cwd) === head || readTestChangedStamp(cwd) === head;
}

function cachedPassHead(cwd: string, kind: StampKind, dryRun: boolean): string | null {
  if (dryRun) {
    return null;
  }
  const head = cleanHeadSha(cwd);
  if (head !== null && (readFullPassStamp(cwd) === head || matchesStamp(cwd, kind, head))) {
    return head;
  }
  return null;
}

function writeKindStamps(
  cwd: string,
  head: string,
  options: { readonly full: boolean; readonly kind: StampKind },
): void {
  if (options.kind === "sim") {
    writeSimChangedStamp(cwd, head);
    if (options.full) {
      writeSimStamp(cwd, head);
    }
    return;
  }
  writeTestChangedStamp(cwd, head);
  if (options.full) {
    writeTestStamp(cwd, head);
  }
}

function recordKindStamp(cwd: string, kind: StampKind, full: boolean): void {
  const head = cleanHeadSha(cwd);
  if (head !== null) {
    writeKindStamps(cwd, head, { full, kind });
  }
}

export {
  cachedPassHead,
  cleanHeadSha,
  collectChangedFiles,
  defaultBaseRef,
  lastGreenBaseRef,
  readFullPassStamp,
  readSimChangedStamp,
  readSimStamp,
  readTestChangedStamp,
  readTestStamp,
  recordKindStamp,
  resolveScopeFiles,
  writeFullPassStamp,
  writeSimChangedStamp,
  writeSimStamp,
  writeTestChangedStamp,
  writeTestStamp,
};
export type { ChangedFile, StampKind };
