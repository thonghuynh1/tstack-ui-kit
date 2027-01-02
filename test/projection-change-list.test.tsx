import type { ProjectionChangeItem, ProjectionDiffSpec } from "../src/index.ts";
import { ProjectionChangeList, ProjectionDiffPopover, ThemeProvider } from "../src/index.ts";
import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";

const SAMPLE_DIFF: ProjectionDiffSpec = {
  commit: "a1b2c3d4",
  file: "src/orders/submit-order.ts",
  lines: [
    { kind: "context", text: "export function submitOrder(order: OrderRecord) {" },
    { kind: "removed", text: "  return dispatchOrder(order.token);" },
    { kind: "added", text: "  const verified = verifyOrderToken(order.token);" },
    { kind: "added", text: "  return dispatchOrder(verified);" },
    { kind: "context", text: "}" },
  ],
  title: "submitOrder()",
};

const FILE_ONLY_DIFF: ProjectionDiffSpec = {
  file: "src/components/projection-frame.tsx",
  lines: [{ kind: "added", text: 'const border = "border-[1.5px]";' }],
  title: "Working tree edit",
};

const FOUR_ITEMS: readonly ProjectionChangeItem[] = [
  { diff: SAMPLE_DIFF, kind: "added", tag: "+ fn", text: "submitOrder()" },
  { kind: "modified", tag: "~ fn", text: "validateCart()" },
  { kind: "removed", tag: "− fn", text: "normalizeSlug()" },
  { kind: "neutral", tag: "ref", text: "loadOrderRecord()" },
];

const ONE = 1;
const FOLD_MAX_VISIBLE = 2;
const EXTERNAL_HIDDEN_COUNT = 3;
const EXPECTED_FOUR_ROWS = 4;
const EXPECTED_TWO_ROWS = 2;
const EXPECTED_FIVE_DIFF_LINES = 5;

function readChangeRowSnapshot(container: HTMLElement): Readonly<Record<string, boolean | number>> {
  const trigger = queryRequiredElement(container, '[data-slot="projection-diff-trigger"]');
  const removedRow = queryRequiredElement(container, '[data-change-kind="removed"]');
  clickElement(trigger);
  const popover = queryRequiredElement(document.body, '[data-slot="projection-diff-popover"]');
  const popoverText = popover.textContent;
  return {
    hasCommitAndFile: popoverText.includes("a1b2c3d4 · src/orders/submit-order.ts"),
    hasHoverRules:
      trigger.className.includes("hover:bg-transparent") && trigger.className.includes("hover:brightness-95"),
    hasNormalBodyInk: trigger.className.includes("text-foreground") && removedRow.className.includes("text-foreground"),
    hasRemovedLineThrough: removedRow.className.includes("line-through"),
    hasUnabridgedLines:
      popoverText.includes("verifyOrderToken(order.token)") && popoverText.includes("dispatchOrder(order.token)"),
    isAnchoredPopover: popover.dataset["slot"] === "projection-diff-popover",
    lineCount: popover.querySelectorAll("[data-diff-line-kind]").length,
    rowCount: container.querySelectorAll('[data-slot="projection-change-row"]').length,
  };
}

function inspectChangeRowsAndPopover(): Readonly<Record<string, boolean | number>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <ProjectionChangeList items={FOUR_ITEMS} />
    </ThemeProvider>,
  );
  try {
    return readChangeRowSnapshot(rendered.container);
  } finally {
    rendered.unmount();
  }
}

function countRows(container: HTMLElement): number {
  return container.querySelectorAll('[data-slot="projection-change-row"]').length;
}

function toggleFold(container: HTMLElement): string {
  const button = queryRequiredElement(container, '[data-slot="projection-change-fold"]');
  const label = button.textContent;
  clickElement(button);
  return label;
}

function inspectLocalFoldBehavior(): readonly [number, string, number, string, number] {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <ProjectionChangeList items={FOUR_ITEMS} maxVisible={FOLD_MAX_VISIBLE} />
    </ThemeProvider>,
  );
  try {
    const initialCount = countRows(rendered.container);
    const initialLabel = toggleFold(rendered.container);
    const expandedCount = countRows(rendered.container);
    const collapseLabel = toggleFold(rendered.container);
    return [initialCount, initialLabel, expandedCount, collapseLabel, countRows(rendered.container)];
  } finally {
    rendered.unmount();
  }
}

function clickExternalTriggers(container: HTMLElement): string {
  clickElement(findByText(container, '[data-slot="projection-change-row"]', "clickableRow()"));
  clickElement(findByText(container, '[data-slot="projection-change-fold"]', "+ 3 more"));
  clickElement(findByText(container, '[data-slot="projection-diff-trigger"]', "Inspect working tree"));
  return queryRequiredElement(document.body, '[data-slot="projection-diff-popover"]').textContent;
}

