import { Resizable, ResizableHandle, ResizablePanel } from "../src/index.ts";
import { expect, it } from "vitest";
import { queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { act } from "react";

const INITIAL_SIZE = 60;
const MIN_SIZE = 30;
const MAX_SIZE = 85;
const EXPECTED_AFTER_ARROW = 65;

function dispatchKey(target: HTMLElement, key: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
  });
}

function dispatchDoubleClick(target: HTMLElement): void {
  act(() => {
    target.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  });
}

function readHandleStep(handle: HTMLElement, action: () => void): string {
  action();
  return handle.getAttribute("aria-valuenow") ?? "";
}

function exerciseResizable(container: HTMLElement): Readonly<Record<string, string | boolean>> {
  const root = queryRequiredElement(container, '[data-slot="resizable"]');
  const handle = queryRequiredElement(container, '[data-slot="resizable-handle"]');
  return {
    afterArrow: readHandleStep(handle, () => {
      dispatchKey(handle, "ArrowRight");
    }),
    afterEnd: readHandleStep(handle, () => {
      dispatchKey(handle, "End");
    }),
    afterReset: readHandleStep(handle, () => {
      dispatchDoubleClick(handle);
    }),
    hasCustomHandleClass: handle.className.includes("w-4") && !handle.className.includes("w-3"),
    initial: handle.getAttribute("aria-valuenow") ?? "",
    styleVar: root.style.getPropertyValue("--resizable-size"),
  };
}

function runResizableScenario(): Readonly<Record<string, string | boolean>> {
  const rendered = renderIntoDom(
    <Resizable className="gap-1" defaultSize={INITIAL_SIZE} maxSize={MAX_SIZE} minSize={MIN_SIZE}>
      <ResizablePanel className="bg-card" panel="primary">
        <span>Left</span>
      </ResizablePanel>
      <ResizableHandle className="w-4" />
      <ResizablePanel panel="secondary">
        <span>Right</span>
      </ResizablePanel>
    </Resizable>,
  );
  try {
    return exerciseResizable(rendered.container);
  } finally {
    rendered.unmount();
  }
}

it(
  "resizes via keyboard, clamps to min/max, resets on double-click, and applies className overrides",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runResizableScenario()).toStrictEqual({
      afterArrow: String(EXPECTED_AFTER_ARROW),
      afterEnd: String(MAX_SIZE),
      afterReset: String(INITIAL_SIZE),
      hasCustomHandleClass: true,
      initial: String(INITIAL_SIZE),
      styleVar: `${String(INITIAL_SIZE)}%`,
    });
  },
);
