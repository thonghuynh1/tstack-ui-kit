import {
  TSTACK_THEME_STORAGE_KEY,
  ThemeProvider,
  ThemeToggle,
  applyStoredTheme,
  parseStoredTheme,
  resolveDarkMode,
  themes,
  useTheme,
} from "../src/index.ts";
import { expect, it } from "vitest";
import type { JSX } from "react";
import type { StoredThemeState } from "../src/index.ts";
import { act } from "react";
import { createRoot } from "react-dom/client";

function setupStorage(): void {
  globalThis.localStorage.clear();
  document.documentElement.classList.remove("dark");
  delete document.documentElement.dataset["theme"];
}

function applyModeToStorageAndDom(mode: "light" | "dark" | "system"): StoredThemeState {
  globalThis.localStorage.setItem(TSTACK_THEME_STORAGE_KEY, JSON.stringify({ mode, theme: "projections" }));
  return applyStoredTheme(document, globalThis.localStorage);
}

function dispatchThemeStorageEvent(key: string, mode: "light" | "dark"): void {
  act(() => {
    globalThis.dispatchEvent(
      new StorageEvent("storage", {
        key,
        newValue: JSON.stringify({ mode, theme: "projections" }),
      }),
    );
  });
}

function ThemeProbe(): JSX.Element {
  const { mode, resolvedMode, theme } = useTheme();
  return (
    <div data-mode={mode} data-resolved={resolvedMode} data-testid="probe" data-theme-id={theme}>
      <ThemeToggle />
    </div>
  );
}

interface MountedProbe {
  readonly getProbe: () => HTMLElement;
  readonly getButton: () => HTMLButtonElement;
  readonly unmount: () => void;
}

function mountThemeProbe(): MountedProbe {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
  });
  return {
    getButton(): HTMLButtonElement {
      const btn = container.querySelector("button");
      if (btn === null) {
        throw new TypeError("Expected ThemeToggle button");
      }
      return btn;
    },
    getProbe(): HTMLElement {
      const el = container.querySelector('[data-testid="probe"]');
      if (!(el instanceof HTMLElement)) {
        throw new TypeError("Expected ThemeProbe element");
      }
      return el;
    },
    unmount(): void {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function mountDarkStorageProbe(): MountedProbe {
  setupStorage();
  applyModeToStorageAndDom("dark");
  return mountThemeProbe();
}

function clickToggle(mounted: MountedProbe): void {
  act(() => {
    mounted.getButton().click();
  });
}

function readDomDarkFlags(): readonly [string, boolean] {
  return [document.documentElement.dataset["theme"] ?? "", document.documentElement.classList.contains("dark")];
}

it("exposes projections default theme and falls back safely on empty or corrupt storage", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(themes).toStrictEqual([{ id: "projections", label: "Projections" }]);
  expect(TSTACK_THEME_STORAGE_KEY).toBe("tstack-ui:theme");
  expect(parseStoredTheme(null)).toStrictEqual({ mode: "light", theme: "projections" });
  expect(parseStoredTheme("{bad")).toStrictEqual({ mode: "light", theme: "projections" });
  expect(parseStoredTheme(JSON.stringify({ mode: "neon", theme: "other" }))).toStrictEqual({
    mode: "light",
    theme: "projections",
  });
});

it("parses valid stored dark and system theme states and resolves dark mode", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(parseStoredTheme(JSON.stringify({ mode: "dark", theme: "projections" }))).toStrictEqual({
    mode: "dark",
    theme: "projections",
  });
  expect(parseStoredTheme(JSON.stringify({ mode: "system", theme: "projections" }))).toStrictEqual({
    mode: "system",
    theme: "projections",
  });
  expect([resolveDarkMode("light", true), resolveDarkMode("dark", false)]).toStrictEqual([false, true]);
  expect([resolveDarkMode("system", true), resolveDarkMode("system", false)]).toStrictEqual([true, false]);
});

it(
  "applies and clears both data-theme='dark' and .dark on documentElement via applyStoredTheme",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    setupStorage();
    const darkApplied = applyModeToStorageAndDom("dark");

    expect(darkApplied).toStrictEqual({ mode: "dark", theme: "projections" });
    expect(readDomDarkFlags()).toStrictEqual(["dark", true]);

    applyModeToStorageAndDom("light");

    expect(readDomDarkFlags()).toStrictEqual(["", false]);
  },
);

it("persists ThemeToggle clicks to localStorage and updates both html dark selectors", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  setupStorage();
  const mounted = mountThemeProbe();
  try {
    expect(mounted.getProbe().dataset["resolved"]).toBe("light");

    clickToggle(mounted);

    expect(mounted.getProbe().dataset["resolved"]).toBe("dark");
    expect(readDomDarkFlags()).toStrictEqual(["dark", true]);
    expect(globalThis.localStorage.getItem(TSTACK_THEME_STORAGE_KEY)).toBe(
      JSON.stringify({ mode: "dark", theme: "projections" }),
    );
  } finally {
    mounted.unmount();
  }
});

it("syncs live on StorageEvent for tstack-ui:theme while ignoring unrelated keys", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const mounted = mountDarkStorageProbe();
  try {
    dispatchThemeStorageEvent("unrelated-key", "light");

    expect(mounted.getProbe().dataset["resolved"]).toBe("dark");

    dispatchThemeStorageEvent(TSTACK_THEME_STORAGE_KEY, "light");

    expect(mounted.getProbe().dataset["resolved"]).toBe("light");
    expect(readDomDarkFlags()).toStrictEqual(["", false]);
  } finally {
    mounted.unmount();
  }
});
