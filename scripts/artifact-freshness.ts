import { computeCodeFingerprint, shortHash } from "./check-cache.ts";
import { existsSync, readFileSync } from "node:fs";
import { cleanHeadSha } from "./sim-stamp.ts";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";

interface FreshnessResult {
  readonly currentHead: string | null;
  readonly fresh: boolean;
  readonly reason: string;
  readonly recordedSha: string | null;
}

const FIRST = 0;
const ONE = 1;
const TWO = 2;
const SHORT_SHA_LEN = 7;
const SUCCESS = 0;
const FAILURE = 1;
const SHA_KEYS = ["headSha", "commit", "gitSha"] as const;

function sha256File(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function isPlainRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJsonObject(artifactPath: string): Readonly<Record<string, unknown>> | null {
  try {
    const parsed: unknown = JSON.parse(readFileSync(artifactPath, "utf8"));
    if (isPlainRecord(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function readStringField(parsed: Readonly<Record<string, unknown>>, key: string): string | null {
  const value = parsed[key];
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }
  return null;
}

function readRecordedSha(parsed: Readonly<Record<string, unknown>>): string | null {
  for (const key of SHA_KEYS) {
    const val = readStringField(parsed, key);
    if (val !== null) {
      return val;
    }
  }
  return null;
}

function checkOneInputHash(cwd: string, relPath: string, expected: unknown): string | null {
  if (typeof expected !== "string") {
    return null;
  }
  const target = path.resolve(cwd, relPath);
  if (!existsSync(target)) {
    return `tracked input missing: ${relPath}`;
  }
  if (sha256File(target) !== expected) {
    return `tracked input changed since verification: ${relPath}`;
  }
  return null;
}

function checkInputHashes(cwd: string, parsed: Readonly<Record<string, unknown>>): string | null {
  const hashes = parsed["inputHashes"];
  if (!isPlainRecord(hashes)) {
    return null;
  }
  for (const [relPath, expected] of Object.entries(hashes)) {
    const mismatch = checkOneInputHash(cwd, relPath, expected);
    if (mismatch !== null) {
      return mismatch;
    }
  }
  return null;
}

function staleResult(currentHead: string | null, recordedSha: string | null, reason: string): FreshnessResult {
  return { currentHead, fresh: false, reason, recordedSha };
}

function headMismatchReason(recordedSha: string, currentHead: string): string {
  const rec = recordedSha.slice(FIRST, SHORT_SHA_LEN);
  const cur = currentHead.slice(FIRST, SHORT_SHA_LEN);
  return `STALE: recorded ${rec} != HEAD ${cur}`;
}

function finalizeFreshness(
  cwd: string,
  parsed: Readonly<Record<string, unknown>>,
  meta: { readonly currentHead: string | null; readonly recordedSha: string },
): FreshnessResult {
  const hashMismatch = checkInputHashes(cwd, parsed);
  if (hashMismatch !== null) {
    return staleResult(meta.currentHead, meta.recordedSha, `STALE: ${hashMismatch}`);
  }
  return { currentHead: meta.currentHead, fresh: true, reason: "fresh", recordedSha: meta.recordedSha };
}

function verifyCodeHashArtifact(
  cwd: string,
  parsed: Readonly<Record<string, unknown>>,
  recordedCodeHash: string,
): FreshnessResult {
  const current = computeCodeFingerprint(cwd);
  const currentHead = cleanHeadSha(cwd);
  const recordedSha = readRecordedSha(parsed) ?? recordedCodeHash;
  if (!current.clean) {
    return staleResult(currentHead, recordedSha, "code working tree is dirty");
  }
  if (recordedCodeHash !== current.hash) {
    return staleResult(
      currentHead,
      recordedSha,
      `STALE: codeHash ${shortHash(recordedCodeHash)} != current ${shortHash(current.hash)}`,
    );
  }
  return finalizeFreshness(cwd, parsed, { currentHead, recordedSha });
}

function verifyHeadAndHashes(
  cwd: string,
  parsed: Readonly<Record<string, unknown>>,
  recordedSha: string,
): FreshnessResult {
  const currentHead = cleanHeadSha(cwd);
  if (currentHead === null) {
    return staleResult(null, recordedSha, "working tree is dirty");
  }
  if (recordedSha !== currentHead) {
    return staleResult(currentHead, recordedSha, headMismatchReason(recordedSha, currentHead));
  }
  return finalizeFreshness(cwd, parsed, { currentHead, recordedSha });
}

function verifyParsedArtifact(cwd: string, parsed: Readonly<Record<string, unknown>>): FreshnessResult {
  const recordedCodeHash = readStringField(parsed, "codeHash");
  if (recordedCodeHash !== null) {
    return verifyCodeHashArtifact(cwd, parsed, recordedCodeHash);
  }
  const recordedSha = readRecordedSha(parsed);
  if (recordedSha === null) {
    return staleResult(cleanHeadSha(cwd), null, "artifact missing headSha");
  }
  return verifyHeadAndHashes(cwd, parsed, recordedSha);
}

function checkArtifactFreshness(cwd: string, artifactPath: string): FreshnessResult {
  if (!existsSync(artifactPath)) {
    return staleResult(cleanHeadSha(cwd), null, "artifact missing");
  }
  const parsed = parseJsonObject(artifactPath);
  if (parsed === null) {
    return staleResult(cleanHeadSha(cwd), null, "artifact is not a valid JSON object");
  }
  return verifyParsedArtifact(cwd, parsed);
}

function runFreshnessCli(cwd: string, argv: readonly string[]): number {
  const target = argv[FIRST] ?? "";
  if (target === "") {
    console.error("Usage: node scripts/artifact-freshness.ts <artifact.json>");
    return FAILURE;
  }
  const result = checkArtifactFreshness(cwd, path.resolve(cwd, target));
  if (!result.fresh) {
    console.error(result.reason);
    return FAILURE;
  }
  console.log(`FRESH ${target} (${result.recordedSha ?? ""})`);
  return SUCCESS;
}

if ((process.argv[ONE] ?? "") !== "" && import.meta.url === pathToFileURL(path.resolve(process.argv[ONE] ?? "")).href) {
  process.exitCode = runFreshnessCli(process.cwd(), process.argv.slice(TWO));
}

export { checkArtifactFreshness, runFreshnessCli };
export type { FreshnessResult };
