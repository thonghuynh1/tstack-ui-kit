import {
  ControlledDialog,
  ControlledMultiSelect,
  ControlledSelect,
  clickElement,
  dispatchKey,
  findByText,
  hasOverridePair,
  queryRequiredElement,
  queryRequiredInput,
  renderIntoDom,
  setInputText,
} from "./components-harness.tsx";
import { Dialog } from "../src/index.ts";
import { act } from "react";

async function selectBetaWithKeyboard(trigger: HTMLElement): Promise<void> {
  act(() => {
    trigger.focus();
  });
  dispatchKey(trigger, "ArrowDown");
  await act(async () => {
    await Promise.resolve();
  });
  const listbox = queryRequiredElement(document.body, '[role="listbox"]');
  dispatchKey(listbox, "ArrowDown");
  dispatchKey(listbox, "Enter");
}

async function driveSelectCase(): Promise<{
  readonly changes: readonly string[];
  readonly result: { readonly ariaLabel: string | null; readonly overrideApplied: boolean };
}> {
  const changes: string[] = [];
  const rendered = renderIntoDom(
    <ControlledSelect
      onChange={(nextValue) => {
        changes.push(nextValue);
      }}
    />,
  );
  try {
    const trigger = queryRequiredElement(rendered.container, '[data-slot="select-trigger"]');
    clickElement(trigger);
    clickElement(findByText(document.body, '[role="option"]', "Blocked"));
    clickElement(findByText(document.body, '[role="option"]', "Alpha"));
    await selectBetaWithKeyboard(trigger);
    return {
      changes,
      result: {
        ariaLabel: trigger.getAttribute("aria-label"),
        overrideApplied: hasOverridePair(trigger, ["bg-background", "px-3"]),
      },
    };
  } finally {
    rendered.unmount();
  }
}

function selectAndFilterMulti(container: HTMLElement): {
  readonly emptyText: string;
  readonly inputLabel: string | null;
  readonly overrideApplied: boolean;
  readonly selectedChipCount: number;
} {
  const chipsContainer = queryRequiredElement(container, '[data-slot="combobox-chips"]');
  const input = queryRequiredInput(container, '[data-slot="combobox-input"]');
  clickElement(queryRequiredElement(container, '[data-slot="combobox-trigger"]'));
  clickElement(findByText(document.body, '[role="option"]', "Alpha"));
  clickElement(findByText(document.body, '[role="option"]', "Beta"));
  const selectedChipCount = container.querySelectorAll('[data-slot="combobox-chip"]').length;
  setInputText(input, "zzzz-no-match");
  const emptyText = queryRequiredElement(document.body, '[data-slot="combobox-empty"]').textContent;
  setInputText(input, "");
  return {
    emptyText,
    inputLabel: input.getAttribute("aria-label"),
    overrideApplied: hasOverridePair(chipsContainer, ["bg-background", "px-2.5"]),
    selectedChipCount,
  };
}

function removeTwoChips(container: HTMLElement): number {
  clickElement(queryRequiredElement(container, '[data-slot="combobox-chip-remove"]'));
  clickElement(queryRequiredElement(container, '[data-slot="combobox-chip-remove"]'));
  return container.querySelectorAll('[data-slot="combobox-chip"]').length;
}

function driveMultiSelectCase(): {
  readonly changes: readonly string[][];
  readonly initial: ReturnType<typeof selectAndFilterMulti>;
  readonly remaining: number;
} {
  const changes: string[][] = [];
  const rendered = renderIntoDom(
    <ControlledMultiSelect
      onChange={(nextValue) => {
        changes.push(nextValue);
      }}
    />,
  );
  try {
    const initial = selectAndFilterMulti(rendered.container);
    const remaining = removeTwoChips(rendered.container);
    return { changes, initial, remaining };
  } finally {
    rendered.unmount();
  }
}

function readDialogSummary(dialog: HTMLElement): {
  readonly bodyPresent: boolean;
  readonly descriptionPresent: boolean;
  readonly footerPresent: boolean;
  readonly overrideApplied: boolean;
  readonly titlePresent: boolean;
} {
  const tokens = new Set(dialog.classList);
  const text = dialog.textContent;
  return {
    bodyPresent: text.includes("Body content"),
    descriptionPresent: text.includes("Review details"),
    footerPresent: text.includes("Confirm"),
    overrideApplied: tokens.has("bg-red-600") && tokens.has("p-8") && !tokens.has("bg-popover") && !tokens.has("p-6"),
    titlePresent: text.includes("Edit item"),
  };
}

function renderClosedDialogProbe(events: boolean[]): Element | null {
  const closedRender = renderIntoDom(
    <Dialog
      onOpenChange={(nextOpen) => {
        events.push(nextOpen);
      }}
      open={false}
      title="Hidden"
    >
      <p>Hidden body</p>
    </Dialog>,
  );
  const closedDialog = document.body.querySelector('[role="dialog"]');
  closedRender.unmount();
  return closedDialog;
}

function driveDialogEscape(): {
  readonly afterEscape: Element | null;
  readonly closedDialog: Element | null;
  readonly events: readonly boolean[];
  readonly summary: ReturnType<typeof readDialogSummary>;
} {
  const events: boolean[] = [];
  const closedDialog = renderClosedDialogProbe(events);
  const rendered = renderIntoDom(
    <ControlledDialog
      onCloseRequest={(nextOpen) => {
        events.push(nextOpen);
      }}
    />,
  );
  try {
    const dialog = queryRequiredElement(document.body, '[role="dialog"]');
    const summary = readDialogSummary(dialog);
    dispatchKey(dialog, "Escape");
    return {
      afterEscape: document.body.querySelector('[role="dialog"]'),
      closedDialog,
      events,
      summary,
    };
  } finally {
    rendered.unmount();
  }
}

export { driveDialogEscape, driveMultiSelectCase, driveSelectCase };
