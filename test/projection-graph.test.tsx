import { ProjectionEntity, ProjectionGraph, ProjectionNode } from "../src/index.ts";
import { expect, it } from "vitest";
import type { BoxBounds } from "../src/lib/graph-routing.ts";
import { layoutGraphEdges } from "../src/lib/graph-geometry.ts";
import { renderIntoDom } from "./components-harness.tsx";

const HORIZONTAL_FROM: BoxBounds = { bottom: 60, height: 60, left: 0, right: 160, top: 0, width: 160 };
const HORIZONTAL_TO: BoxBounds = { bottom: 80, height: 60, left: 260, right: 420, top: 20, width: 160 };
const SKIP_COLUMN_TO: BoxBounds = { bottom: 220, height: 60, left: 520, right: 680, top: 160, width: 160 };
const MIDDLE_BOTTOM: BoxBounds = { bottom: 200, height: 60, left: 260, right: 420, top: 140, width: 160 };
const VERTICAL_TO: BoxBounds = { bottom: 180, height: 60, left: 0, right: 160, top: 120, width: 160 };
const EXPECTED_DETOUR_Y = 110;
const FIRST_INDEX = 0;

function firstEdgePath(
  edges: readonly { readonly from: string; readonly to: string }[],
  boxes: ReadonlyMap<string, BoxBounds>,
): { readonly labelY: number; readonly pathData: string } {
  const entry = layoutGraphEdges(edges, boxes).at(FIRST_INDEX);
  if (!entry) {
    throw new Error("Expected at least one laid-out edge");
  }
  return entry.path;
}

it("computes flush orthogonal paths, separated lanes, and obstacle detours", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const horizontal = firstEdgePath(
    [{ from: "from", to: "to" }],
    new Map([
      ["from", HORIZONTAL_FROM],
      ["to", HORIZONTAL_TO],
    ]),
  );
  const detour = firstEdgePath(
    [{ from: "from", to: "skip" }],
    new Map([
      ["from", HORIZONTAL_FROM],
      ["mid-top", HORIZONTAL_TO],
      ["mid-bottom", MIDDLE_BOTTOM],
      ["skip", SKIP_COLUMN_TO],
    ]),
  );
  const vertical = firstEdgePath(
    [{ from: "from", to: "down" }],
    new Map([
      ["from", HORIZONTAL_FROM],
      ["down", VERTICAL_TO],
    ]),
  );

  expect(horizontal.pathData).toContain("M 160 30 L");

  expect(horizontal.pathData).toContain("L 260 50");

  expect(detour.labelY).toBe(EXPECTED_DETOUR_Y);

  expect(vertical.pathData).toBe("M 80 60 L 80 120");
});

it("renders ProjectionGraph with SVG arrow markers and diff edge groups", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const rendered = renderIntoDom(
    <ProjectionGraph
      edges={[
        { from: "api", status: "added", to: "queue" },
        { from: "api", status: "removed", to: "legacy" },
      ]}
    >
      <ProjectionNode nodeKey="api">
        <ProjectionEntity title="@shop/api" />
      </ProjectionNode>
      <ProjectionNode nodeKey="queue">
        <ProjectionEntity status="added" title="@shop/queue" />
      </ProjectionNode>
      <ProjectionNode nodeKey="legacy">
        <ProjectionEntity status="removed" title="@shop/legacy" />
      </ProjectionNode>
    </ProjectionGraph>,
  );

  try {
    const svg = rendered.container.querySelector('svg[data-slot="projection-graph-edges"]');
    const markers = rendered.container.querySelectorAll("marker").length;
    const addedEdge = rendered.container.querySelector('g[data-edge-status="added"]');
    const removedEdge = rendered.container.querySelector('g[data-edge-status="removed"]');
    const expectedMarkers = 5;

    expect([svg !== null, markers, addedEdge !== null, removedEdge !== null]).toStrictEqual([
      true,
      expectedMarkers,
      true,
      true,
    ]);
  } finally {
    rendered.unmount();
  }
});
