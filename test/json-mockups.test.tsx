import { applyAction, interpolateText, matchesCondition } from "../src/preview/mockups/json-state.ts";
import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import { restoreRecordVersion, snapshotRecordVersion } from "../src/preview/mockups/mockup-store.ts";
import { DEFAULT_MOCKUP_RECORDS } from "../src/preview/mockups/json-samples.ts";
import { JsonMockupRenderer } from "../src/preview/mockups/json-renderer.tsx";
import type { MockupSpec } from "../src/preview/mockups/json-types.ts";
import { PreviewApp } from "../src/preview/app.tsx";
import { ThemeProvider } from "../src/index.ts";
import { parseMockupJson } from "../src/preview/mockups/json-parser.ts";

const FIRST_INDEX = 0;

function readFirstSample(): MockupSpec {
  const sample = DEFAULT_MOCKUP_RECORDS[FIRST_INDEX];
  if (!sample) {
    throw new Error("Expected at least one starter JSON mockup spec");
  }
  return sample.current;
}

function submitVerdictDialog(container: HTMLElement): readonly [boolean, boolean] {
  clickElement(findByText(container, '[data-slot="button"]', "Submit Verdict"));
  const dialog = queryRequiredElement(document.body, '[role="dialog"]');
  const hasDialog = dialog.textContent.includes("Submit Triage Verdict");
  clickElement(findByText(dialog, '[data-slot="button"]', "Send Verdict"));
  const shownAfter = container.textContent.includes("Verdict saved: approved (primitives, fabric)");
  return [hasDialog, shownAfter];
}

function runInteractiveJsonScenario(): readonly [boolean, boolean, boolean, boolean] {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <JsonMockupRenderer spec={readFirstSample()} />
    </ThemeProvider>,
  );

  try {
    const hasTitle = rendered.container.textContent.includes("Agent PR #109 — Dynamic Mockup Protocol");
    const hiddenBefore = !rendered.container.textContent.includes("Verdict saved:");
    const [hasDialog, shownAfter] = submitVerdictDialog(rendered.container);
    return [hasTitle, hiddenBefore, hasDialog, shownAfter];
  } finally {
    rendered.unmount();
  }
}

function openJsonStudio(container: HTMLElement): readonly [boolean, boolean, boolean] {
  clickElement(findByText(container, "button", "Mockups Studio"));
  clickElement(queryRequiredElement(container, '[data-slot="dropdown-trigger"]'));
  const hasSearch = document.body.querySelector('input[aria-label="Search mockups"]') !== null;
  clickElement(findByText(document.body, '[data-slot="dropdown-item"]', "Agent PR Triage (Dynamic JSON)"));
  const hasCanvas = container.textContent.includes("Agent PR #109 — Dynamic Mockup Protocol");
  const editor = queryRequiredElement(container, 'textarea[aria-label="Mockup JSON Spec"]');
  const hasEditorValue = editor instanceof HTMLTextAreaElement && editor.value.includes('"schemaVersion": "1.0"');
  return [hasSearch, hasCanvas, hasEditorValue];
}

function runStudioJsonScenario(): readonly [boolean, boolean, boolean] {
  globalThis.localStorage.clear();
  const rendered = renderIntoDom(
    <ThemeProvider>
      <PreviewApp />
    </ThemeProvider>,
  );

  try {
    return openJsonStudio(rendered.container);
  } finally {
    rendered.unmount();
    globalThis.localStorage.clear();
  }
}

function evaluateStateScenario(): {
  readonly batched: Readonly<Record<string, unknown>>;
  readonly interpolated: string;
  readonly matched: boolean;
  readonly reset: Readonly<Record<string, unknown>>;
  readonly toggledDone: unknown;
} {
  const initial = { count: "0", done: false, tags: ["ui", "kit"] } as const;
  const batched = applyAction(
    initial,
    {
      kind: "batch",
      steps: [
        { key: "count", kind: "set", value: "2" },
        { key: "done", kind: "set", value: true },
      ],
    },
    initial,
  );
  return {
    batched,
    interpolated: interpolateText("Done={{done}} tags={{tags}}", initial),
    matched: matchesCondition({ equals: false, key: "done" }, initial),
    reset: applyAction(batched, { kind: "reset" }, initial),
    toggledDone: applyAction(initial, { key: "done", kind: "toggle" }, initial)["done"],
  };
}

