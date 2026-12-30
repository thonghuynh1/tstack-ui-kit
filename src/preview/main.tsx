import { ThemeProvider, applyStoredTheme } from "../index.ts";
import { PreviewApp } from "./app.tsx";
import { createRoot } from "react-dom/client";

applyStoredTheme();

const rootElement = document.querySelector("#root");
if (rootElement !== null) {
  createRoot(rootElement).render(
    <ThemeProvider>
      <PreviewApp />
    </ThemeProvider>,
  );
}
