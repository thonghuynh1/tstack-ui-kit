import {
  DeltaCounters,
  DiffBadge,
  ProjectionCanvas,
  ProjectionEntity,
  ProjectionFrame,
  ProjectionLegend,
  ProjectionToolbar,
  SegmentedControl,
  SegmentedControlItem,
} from "../src/index.ts";
import { clickElement, findByText, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { JSX } from "react";
import { useState } from "react";

const ADDED_COUNT = 3;
const REMOVED_COUNT = 1;
const MODIFIED_COUNT = 2;

function ProjectionsHarness(): JSX.Element {
  const [scope, setScope] = useState("all");
  return (
    <ProjectionFrame>
      <ProjectionToolbar>
        <SegmentedControl aria-label="Scope" onValueChange={setScope} value={scope}>
          <SegmentedControlItem value="changes">Changes</SegmentedControlItem>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
        </SegmentedControl>
      </ProjectionToolbar>
      <ProjectionCanvas>
        <ProjectionEntity footer={<DiffBadge status="added" />} status="added" subtitle="1.0.0" title="Workspace">
          <div>@shop/worker ({scope})</div>
        </ProjectionEntity>
      </ProjectionCanvas>
      <ProjectionLegend>
        <DeltaCounters added={ADDED_COUNT} modified={MODIFIED_COUNT} removed={REMOVED_COUNT} />
      </ProjectionLegend>
    </ProjectionFrame>
  );
}

function runProjectionsHarness(): readonly [boolean, boolean, boolean] {
  const rendered = renderIntoDom(<ProjectionsHarness />);
  try {
    const hasInitial = rendered.container.textContent.includes("@shop/worker (all)");
    const hasDeltas =
      rendered.container.textContent.includes("+3") &&
      rendered.container.textContent.includes("−1") &&
      rendered.container.textContent.includes("~2");
    clickElement(findByText(rendered.container, '[data-slot="segmented-control-item"]', "Changes"));
    const switched = rendered.container.textContent.includes("@shop/worker (changes)");
    return [hasInitial, hasDeltas, switched];
  } finally {
    rendered.unmount();
  }
}

it(
  "renders ProjectionFrame, SegmentedControl, ProjectionEntity, DiffBadge, and DeltaCounters",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runProjectionsHarness()).toStrictEqual([true, true, true]);
  },
);
