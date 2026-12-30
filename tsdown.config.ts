import { defineConfig } from "tsdown";

export default defineConfig({
  clean: true,
  copy: ["src/styles/styles.css"],
  dts: true,
  entry: { index: "src/index.ts", vite: "src/vite.ts" },
  fixedExtension: false,
  format: "esm",
  outDir: "dist",
  platform: "neutral",
  tsconfig: "tsconfig.api.json",
});
