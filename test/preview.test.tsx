import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import { PreviewApp } from "../src/preview/app.tsx";
import { ThemeProvider } from "../src/index.ts";

const EXPECTED_MIN_BUTTONS = 16;
const EXPECTED_MIN_BADGES = 7;
const EXPECTED_MIN_CARDS = 2;

const REQUIRED_SELECTORS = [
  'input[data-slot="input"]',
  'textarea[data-slot="textarea"]',
  '[data-slot="select-trigger"]',
  '[data-slot="combobox-chips"]',
  '[data-slot="theme-toggle"]',
] as const;

function resetThemeDom(): void {
  globalThis.localStorage.clear();
  document.documentElement.classList.remove("dark");
  delete document.documentElement.dataset["theme"];
}

function readDomDarkState(): readonly [string, boolean] {
  return [document.documentElement.dataset["theme"] ?? "", document.documentElement.classList.contains("dark")];
}

function readPreviewSummary(container: HTMLElement): {
  readonly countsSatisfied: boolean;
  readonly missingControls: readonly string[];
} {
  const buttonCount = container.querySelectorAll('[data-slot="button"]').length;
  const badgeCount = container.querySelectorAll('[data-slot="badge"]').length;
  const cardCount = container.querySelectorAll('[data-slot="card"]').length;
  return {
    countsSatisfied:
      buttonCount >= EXPECTED_MIN_BUTTONS && badgeCount >= EXPECTED_MIN_BADGES && cardCount >= EXPECTED_MIN_CARDS,
    missingControls: REQUIRED_SELECTORS.filter((selector) => container.querySelector(selector) === null),
  };
}

function driveDialogPreview(container: HTMLElement): readonly [boolean, boolean] {
  clickElement(findByText(container, '[data-slot="button"]', "Open Dialog"));
  const dialog = queryRequiredElement(document.body, '[role="dialog"]');
  const hasTitle = dialog.textContent.includes("Preview Dialog");
  clickElement(findByText(dialog, '[data-slot="button"]', "Confirm"));
  return [hasTitle, document.body.querySelector('[role="dialog"]') === null];
}

function driveThemeToggle(
  container: HTMLElement,
): readonly [readonly [string, boolean], readonly [string, boolean], readonly [string, boolean]] {
  const before = readDomDarkState();
  const toggle = queryRequiredElement(container, '[data-slot="theme-toggle"]');
  clickElement(toggle);
  const dark = readDomDarkState();
  clickElement(toggle);
  const restored = readDomDarkState();
  return [before, dark, restored];
}

function driveMockupStudioSwitch(container: HTMLElement): readonly [boolean, boolean] {
  clickElement(findByText(container, "button", "Mockups Studio"));
  const hasInitial = container.textContent.includes("Order #418 — Shared UI Workbench");
  clickElement(queryRequiredElement(container, '[data-slot="dropdown-trigger"]'));
  clickElement(findByText(document.body, '[data-slot="dropdown-item"]', "Fabric — Surface Directory"));
  const hasSwitched = container.textContent.includes("Waiter Board (/)");
  return [hasInitial, hasSwitched];
}

function runPreviewScenario(): {
  readonly dialogOutcome: readonly [boolean, boolean];
  readonly mockupSwitch: readonly [boolean, boolean];
  readonly summary: ReturnType<typeof readPreviewSummary>;
  readonly themeStates: ReturnType<typeof driveThemeToggle>;
} {
  resetThemeDom();
  const rendered = renderIntoDom(
    <ThemeProvider>
      <PreviewApp />
    </ThemeProvider>,
  );

  try {
    const dialogOutcome = driveDialogPreview(rendered.container);
    const summary = readPreviewSummary(rendered.container);
    const themeStates = driveThemeToggle(rendered.container);
    const mockupSwitch = driveMockupStudioSwitch(rendered.container);
    return { dialogOutcome, mockupSwitch, summary, themeStates };
  } finally {
    rendered.unmount();
    resetThemeDom();
  }
}

it("renders PreviewApp with all 9 controls and toggles light/dark mode", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const { dialogOutcome, mockupSwitch, summary, themeStates } = runPreviewScenario();

  expect(summary).toStrictEqual({ countsSatisfied: true, missingControls: [] });

  expect(dialogOutcome).toStrictEqual([true, true]);

  expect(mockupSwitch).toStrictEqual([true, true]);

  expect(themeStates).toStrictEqual([
    ["", false],
    ["dark", true],
    ["", false],
  ]);
});
