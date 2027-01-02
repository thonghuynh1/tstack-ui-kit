import type { BoxBounds, PortAttachment } from "../src/lib/graph-routing.ts";
import { ProjectionEntity, ProjectionGraph, ProjectionNode } from "../src/index.ts";
import { buildUnifiedPortOffsets, buildVerticalDetourWaypoints } from "../src/lib/graph-routing.ts";
import { expect, it, vi } from "vitest";
import { layoutGraphEdges } from "../src/lib/graph-geometry.ts";
import { renderIntoDom } from "./components-harness.tsx";

const HORIZONTAL_FROM: BoxBounds = { bottom: 60, height: 60, left: 0, right: 160, top: 0, width: 160 };
const HORIZONTAL_TO: BoxBounds = { bottom: 80, height: 60, left: 260, right: 420, top: 20, width: 160 };
const SKIP_COLUMN_TO: BoxBounds = { bottom: 220, height: 60, left: 520, right: 680, top: 160, width: 160 };
const MIDDLE_BOTTOM: BoxBounds = { bottom: 200, height: 60, left: 260, right: 420, top: 140, width: 160 };
const VERTICAL_TO: BoxBounds = { bottom: 180, height: 60, left: 0, right: 160, top: 120, width: 160 };
const VERTICAL_ROW_THREE: BoxBounds = { bottom: 320, height: 60, left: 0, right: 160, top: 260, width: 160 };
const EXPECTED_DETOUR_Y = 110;
const EXPECTED_PORT_NEG = -18;
const EXPECTED_PORT_ZERO = 0;
const EXPECTED_PORT_POS = 18;
const EXPECTED_DETOUR_WAYPOINTS = 6;
const FIRST_INDEX = 0;
const SECOND_INDEX = 1;
const THIRD_INDEX = 2;
const CORRIDOR_POINT_INDEX = 2;
const VERTICAL_START_X = 80;
const VERTICAL_START_Y = 60;
const VERTICAL_END_Y = 260;
const ZERO = 0;
const HEADER_ONLY_TOP = 100;
const HEADER_ONLY_HEIGHT = 35;
const HEADER_ONLY_BOTTOM = HEADER_ONLY_TOP + HEADER_ONLY_HEIGHT;
const HEADER_ONLY_CARD: BoxBounds = {
  bottom: HEADER_ONLY_BOTTOM,
  height: HEADER_ONLY_HEIGHT,
  left: 64,
  right: 224,
  top: HEADER_ONLY_TOP,
  width: 160,
};
const GUTTER_ROW_ONE: BoxBounds = { bottom: 60, height: 60, left: 64, right: 224, top: 0, width: 160 };
const GUTTER_ROW_TWO: BoxBounds = { bottom: 180, height: 60, left: 64, right: 224, top: 120, width: 160 };
const GUTTER_LINE_X = 144;
const EXPECTED_GUTTER_CORRIDOR_X = 42;
const OUT_OF_SPAN_WIDE: BoxBounds = { bottom: 460, height: 60, left: 0, right: 600, top: 400, width: 600 };
const PORT_INSET_GUARD = 6;
const EXPECTED_FOUR_PORTS = 4;
const HORIZ_LABEL_RECT_Y = 9;
const VERT_LABEL_RECT_Y = 82;
const HORIZ_RIGHT_BOX: BoxBounds = { bottom: 60, height: 60, left: 324, right: 484, top: 0, width: 160 };
const ZERO_BOX: BoxBounds = { bottom: 0, height: 0, left: 0, right: 0, top: 0, width: 0 };

function makeRect(box: BoxBounds): DOMRect {
  return new DOMRect(box.left, box.top, box.width, box.height);
}

function readCorridorX(waypoints: readonly { readonly px: number; readonly py: number }[] | null): number {
  if (waypoints === null) {
    throw new Error("Expected detour corridor waypoints");
  }
  const pt = waypoints.at(CORRIDOR_POINT_INDEX) ?? null;
  if (pt === null) {
    throw new Error("Expected detour corridor waypoint");
  }
  return pt.px;
}

