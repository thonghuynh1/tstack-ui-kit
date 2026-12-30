import { argv } from "node:process";
import { defineConfig } from "vitest/config";
import { resolveMaxWorkers } from "./scripts/resource-budget.ts";

function workerMode(): "coverage" | "unit" {
  if (argv.includes("--coverage")) {
    return "coverage";
  }
  return "unit";
}

export default defineConfig({
  test: {
    coverage: {
      exclude: ["src/preview/**", "src/**/*.test.*"],
      include: ["src/**/*.{ts,tsx}"],
      provider: "v8",
    },
    maxWorkers: resolveMaxWorkers(workerMode()),
    projects: [
      {
        extends: true,
        test: {
          environment: "jsdom",
          include: ["test/**/*.test.tsx"],
          name: "app",
        },
      },
      {
        extends: true,
        test: {
          environment: "node",
          include: ["test/**/*.test.ts", "scripts/**/*.test.ts"],
          name: "node",
          testTimeout: 120_000,
        },
      },
      { extends: true, test: { include: ["lint/**/*.test.js"], name: "lint" } },
    ],
  },
});
