import { expect, it } from "vitest";
import {
  lastGreenBaseRef,
  readFullPassStamp,
  readSimChangedStamp,
  readSimStamp,
  readTestChangedStamp,
  readTestStamp,
  resolveScopeFiles,
  writeFullPassStamp,
  writeSimChangedStamp,
  writeSimStamp,
  writeTestChangedStamp,
  writeTestStamp,
} from "../sim-stamp.ts";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { parseScopeArgs, planDirectScope, shouldRecordStamp } from "../test-scope.ts";
import path from "node:path";
import { removeTempDirSync } from "../temp-dir.ts";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const SHORT_SHA_START = 0;
const SHORT_SHA_LEN = 7;

function createSampleRepo(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "test-scope-"));
  mkdirSync(path.join(dir, "app/modules/tasks/lib"), { recursive: true });
  mkdirSync(path.join(dir, "app/modules/tasks/tests"), { recursive: true });
  mkdirSync(path.join(dir, "app/modules/http/tests"), { recursive: true });
  mkdirSync(path.join(dir, "scripts/tests"), { recursive: true });
  writeFileSync(path.join(dir, "app/modules/tasks/tests/service.test.ts"), "");
  writeFileSync(path.join(dir, "app/modules/tasks/tests/tasks.sim.ts"), "");
  writeFileSync(path.join(dir, "app/modules/http/tests/routes.test.ts"), "");
  writeFileSync(path.join(dir, "scripts/tests/dst.test.ts"), "");
  return dir;
}

it("selects only direct module tests and never pulls unrelated modules", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const dir = createSampleRepo();
  try {
    const unitPlan = planDirectScope(dir, [{ path: "app/modules/tasks/lib/service.ts", status: "M" }], "unit");
    const simPlan = planDirectScope(dir, [{ path: "app/modules/tasks/lib/service.ts", status: "M" }], "sim");

    expect(unitPlan.targets).toStrictEqual(["app/modules/tasks/tests/service.test.ts"]);
    expect(simPlan.targets).toStrictEqual(["app/modules/tasks/tests/tasks.sim.ts"]);
  } finally {
    removeTempDirSync(dir);
  }
});

it(
  "skips sim when the touched module has no sim files and never escalates on config or deletes",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    const dir = createSampleRepo();
    try {
      const simPlan = planDirectScope(
        dir,
        [
          { path: "app/modules/http/lib/routes.ts", status: "M" },
          { path: "package.json", status: "M" },
          { path: "app/modules/tasks/lib/deleted.ts", status: "D" },
        ],
        "sim",
      );

      expect(simPlan.targets).toStrictEqual(["app/modules/tasks/tests/tasks.sim.ts"]);

      const httpOnlySim = planDirectScope(dir, [{ path: "app/modules/http/lib/routes.ts", status: "M" }], "sim");

      expect(httpOnlySim.targets).toStrictEqual([]);
    } finally {
      removeTempDirSync(dir);
    }
  },
);

it("selects matching script tests and ignores docs and scratch files", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const dir = createSampleRepo();
  try {
    const plan = planDirectScope(
      dir,
      [
        { path: "scripts/dst.ts", status: "M" },
        { path: "docs/README.md", status: "M" },
        { path: ".scratch/notes.ts", status: "A" },
      ],
      "unit",
    );

    expect(plan.targets).toStrictEqual(["scripts/tests/dst.test.ts"]);
    expect(plan.ignored).toStrictEqual([".scratch/notes.ts", "docs/README.md"]);
  } finally {
    removeTempDirSync(dir);
  }
});

it("parses scope CLI arguments and detects filtered vitest passthrough args", { timeout: 10_000 }, () => {
  expect.hasAssertions();
  expect(parseScopeArgs(["--sim", "--base", "HEAD~1", "--dry-run", "--", "--maxWorkers=2"])).toStrictEqual({
    baseRef: "HEAD~1",
    dryRun: true,
    forceFull: false,
    kind: "sim",
    passthrough: ["--maxWorkers=2"],
  });
  expect(shouldRecordStamp(["--coverage", "--maxWorkers=2"])).toBe(true);
  expect(shouldRecordStamp(["--coverage", "-t", "only one"])).toBe(false);
});

function readAllStamps(dir: string): readonly (string | null)[] {
  return [
    readFullPassStamp(dir),
    readSimStamp(dir),
    readSimChangedStamp(dir),
    readTestStamp(dir),
    readTestChangedStamp(dir),
  ];
}

function writeAllStamps(dir: string, sha: string): void {
  writeFullPassStamp(dir, sha);
  writeSimStamp(dir, sha);
  writeSimChangedStamp(dir, sha);
  writeTestStamp(dir, sha);
  writeTestChangedStamp(dir, sha);
}

it("roundtrips full, sim, and test SHA stamps in a temporary directory", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const dir = mkdtempSync(path.join(tmpdir(), "scope-stamps-"));
  const sha = "0123456789abcdef0123456789abcdef01234567";
  try {
    expect(readAllStamps(dir)).toStrictEqual([null, null, null, null, null]);

    writeAllStamps(dir, sha);

    expect(readAllStamps(dir)).toStrictEqual([sha, sha, sha, sha, sha]);
  } finally {
    removeTempDirSync(dir);
  }
});

function gitCommit(dir: string, file: string, content: string): string {
  const full = path.join(dir, file);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, content, "utf8");
  spawnSync("git", ["add", file], { cwd: dir });
  spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "-q", "-m", file], {
    cwd: dir,
  });
  return spawnSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).stdout.trim();
}

function setupLastGreenRepo(dir: string): string {
  spawnSync("git", ["init", "-q"], { cwd: dir });
  gitCommit(dir, ".gitignore", "node_modules/\n");
  const greenSha = gitCommit(dir, "app/modules/tasks/lib/a.ts", "export const a = 1;\n");
  writeTestChangedStamp(dir, greenSha);
  gitCommit(dir, "app/modules/tasks/lib/a.ts", "export const a = 2;\n");
  gitCommit(dir, "docs/README.md", "# updated\n");
  return greenSha;
}

it("scopes against last-green-sha across multiple commits instead of HEAD~1", { timeout: 15_000 }, () => {
  expect.hasAssertions();

  const dir = mkdtempSync(path.join(tmpdir(), "last-green-"));
  try {
    const greenSha = setupLastGreenRepo(dir);
    const scoped = resolveScopeFiles(dir, "", "unit");

    expect(lastGreenBaseRef(dir, "unit")).toBe(greenSha);
    expect(scoped.baseLabel).toBe(`last-green:${greenSha.slice(SHORT_SHA_START, SHORT_SHA_LEN)}`);
    expect(scoped.files.map((entry) => entry.path)).toContain("app/modules/tasks/lib/a.ts");
  } finally {
    removeTempDirSync(dir);
  }
});