function inspectShortCardPortClamping(): Readonly<Record<string, boolean | number>> {
  const targets: readonly [string, BoxBounds][] = [
    ["t1", { bottom: 60, height: 60, left: 320, right: 480, top: 0, width: 160 }],
    ["t2", { bottom: 130, height: 60, left: 320, right: 480, top: 70, width: 160 }],
    ["t3", { bottom: 200, height: 60, left: 320, right: 480, top: 140, width: 160 }],
    ["t4", { bottom: 270, height: 60, left: 320, right: 480, top: 210, width: 160 }],
  ];
  const boxes = new Map<string, BoxBounds>([["hub", HEADER_ONLY_CARD], ...targets]);
  const edges = targets.map(([key]) => ({ from: "hub", to: key }));
  const startYs = layoutGraphEdges(edges, boxes).map((entry) => entry.path.startY);
  const allInsideBounds = startYs.every(
    (coord) => coord >= HEADER_ONLY_TOP + PORT_INSET_GUARD && coord <= HEADER_ONLY_BOTTOM - PORT_INSET_GUARD,
  );
  const uniqueCount = new Set(startYs.map((coord) => Math.round(coord))).size;
  return { allInsideBounds, portCount: startYs.length, uniqueCount };
}

function inspectDetourGutterAndSpanScope(): Readonly<Record<string, boolean | number>> {
  const zeroLeftDetour = buildVerticalDetourWaypoints({
    endX: VERTICAL_START_X,
    endY: VERTICAL_END_Y,
    laneOffset: ZERO,
    obstacles: [VERTICAL_TO],
    startX: VERTICAL_START_X,
    startY: VERTICAL_START_Y,
  });
  const gutterOnlyDetour = buildVerticalDetourWaypoints({
    endX: GUTTER_LINE_X,
    endY: VERTICAL_END_Y,
    laneOffset: ZERO,
    obstacles: [GUTTER_ROW_TWO],
    startX: GUTTER_LINE_X,
    startY: VERTICAL_START_Y,
  });
  const withOutOfSpanDetour = buildVerticalDetourWaypoints({
    endX: GUTTER_LINE_X,
    endY: VERTICAL_END_Y,
    laneOffset: ZERO,
    obstacles: [GUTTER_ROW_TWO, OUT_OF_SPAN_WIDE],
    startX: GUTTER_LINE_X,
    startY: VERTICAL_START_Y,
  });
  const zeroLeftX = readCorridorX(zeroLeftDetour);
  const gutterX = readCorridorX(gutterOnlyDetour);
  const outOfSpanX = readCorridorX(withOutOfSpanDetour);
  return {
    gutterX,
    ignoresOutOfSpan: outOfSpanX === gutterX,
    zeroLeftNonNegative: zeroLeftX >= ZERO,
  };
}

function readLabelRectY(container: HTMLElement, status: string): number {
  const rect = container.querySelector(`g[data-edge-status="${status}"] rect`);
  if (!rect) {
    throw new Error(`Missing edge label rect for ${status}`);
  }
  return Number(rect.getAttribute("y"));
}

function hasSlotClass(container: HTMLElement, selector: string, token: string): boolean {
  const el = container.querySelector(selector);
  if (el === null) {
    return false;
  }
  return el.className.includes(token);
}

function inspectEdgeLabelHorizontalLift(): Readonly<Record<string, boolean | number>> {
  const rectByNode = new Map<string, BoxBounds>([
    ["origin", GUTTER_ROW_ONE],
    ["right", HORIZ_RIGHT_BOX],
    ["below", GUTTER_ROW_TWO],
  ]);
  const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function readMockRect(
    this: HTMLElement,
  ): DOMRect {
    const key = this.dataset["projectionNode"];
    if (typeof key === "string") {
      const box = rectByNode.get(key);
      if (box) {
        return makeRect(box);
      }
    }
    return makeRect(ZERO_BOX);
  });
  const rendered = renderIntoDom(
    <ProjectionGraph
      edges={[
        { from: "origin", label: "calls", status: "added", to: "right" },
        { from: "origin", label: "owns", status: "modified", to: "below" },
      ]}
    >
      <ProjectionNode nodeKey="origin">
        <ProjectionEntity title="origin" />
      </ProjectionNode>
      <ProjectionNode nodeKey="right">
        <ProjectionEntity title="right" />
      </ProjectionNode>
      <ProjectionNode nodeKey="below">
        <ProjectionEntity title="below" />
      </ProjectionNode>
    </ProjectionGraph>,
  );
  try {
    return {
      hasSideGutter: hasSlotClass(rendered.container, '[data-slot="projection-graph-content"]', "px-16"),
      horizRectY: readLabelRectY(rendered.container, "added"),
      vertRectY: readLabelRectY(rendered.container, "modified"),
    };
  } finally {
    rendered.unmount();
    spy.mockRestore();
  }
}

