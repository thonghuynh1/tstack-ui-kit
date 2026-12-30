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

function deleteRemoteTagIfForced(tag: string, forceTag: boolean): void {
  if (!forceTag) {
    return;
  }
  try {
    runCmd(GIT_BIN, ["push", "--no-verify", "origin", `:refs/tags/${tag}`]);
  } catch {
    console.log(`Remote tag ${tag} did not exist yet; continuing.`);
  }
}

function tagDetachedDist(mainSha: string, tag: string, forceTag: boolean): void {
  let tagFlag = "-a";
  if (forceTag) {
    tagFlag = "-fa";
  }
  runCmd(GIT_BIN, ["checkout", "--detach", mainSha]);
  try {
    runCmd(GIT_BIN, ["add", "-f", "dist"]);
    runCmd(GIT_BIN, ["commit", "--no-verify", "-m", `release: ${tag}`]);
    runCmd(GIT_BIN, ["tag", tagFlag, tag, "-m", tag]);
  } finally {
    runCmd(GIT_BIN, ["checkout", "main"]);
  }
}

function pushMainAndTag(tag: string, forceTag: boolean): void {
  runCmd(GIT_BIN, ["push", "--no-verify", "origin", "main"]);
  deleteRemoteTagIfForced(tag, forceTag);
  runCmd(GIT_BIN, ["push", "--no-verify", "origin", tag]);
}

function publishRelease(mainSha: string, tag: string, forceTag: boolean): void {
  tagDetachedDist(mainSha, tag, forceTag);
  pushMainAndTag(tag, forceTag);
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
