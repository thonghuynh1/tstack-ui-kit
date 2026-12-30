import type { AcquireOptions, AcquireResult } from "./claim-store.ts";
import { DEFAULT_TTL_MINUTES, acquireClaim, listClaims, releaseClaim, renewClaim } from "./claim-store.ts";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ZERO = 0;
const ONE = 1;
const TWO = 2;
const SUCCESS = 0;
const FAILURE = 1;

function readFlagValue(args: readonly string[], flag: string): string {
  const index = args.indexOf(flag);
  if (index < ZERO) {
    return "";
  }
  return args[index + ONE] ?? "";
}
function parseTtlFlag(args: readonly string[]): number {
  const raw = readFlagValue(args, "--ttl");
  if (raw === "") {
    return DEFAULT_TTL_MINUTES;
  }
  const parsed = Math.trunc(Number(raw));
  if (Number.isNaN(parsed) || parsed <= ZERO) {
    throw new Error(`Invalid --ttl minutes: ${raw}`);
  }
  return parsed;
}
function runListCli(cwd: string): number {
  const claims = listClaims(cwd);
  if (claims.length === ZERO) {
    console.log("No active agent claims.");
    return SUCCESS;
  }
  for (const claim of claims) {
    console.log(`${claim.name} | ${claim.agent} | ${claim.branch} | ${claim.expiresAt} | ${claim.files.join(", ")}`);
  }
  return SUCCESS;
}
function buildAcquireOptions(claimName: string, flags: readonly string[]): AcquireOptions {
  const base: AcquireOptions = {
    files: readFlagValue(flags, "--files").split(","),
    name: claimName,
    ttlMinutes: parseTtlFlag(flags),
  };
  const agent = readFlagValue(flags, "--agent");
  if (agent === "") {
    return base;
  }
  return { ...base, agent };
}
function logAcquireConflicts(result: AcquireResult): void {
  for (const conflict of result.conflicts) {
    console.error(`CONFLICT ${conflict.existing.name} (${conflict.existing.agent}): ${conflict.files.join(", ")}`);
  }
}
function runAcquireCli(cwd: string, claimName: string, flags: readonly string[]): number {
  const result = acquireClaim(cwd, buildAcquireOptions(claimName, flags));
  if (!result.ok || !result.claim) {
    logAcquireConflicts(result);
    return FAILURE;
  }
  for (const holder of result.worktreeWarnings) {
    console.warn(
      `WORKTREE_WARNING ${holder.name} (${holder.agent}): ${holder.worktree} (stage only your claimed files or use a separate worktree)`,
    );
  }
  console.log(`CLAIMED ${result.claim.name} until ${result.claim.expiresAt}`);
  return SUCCESS;
}
function runRenewCli(cwd: string, claimName: string, flags: readonly string[]): number {
  const renewed = renewClaim(cwd, { name: claimName, ttlMinutes: parseTtlFlag(flags) });
  console.log(`RENEWED ${renewed.name} until ${renewed.expiresAt}`);
  return SUCCESS;
}
function runReleaseCli(cwd: string, claimName: string): number {
  if (releaseClaim(cwd, claimName)) {
    console.log(`RELEASED ${claimName}`);
    return SUCCESS;
  }
  console.log(`NO_CLAIM ${claimName}`);
  return SUCCESS;
}
function dispatchClaimCommand(cwd: string, command: string, argv: readonly string[]): number {
  const claimName = argv[ONE] ?? "";
  if (claimName === "") {
    throw new Error("Usage: pnpm claim <list|acquire|renew|release> <name> [--files a,b] [--ttl minutes]");
  }
  const flags = argv.slice(TWO);
  const handlers: Readonly<Record<string, () => number>> = {
    acquire: () => runAcquireCli(cwd, claimName, flags),
    release: () => runReleaseCli(cwd, claimName),
    renew: () => runRenewCli(cwd, claimName, flags),
  };
  const handler = handlers[command];
  if (!handler) {
    throw new Error(`Unknown claim command: ${command}`);
  }
  return handler();
}
function runClaimCli(cwd: string, argv: readonly string[]): number {
  const command = argv[ZERO] ?? "list";
  if (command === "list") {
    return runListCli(cwd);
  }
  return dispatchClaimCommand(cwd, command, argv);
}
if ((process.argv[ONE] ?? "") !== "" && import.meta.url === pathToFileURL(path.resolve(process.argv[ONE] ?? "")).href) {
  try {
    process.exitCode = runClaimCli(process.cwd(), process.argv.slice(TWO));
  } catch (error: unknown) {
    console.error(String(error));
    process.exitCode = FAILURE;
  }
}

export { acquireClaim, claimsDirFor, listClaims, releaseClaim, renewClaim } from "./claim-store.ts";
export { runClaimCli };
export type { AcquireOptions, AcquireResult, AgentClaim, OverlapConflict, RenewOptions } from "./claim-store.ts";
