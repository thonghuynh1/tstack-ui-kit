import { execFileSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { readFileSync } from "node:fs";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const GIT_BIN = "git";
const EMPTY = 0;

function pnpmBin(): string {
  if (process.platform === "win32") {
    return "pnpm.cmd";
  }
  return "pnpm";
}

function runCmd(bin: string, args: readonly string[], capture = false): string {
  let stdio: "inherit" | ["ignore", "pipe", "inherit"] = "inherit";
  if (capture) {
    stdio = ["ignore", "pipe", "inherit"];
  }
  const result = execFileSync(bin, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    shell: bin.endsWith(".cmd"),
    stdio,
  });
  if (typeof result === "string") {
    return result.trim();
  }
  return "";
}

function hasVersionField(value: unknown): value is { readonly version: unknown } {
  return typeof value === "object" && value !== null && "version" in value;
}

function extractVersion(parsed: unknown): string {
  if (!hasVersionField(parsed)) {
    throw new Error("Invalid package.json");
  }
  if (typeof parsed.version !== "string" || parsed.version.length === EMPTY) {
    throw new Error("package.json missing version");
  }
  return parsed.version;
}

function readPackageVersion(): string {
  const raw = readFileSync(path.join(REPO_ROOT, "package.json"), "utf8");
  return extractVersion(JSON.parse(raw));
}

function assertCleanMain(): void {
  const branch = runCmd(GIT_BIN, ["rev-parse", "--abbrev-ref", "HEAD"], true);
  if (branch !== "main") {
    throw new Error(`release must run from main (current branch: ${branch})`);
  }
  const dirty = runCmd(GIT_BIN, ["status", "--porcelain"], true);
  if (dirty.length > EMPTY) {
    throw new Error("working tree must be clean before running release");
  }
}

function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }
  return new Error(String(value));
}

function restoreMainSafely(hasPrimaryError: boolean): void {
  try {
    runCmd(GIT_BIN, ["reset", "--mixed"]);
    runCmd(GIT_BIN, ["checkout", "main"]);
  } catch (cleanupError: unknown) {
    if (!hasPrimaryError) {
      throw toError(cleanupError);
    }
    console.error("Failed to restore main after tagging error:", cleanupError);
  }
}

function commitAndTagDist(tag: string, forceTag: boolean): void {
  let tagFlag = "-a";
  if (forceTag) {
    tagFlag = "-fa";
  }
  runCmd(GIT_BIN, ["add", "-f", "dist"]);
  runCmd(GIT_BIN, ["commit", "--no-verify", "-m", `release: ${tag}`]);
  runCmd(GIT_BIN, ["tag", tagFlag, tag, "-m", tag]);
}

function tagDetachedDist(mainSha: string, tag: string, forceTag: boolean): void {
  runCmd(GIT_BIN, ["checkout", "--detach", mainSha]);
  let hasPrimaryError = true;
  try {
    commitAndTagDist(tag, forceTag);
    hasPrimaryError = false;
  } finally {
    restoreMainSafely(hasPrimaryError);
  }
}

function pushTag(tag: string, forceTag: boolean): void {
  const args = ["push", "--no-verify"];
  if (forceTag) {
    args.push("--force");
  }
  args.push("origin", `refs/tags/${tag}`);
  runCmd(GIT_BIN, args);
}

function publishRelease(mainSha: string, tag: string, forceTag: boolean): void {
  runCmd(GIT_BIN, ["push", "--no-verify", "origin", "main"]);
  tagDetachedDist(mainSha, tag, forceTag);
  pushTag(tag, forceTag);
  console.log(`RELEASED ${tag} -> github:thonghuynh1/tstack-ui-kit#${tag}`);
}

function main(): void {
  assertCleanMain();
  const tag = `v${readPackageVersion()}`;
  const mainSha = runCmd(GIT_BIN, ["rev-parse", "HEAD"], true);
  runCmd(pnpmBin(), ["check"]);
  runCmd(pnpmBin(), ["build"]);
  if (process.argv.includes("--dry-run")) {
    console.log(`dry-run OK: would publish ${tag} from ${mainSha} with dist/`);
    return;
  }
  publishRelease(mainSha, tag, process.argv.includes("--force"));
}

main();
