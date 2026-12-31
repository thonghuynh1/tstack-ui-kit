import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { removeTempDirSync } from "../scripts/temp-dir.ts";
import { tmpdir } from "node:os";

const JSON_INDENT = 2;
const EXPECTED_PRIMITIVE_EXPORTS = [
  "Badge",
  "Button",
  "Card",
  "Dialog",
  "Input",
  "MultiSelect",
  "Select",
  "Textarea",
  "ThemeProvider",
  "ThemeToggle",
] as const;

const EXPECTED_SEMANTIC_UTILITIES = [
  "bg-background",
  "text-foreground",
  "bg-card",
  "text-muted-foreground",
  "border-border",
  "text-destructive",
  "bg-red-600",
  "px-6",
  "rounded-xl",
  "rounded-full",
] as const;

function pnpmCommand(): { readonly command: string; readonly shell: boolean } {
  if (process.platform === "win32") {
    return { command: "pnpm.cmd", shell: true };
  }
  return { command: "pnpm", shell: false };
}

function runPnpm(cwd: string, args: readonly string[]): string {
  const { command, shell } = pnpmCommand();
  return execFileSync(command, [...args], {
    cwd,
    encoding: "utf8",
    shell,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function findCssBundle(assetsDir: string): string {
  const files = readdirSync(assetsDir);
  const cssFile = files.find((name) => name.endsWith(".css")) ?? "";
  if (cssFile === "") {
    throw new Error(`No CSS bundle found in ${assetsDir}`);
  }
  return readFileSync(path.join(assetsDir, cssFile), "utf8");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readObjectKeys(record: Record<string, unknown>, field: string): readonly string[] {
  const value = record[field];
  if (isRecord(value)) {
    return Object.keys(value);
  }
  return [];
}

function readDependencyKeys(manifestPath: string): readonly string[] {
  const parsed: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!isRecord(parsed)) {
    return [];
  }
  return [...readObjectKeys(parsed, "dependencies"), ...readObjectKeys(parsed, "devDependencies")];
}

function writeConsumerPackageJson(consumerDir: string, tarballPath: string): void {
  const manifest = {
    dependencies: {
      react: "^19.3.1",
      "react-dom": "^19.3.1",
      "tstack-ui-kit": `file:${tarballPath}`,
    },
    devDependencies: {
      "@vitejs/plugin-react": "^6.3.0",
      vite: "^8.4.0",
    },
    name: "tstack-ui-pack-consumer",
    private: true,
    type: "module",
  };
  writeFileSync(path.join(consumerDir, "package.json"), JSON.stringify(manifest, null, JSON_INDENT));
}

function writeConsumerMainFile(consumerDir: string): void {
  writeFileSync(
    path.join(consumerDir, "src", "main.tsx"),
    [
      'import "tstack-ui-kit/styles.css";',
      'import { createRoot } from "react-dom/client";',
      'import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Dialog, Input, MultiSelect, Select, Textarea, ThemeProvider, ThemeToggle, applyStoredTheme, themes, type SelectItemOption } from "tstack-ui-kit";',
      "applyStoredTheme();",
      'const options: readonly SelectItemOption[] = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];',
      "const rootEl = document.getElementById('root');",
      "if (rootEl) {",
      "  createRoot(rootEl).render(",
      "    <ThemeProvider>",
      '      <main className="bg-background text-foreground bg-card text-muted-foreground border-border text-destructive dark:bg-card" data-theme-count={themes.length}>',
      "        <ThemeToggle />",
      '        <Button className="bg-red-600 px-6">Save</Button>',
      '        <Badge variant="success">Ready</Badge>',
      "        <Card>",
      "          <CardHeader>",
      "            <CardTitle>Order</CardTitle>",
      "            <CardDescription>Details</CardDescription>",
      "          </CardHeader>",
      "          <CardContent>",
      '            <Input aria-label="Name" placeholder="Name" />',
      '            <Textarea aria-label="Notes" placeholder="Notes" />',
      '            <Select aria-label="Role" items={options} onValueChange={() => {}} value="a" />',
      '            <MultiSelect aria-label="Tags" items={options} onValueChange={() => {}} value={["a"]} />',
      "          </CardContent>",
      "          <CardFooter>Done</CardFooter>",
      "        </Card>",
      '        <Dialog onOpenChange={() => {}} open={false} title="Confirm">',
      "          <p>Ready</p>",
      "        </Dialog>",
      "      </main>",
      "    </ThemeProvider>,",
      "  );",
      "}",
    ].join("\n"),
  );
}

function writeConsumerAppFiles(consumerDir: string): void {
  mkdirSync(path.join(consumerDir, "src"), { recursive: true });
  writeFileSync(
    path.join(consumerDir, "vite.config.ts"),
    [
      'import { defineConfig } from "vite";',
      'import react from "@vitejs/plugin-react";',
      'import { tstackUi } from "tstack-ui-kit/vite";',
      "export default defineConfig({ plugins: [react(), ...tstackUi()] });",
    ].join("\n"),
  );
  writeFileSync(
    path.join(consumerDir, "index.html"),
    '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  );
  writeConsumerMainFile(consumerDir);
}

function packTarball(repoRoot: string, packDir: string): string {
  runPnpm(repoRoot, ["build"]);
  runPnpm(repoRoot, ["pack", "--pack-destination", packDir]);
  const tgzName = readdirSync(packDir).find((name) => name.endsWith(".tgz")) ?? "";
  return path.join(packDir, tgzName);
}

function prepareConsumerDirs(scratchDir: string): { readonly consumerDir: string; readonly packDir: string } {
  const packDir = path.join(scratchDir, "pack");
  const consumerDir = path.join(scratchDir, "consumer");
  mkdirSync(packDir, { recursive: true });
  mkdirSync(consumerDir, { recursive: true });
  return { consumerDir, packDir };
}

function installAndBuildConsumer(
  consumerDir: string,
  tarballPath: string,
): {
  readonly css: string;
  readonly depKeys: readonly string[];
} {
  writeConsumerPackageJson(consumerDir, tarballPath);
  writeConsumerAppFiles(consumerDir);
  runPnpm(consumerDir, ["install", "--no-frozen-lockfile"]);
  runPnpm(consumerDir, ["exec", "vite", "build"]);
  return {
    css: findCssBundle(path.join(consumerDir, "dist", "assets")),
    depKeys: readDependencyKeys(path.join(consumerDir, "package.json")),
  };
}

function readInstalledDist(consumerDir: string): { readonly dts: string; readonly js: string } {
  const installedDistDir = path.join(consumerDir, "node_modules", "tstack-ui-kit", "dist");
  return {
    dts: readFileSync(path.join(installedDistDir, "index.d.ts"), "utf8"),
    js: readFileSync(path.join(installedDistDir, "index.js"), "utf8"),
  };
}

function buildStrictConsumer(): {
  readonly css: string;
  readonly depKeys: readonly string[];
  readonly dts: string;
  readonly js: string;
  readonly tarballExists: boolean;
} {
  const repoRoot = path.resolve(import.meta.dirname, "..");
  const scratchDir = mkdtempSync(path.join(tmpdir(), "tstack-ui-pack-"));
  try {
    const { consumerDir, packDir } = prepareConsumerDirs(scratchDir);
    const tarballPath = packTarball(repoRoot, packDir);
    const result = installAndBuildConsumer(consumerDir, tarballPath);
    return { ...result, ...readInstalledDist(consumerDir), tarballExists: existsSync(tarballPath) };
  } finally {
    removeTempDirSync(scratchDir);
  }
}

function hasForbiddenDependency(depKeys: readonly string[]): boolean {
  return depKeys.some((key) => key.includes("tailwindcss") || key.startsWith("@ui-sdk"));
}

function findMissingExports(bundle: string): readonly string[] {
  return EXPECTED_PRIMITIVE_EXPORTS.filter((name) => !bundle.includes(name));
}

function findMissingUtilities(css: string): readonly string[] {
  return EXPECTED_SEMANTIC_UTILITIES.filter((utility) => !css.includes(utility));
}

it("builds strict-pnpm Vite consumer from packed tstack-ui-kit tarball", { timeout: 120_000 }, () => {
  expect.hasAssertions();

  const { css, depKeys, dts, js, tarballExists } = buildStrictConsumer();

  expect([
    tarballExists,
    hasForbiddenDependency(depKeys),
    dts.includes("@ui-sdk/"),
    findMissingExports(dts),
    findMissingExports(js),
  ]).toStrictEqual([true, false, false, [], []]);
  expect(css).toContain("#efeee9");
  expect([css.includes("#181816"), css.includes(".dark"), css.includes("ui-sdk")]).toStrictEqual([true, true, true]);
  expect([/\[data-theme=["']?dark["']?\]/u.test(css), findMissingUtilities(css)]).toStrictEqual([true, []]);
});
