import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tstackUi } from "./src/vite.ts";

export default defineConfig({
  base: "./",
  plugins: [react(), ...tstackUi()],
});
