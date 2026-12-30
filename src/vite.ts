import type { PluginOption } from "vite";
import tailwindcss from "@tailwindcss/vite";

function tstackUi(): PluginOption[] {
  return [tailwindcss()];
}

export { tstackUi };