function firstEdgePath(
  edges: readonly { readonly from: string; readonly to: string }[],
  boxes: ReadonlyMap<string, BoxBounds>,
): { readonly labelX: number; readonly labelY: number; readonly pathData: string } {
  const entry = layoutGraphEdges(edges, boxes).at(FIRST_INDEX);
  if (!entry) {
    throw new Error("Expected at least one laid-out edge");
  }
  return entry.path;
}

function corridorClearsBox(waypoints: readonly { readonly px: number; readonly py: number }[] | null): boolean {
  if (waypoints === null) {
    return false;
  }
  const corridorPt = waypoints.at(CORRIDOR_POINT_INDEX) ?? null;
  if (corridorPt === null) {
    return false;
  }
  return corridorPt.px < VERTICAL_TO.left || corridorPt.px > VERTICAL_TO.right;
}

function waypointCount(waypoints: readonly { readonly px: number; readonly py: number }[] | null): number {
  if (waypoints === null) {
    return ZERO;
  }
  return waypoints.length;
}

function inspectVerticalDetour(): Readonly<Record<string, boolean | number>> {
  const clear = buildVerticalDetourWaypoints({
    endX: VERTICAL_START_X,
    endY: VERTICAL_END_Y,
    laneOffset: ZERO,
    obstacles: [HORIZONTAL_TO],
    startX: VERTICAL_START_X,
    startY: VERTICAL_START_Y,
  });
  const blocked = buildVerticalDetourWaypoints({
    endX: VERTICAL_START_X,
    endY: VERTICAL_END_Y,
    laneOffset: ZERO,
    obstacles: [VERTICAL_TO],
    startX: VERTICAL_START_X,
    startY: VERTICAL_START_Y,
  });
  const laidOut = firstEdgePath(
    [{ from: "row1", to: "row3" }],
    new Map([
      ["row1", HORIZONTAL_FROM],
      ["row2", VERTICAL_TO],
      ["row3", VERTICAL_ROW_THREE],
    ]),
  );
  return {
    clearsBox: corridorClearsBox(blocked),
    detourPoints: waypointCount(blocked),
    isClearNull: clear === null,
    shiftedLabelX: laidOut.labelX !== VERTICAL_START_X,
  };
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

it("detours vertical edges around intermediate obstacles via buildVerticalDetourWaypoints", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectVerticalDetour()).toStrictEqual({
    clearsBox: true,
    detourPoints: EXPECTED_DETOUR_WAYPOINTS,
    isClearNull: true,
    shiftedLabelX: true,
  });
});

it("spreads incoming and outgoing ports jointly per side via buildUnifiedPortOffsets", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const coordLow = 40;
  const coordMid = 120;
  const coordHigh = 240;
  const attachments: readonly PortAttachment[] = [
    { edgeIndex: FIRST_INDEX, nodeKey: "hub", otherCoord: coordHigh, role: "from", side: "right" },
    { edgeIndex: SECOND_INDEX, nodeKey: "hub", otherCoord: coordLow, role: "to", side: "right" },
    { edgeIndex: THIRD_INDEX, nodeKey: "hub", otherCoord: coordMid, role: "from", side: "right" },
  ];

  const { fromMap, toMap } = buildUnifiedPortOffsets(attachments);

  expect([toMap.get(SECOND_INDEX), fromMap.get(THIRD_INDEX), fromMap.get(FIRST_INDEX)]).toStrictEqual([
    EXPECTED_PORT_NEG,
    EXPECTED_PORT_ZERO,
    EXPECTED_PORT_POS,
  ]);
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

it("clamps 4 ports on a 35px header-only ProjectionEntity strictly inside card bounds", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectShortCardPortClamping()).toStrictEqual({
    allInsideBounds: true,
    portCount: EXPECTED_FOUR_PORTS,
    uniqueCount: EXPECTED_FOUR_PORTS,
  });
});

it(
  "keeps vertical detour corridors non-negative inside the gutter and ignores out-of-span boxes",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectDetourGutterAndSpanScope()).toStrictEqual({
      gutterX: EXPECTED_GUTTER_CORRIDOR_X,
      ignoresOutOfSpan: true,
      zeroLeftNonNegative: true,
    });
  },
);

it("reserves horizontal side gutter and lifts horizontal EdgeLabel pills by 13px", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectEdgeLabelHorizontalLift()).toStrictEqual({
    hasSideGutter: true,
    horizRectY: HORIZ_LABEL_RECT_Y,
    vertRectY: VERT_LABEL_RECT_Y,
  });
});