function evaluateVersionHistoryScenario(): readonly [number, number, number] {
  const sample = readFirstSample();
  const initial = [{ current: sample, history: [] }] as const;
  const snapshotted = snapshotRecordVersion({
    author: "human",
    note: "Mobile polish",
    records: initial,
    slug: sample.meta.slug,
  });
  const restored = restoreRecordVersion(snapshotted, sample.meta.slug, sample.revision.number);
  const firstSnap = snapshotted[FIRST_INDEX];
  const firstRestored = restored[FIRST_INDEX];
  if (!firstSnap || !firstRestored) {
    throw new Error("Expected snapshot records");
  }
  return [firstSnap.current.revision.number, firstSnap.history.length, firstRestored.current.revision.number];
}

it("validates schemaVersion 1.0, rejects unsupported versions, and upgrades legacy specs", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const sample = readFirstSample();
  const valid = parseMockupJson(JSON.stringify(sample));
  const unsupported = parseMockupJson(JSON.stringify({ ...sample, schemaVersion: "2.0" }));
  const legacy = parseMockupJson(
    JSON.stringify({ root: { content: "Hi", type: "text" }, slug: "legacy-demo", title: "Legacy" }),
  );
  const invalidType = parseMockupJson(
    JSON.stringify({ root: { type: "unknown-widget" }, slug: "bad-node", title: "Bad Node" }),
  );

  expect(valid.ok).toBe(true);

  expect(unsupported).toStrictEqual({
    error: 'unsupported schemaVersion "2.0" (supported: "1.0")',
    ok: false,
  });

  expect(legacy.ok).toBe(true);

  expect(invalidType).toStrictEqual({
    error: 'unknown mockup node type: "unknown-widget"',
    ok: false,
  });
});

it("interpolates templates, evaluates conditions, and applies batch/reset actions", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(evaluateStateScenario()).toStrictEqual({
    batched: { count: "2", done: true, tags: ["ui", "kit"] },
    interpolated: "Done=false tags=ui, kit",
    matched: true,
    reset: { count: "0", done: false, tags: ["ui", "kit"] },
    toggledDone: true,
  });
});

it("snapshots and restores mockup revisions cleanly", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const expectedRevTwo = 2;
  const expectedHistoryCount = 1;
  const expectedRestoredRev = 1;

  expect(evaluateVersionHistoryScenario()).toStrictEqual([expectedRevTwo, expectedHistoryCount, expectedRestoredRev]);
});

it(
  "renders dynamic JSON mockup interactively including dialog confirm and conditional banner",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runInteractiveJsonScenario()).toStrictEqual([true, true, true, true]);
  },
);

it(
  "switches to a dynamic JSON mockup in PreviewApp with searchable picker and versioned spec",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runStudioJsonScenario()).toStrictEqual([true, true, true]);
  },
);

function readFirstGraphChanges(
  spec: MockupSpec,
): readonly { readonly diff?: { readonly commit?: string; readonly file: string } }[] {
  if (spec.root.type !== "projection-graph") {
    throw new Error("Expected projection-graph root");
  }
  const firstNode = spec.root.nodes[FIRST_INDEX];
  if (!firstNode) {
    throw new Error("Expected first graph node");
  }
  if (!firstNode.changes) {
    throw new Error("Expected changes on first graph node");
  }
  return firstNode.changes;
}

function readFirstNodeDiff(spec: MockupSpec): Readonly<Record<string, boolean | string>> {
  const firstChange = readFirstGraphChanges(spec)[FIRST_INDEX];
  if (!firstChange) {
    throw new Error("Expected first change item");
  }
  if (!firstChange.diff) {
    throw new Error("Expected change diff on first graph node");
  }
  return {
    file: firstChange.diff.file,
    hasCommit: typeof firstChange.diff.commit === "string",
  };
}

function inspectWorkingTreeDiffSpec(): Readonly<Record<string, boolean | string>> {
  const parsed = parseMockupJson(
    JSON.stringify({
      root: {
        edges: [],
        nodes: [
          {
            changes: [
              {
                diff: {
                  file: "src/lib/graph-routing.ts",
                  lines: [{ kind: "added", text: "const PORT_EDGE_INSET = 6;" }],
                  title: "Working tree diff",
                },
                kind: "modified",
                text: "resolvePortStep()",
              },
            ],
            key: "routing",
            title: "Graph routing",
          },
        ],
        type: "projection-graph",
      },
      slug: "working-tree-diff-demo",
      title: "Working Tree Diff",
    }),
  );
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }
  return readFirstNodeDiff(parsed.spec);
}

it("parses projection-graph change diffs cleanly when optional commit is omitted", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectWorkingTreeDiffSpec()).toStrictEqual({
    file: "src/lib/graph-routing.ts",
    hasCommit: false,
  });
});