function inspectExternalFoldAndStandalonePopover(): Readonly<Record<string, boolean>> {
  let expandClicks = 0;
  let rowClicks = 0;
  const rendered = renderIntoDom(
    <ThemeProvider>
      <ProjectionChangeList
        hiddenCount={EXTERNAL_HIDDEN_COUNT}
        items={[
          {
            kind: "modified",
            onClick: (): void => {
              rowClicks += ONE;
            },
            tag: "~ fn",
            text: "clickableRow()",
          },
        ]}
        onExpandHidden={(): void => {
          expandClicks += ONE;
        }}
      />
      <ProjectionDiffPopover diff={FILE_ONLY_DIFF}>
        <span>Inspect working tree</span>
      </ProjectionDiffPopover>
    </ThemeProvider>,
  );

  try {
    const popoverText = clickExternalTriggers(rendered.container);
    return {
      expandCallbackFired: expandClicks === ONE,
      hasFileSubtitleWithoutDot:
        popoverText.includes("src/components/projection-frame.tsx") && !popoverText.includes(" · "),
      rowCallbackFired: rowClicks === ONE,
    };
  } finally {
    rendered.unmount();
  }
}

it(
  "renders ProjectionChangeList rows with locked ink/tag styling and anchored unabridged diff Popover",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectChangeRowsAndPopover()).toStrictEqual({
      hasCommitAndFile: true,
      hasHoverRules: true,
      hasNormalBodyInk: true,
      hasRemovedLineThrough: true,
      hasUnabridgedLines: true,
      isAnchoredPopover: true,
      lineCount: EXPECTED_FIVE_DIFF_LINES,
      rowCount: EXPECTED_FOUR_ROWS,
    });
  },
);

it("supports local maxVisible '+ N more' fold and collapse toggle", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectLocalFoldBehavior()).toStrictEqual([
    EXPECTED_TWO_ROWS,
    "+ 2 more",
    EXPECTED_FOUR_ROWS,
    "Show less",
    EXPECTED_TWO_ROWS,
  ]);
});

function readFoldLabels(container: HTMLElement): readonly string[] {
  return [...container.querySelectorAll('[data-slot="projection-change-fold"]')].map((el) => el.textContent);
}

function exerciseCombinedFold(
  container: HTMLElement,
): Omit<Readonly<Record<string, boolean | number | readonly string[]>>, "externalCallbackFired"> {
  const collapsedRows = countRows(container);
  const collapsedLabels = readFoldLabels(container);
  clickElement(findByText(container, '[data-slot="projection-change-fold"]', "+ 5 more"));
  const expandedRows = countRows(container);
  const expandedLabels = readFoldLabels(container);
  clickElement(findByText(container, '[data-slot="projection-change-fold"]', "+ 3 more"));
  clickElement(findByText(container, '[data-slot="projection-change-fold"]', "Show less"));
  return {
    collapsedLabels,
    collapsedRows,
    expandedLabels,
    expandedRows,
    recollapsedLabels: readFoldLabels(container),
    recollapsedRows: countRows(container),
  };
}

function inspectCombinedFoldBehavior(): Readonly<Record<string, boolean | number | readonly string[]>> {
  let externalClicks = 0;
  const rendered = renderIntoDom(
    <ThemeProvider>
      <ProjectionChangeList
        hiddenCount={EXTERNAL_HIDDEN_COUNT}
        items={FOUR_ITEMS}
        maxVisible={FOLD_MAX_VISIBLE}
        onExpandHidden={(): void => {
          externalClicks += ONE;
        }}
      />
    </ThemeProvider>,
  );

  try {
    return {
      ...exerciseCombinedFold(rendered.container),
      externalCallbackFired: externalClicks === ONE,
    };
  } finally {
    rendered.unmount();
  }
}

it(
  "supports external hiddenCount fold, clickable rows, and standalone ProjectionDiffPopover",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectExternalFoldAndStandalonePopover()).toStrictEqual({
      expandCallbackFired: true,
      hasFileSubtitleWithoutDot: true,
      rowCallbackFired: true,
    });
  },
);

it(
  "combines local maxVisible and server hiddenCount when collapsed and exposes both external expand and Show less when expanded",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectCombinedFoldBehavior()).toStrictEqual({
      collapsedLabels: ["+ 5 more"],
      collapsedRows: EXPECTED_TWO_ROWS,
      expandedLabels: ["+ 3 more", "Show less"],
      expandedRows: EXPECTED_FOUR_ROWS,
      externalCallbackFired: true,
      recollapsedLabels: ["+ 5 more"],
      recollapsedRows: EXPECTED_TWO_ROWS,
    });
  },
);
