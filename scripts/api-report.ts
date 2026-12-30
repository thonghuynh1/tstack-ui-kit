import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const DECLARATIONS = "dist/index.d.ts";
const REPORT = "api/tstack-ui-kit.api.md";
const REPORT_FLAG = "--report=";
const SUCCESS = 0;
const FAILURE = 1;
const HEADER = [
  "# `tstack-ui-kit` API report",
  "",
  "The public surface of `src/index.ts`, bundled into one declaration file: every type a caller sees, wherever it is defined. `pnpm check` fails when it and the code disagree; after a deliberate change to the surface, run `pnpm api:write` and commit the result.",
  "",
];

function reportFile(): string {
  const flag = process.argv.find((argument) => argument.startsWith(REPORT_FLAG)) ?? "";
  if (flag === "") {
    return REPORT;
  }
  return flag.slice(REPORT_FLAG.length);
}

function committed(file: string): string {
  if (existsSync(file)) {
    return readFileSync(file, "utf8");
  }
  return "";
}

function rendered(): string {
  return [...HEADER, "```ts", readFileSync(DECLARATIONS, "utf8").trimEnd(), "```", ""].join("\n");
}

const report = reportFile();
const build = spawnSync("pnpm exec tsdown --log-level error", { encoding: "utf8", shell: true });
if (build.status !== SUCCESS || !existsSync(DECLARATIONS)) {
  console.error(`error api-report: ${DECLARATIONS} could not be built.\n${build.stdout}${build.stderr}`);
  process.exitCode = FAILURE;
} else if (process.argv.includes("--write")) {
  writeFileSync(report, rendered());
} else if (committed(report) !== rendered()) {
  console.error(
    `error api-report: ${report} doesn't match the HTTP module's declarations. If the change to its surface is deliberate, run pnpm api:write and commit ${report}.`,
  );
  process.exitCode = FAILURE;
}
