import type { BoxBounds, BoxSide, Point, PortAttachment } from "./graph-routing.ts";
import {
  buildDetourWaypoints,
  buildRoundedPolyline,
  buildUnifiedPortOffsets,
  buildVerticalDetourWaypoints,
  clampMid,
  computeCenteredOffset,
  groupByKey,
} from "./graph-routing.ts";

type BoxRect = BoxBounds;

interface ComputedEdgePath {
  readonly axis: EdgeAxis;
  readonly labelX: number;
  readonly labelY: number;
  readonly pathData: string;
  readonly startX: number;
  readonly startY: number;
}

interface EdgeLayoutInput {
  readonly from: string;
  readonly to: string;
}

interface ResolvedEdgeCandidate<EdgeType extends EdgeLayoutInput> {
  readonly edge: EdgeType;
  readonly fromBox: BoxRect;
  readonly index: number;
  readonly toBox: BoxRect;
}

interface SegmentPoints {
  readonly endX: number;
  readonly endY: number;
  readonly startX: number;
  readonly startY: number;
}

const ZERO = 0;
const HALF = 2;
const HORIZONTAL_GAP_THRESHOLD = 12;
const VERTICAL_GAP_THRESHOLD = 6;
const STRAIGHT_EPSILON = 1;
const LANE_SPREAD_STEP = 14;
const STRAIGHT_LANE_THRESHOLD = 14;
const CHANNEL_BUCKET = 24;

function boxMidX(box: BoxRect): number {
  return box.left + box.width / HALF;
}

function boxMidY(box: BoxRect): number {
  return box.top + box.height / HALF;
}

function resolveEdgeAxis(from: BoxRect, to: BoxRect): EdgeAxis {
  if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD || from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) {
    return "horizontal";
  }
  return "vertical";
}

function buildStraightPath(pts: SegmentPoints, axis: EdgeAxis): ComputedEdgePath {
  return {
    axis,
    labelX: (pts.startX + pts.endX) / HALF,
    labelY: (pts.startY + pts.endY) / HALF,
    pathData: buildRoundedPolyline([
      { px: pts.startX, py: pts.startY },
      { px: pts.endX, py: pts.endY },
    ]),
    startX: pts.startX,
    startY: pts.startY,
  };
}

function buildDetourResult(pts: SegmentPoints, detour: readonly Point[]): ComputedEdgePath {
  const midPt = detour.at(HALF);
  let labelY = (pts.startY + pts.endY) / HALF;
  if (midPt) {
    labelY = midPt.py;
  }
  return {
    axis: "horizontal",
    labelX: (pts.startX + pts.endX) / HALF,
    labelY,
    pathData: buildRoundedPolyline(detour),
    startX: pts.startX,
    startY: pts.startY,
  };
}

function buildHorizontalOrtho(pts: SegmentPoints, laneOffset: number, obstacles: readonly BoxRect[]): ComputedEdgePath {
  const detour = buildDetourWaypoints({
    endX: pts.endX,
    endY: pts.endY,
    laneOffset,
    obstacles,
    startX: pts.startX,
    startY: pts.startY,
  });
  if (detour !== null) {
    return buildDetourResult(pts, detour);
  }
  if (Math.abs(pts.endY - pts.startY) <= STRAIGHT_EPSILON) {
    return buildStraightPath(pts, "horizontal");
  }
  const midX = clampMid((pts.startX + pts.endX) / HALF + laneOffset, pts.startX, pts.endX);
  return {
    axis: "horizontal",
    labelX: midX,
    labelY: (pts.startY + pts.endY) / HALF,
    pathData: buildRoundedPolyline([
      { px: pts.startX, py: pts.startY },
      { px: midX, py: pts.startY },
      { px: midX, py: pts.endY },
      { px: pts.endX, py: pts.endY },
    ]),
    startX: pts.startX,
    startY: pts.startY,
  };
}

function buildVerticalDetourResult(pts: SegmentPoints, detour: readonly Point[]): ComputedEdgePath {
  const midPt = detour.at(HALF);
  let labelX = (pts.startX + pts.endX) / HALF;
  if (midPt) {
    labelX = midPt.px;
  }
  return {
    axis: "vertical",
    labelX,
    labelY: (pts.startY + pts.endY) / HALF,
    pathData: buildRoundedPolyline(detour),
    startX: pts.startX,
    startY: pts.startY,
  };
}

function buildVerticalOrtho(pts: SegmentPoints, laneOffset: number, obstacles: readonly BoxRect[]): ComputedEdgePath {
  const detour = buildVerticalDetourWaypoints({
    endX: pts.endX,
    endY: pts.endY,
    laneOffset,
    obstacles,
    startX: pts.startX,
    startY: pts.startY,
  });
  if (detour !== null) {
    return buildVerticalDetourResult(pts, detour);
  }
  if (Math.abs(pts.endX - pts.startX) <= STRAIGHT_EPSILON) {
    return buildStraightPath(pts, "vertical");
  }
  const midY = clampMid((pts.startY + pts.endY) / HALF + laneOffset, pts.startY, pts.endY);
  return {
    axis: "vertical",
    labelX: (pts.startX + pts.endX) / HALF,
    labelY: midY,
    pathData: buildRoundedPolyline([
      { px: pts.startX, py: pts.startY },
      { px: pts.startX, py: midY },
      { px: pts.endX, py: midY },
      { px: pts.endX, py: pts.endY },
    ]),
    startX: pts.startX,
    startY: pts.startY,
  };
}

function resolveSegmentEndpoints(options: {
  readonly from: BoxRect;
  readonly fromOffset: number;
  readonly to: BoxRect;
  readonly toOffset: number;
}): { readonly axis: EdgeAxis; readonly pts: SegmentPoints } {
  const { from, fromOffset, to, toOffset } = options;
  if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD) {
    return {
      axis: "horizontal",
      pts: { endX: to.left, endY: boxMidY(to) + toOffset, startX: from.right, startY: boxMidY(from) + fromOffset },
    };
  }
  if (from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) {
    return {
      axis: "horizontal",
      pts: { endX: to.right, endY: boxMidY(to) + toOffset, startX: from.left, startY: boxMidY(from) + fromOffset },
    };
  }
  if (to.top >= from.bottom + VERTICAL_GAP_THRESHOLD) {
    return {
      axis: "vertical",
      pts: { endX: boxMidX(to) + toOffset, endY: to.top, startX: boxMidX(from) + fromOffset, startY: from.bottom },
    };
  }
  return {
    axis: "vertical",
    pts: { endX: boxMidX(to) + toOffset, endY: to.bottom, startX: boxMidX(from) + fromOffset, startY: from.top },
  };
}

function computeEdgePath(options: {
  readonly from: BoxRect;
  readonly fromOffset: number;
  readonly laneOffset?: number;
  readonly obstacles?: readonly BoxRect[];
  readonly to: BoxRect;
  readonly toOffset: number;
}): ComputedEdgePath {
  const { axis, pts } = resolveSegmentEndpoints(options);
  const laneOffset = options.laneOffset ?? ZERO;
  if (axis === "horizontal") {
    return buildHorizontalOrtho(pts, laneOffset, options.obstacles ?? []);
  }
  return buildVerticalOrtho(pts, laneOffset, options.obstacles ?? []);
}

function bucketCoord(value: number): number {
  return Math.round(value / CHANNEL_BUCKET);
}

function channelKeyForEdge(fromBox: BoxRect, toBox: BoxRect): string {
  if (resolveEdgeAxis(fromBox, toBox) === "horizontal") {
    const startBucket = bucketCoord(Math.min(fromBox.right, toBox.right));
    const endBucket = bucketCoord(Math.max(fromBox.left, toBox.left));
    return `h:${String(startBucket)}:${String(endBucket)}`;
  }
  const startBucket = bucketCoord(Math.min(fromBox.bottom, toBox.bottom));
  const endBucket = bucketCoord(Math.max(fromBox.top, toBox.top));
  return `v:${String(startBucket)}:${String(endBucket)}`;
}

function sortCoordForPort(box: BoxRect, other: BoxRect): number {
  if (resolveEdgeAxis(box, other) === "horizontal") {
    return boxMidY(other);
  }
  return boxMidX(other);
}

function buildOffsetLookup<EdgeType extends EdgeLayoutInput>(
  groups: ReadonlyMap<string, readonly ResolvedEdgeCandidate<EdgeType>[]>,
  sortKey: (item: ResolvedEdgeCandidate<EdgeType>) => number,
  step: number,
): ReadonlyMap<number, number> {
  const lookup = new Map<number, number>();
  for (const list of groups.values()) {
    const ordered = list.toSorted((first, second) => sortKey(first) - sortKey(second));
    for (const [slot, item] of ordered.entries()) {
      lookup.set(item.index, computeCenteredOffset(slot, ordered.length, step));
    }
  }
  return lookup;
}

function collectObstacles(boxes: ReadonlyMap<string, BoxRect>, edge: EdgeLayoutInput): readonly BoxRect[] {
  const obstacles: BoxRect[] = [];
  for (const [key, box] of boxes.entries()) {
    if (key !== edge.from && key !== edge.to) {
      obstacles.push(box);
    }
  }
  return obstacles;
}

function needsChannelLane<EdgeType extends EdgeLayoutInput>(item: ResolvedEdgeCandidate<EdgeType>): boolean {
  if (resolveEdgeAxis(item.fromBox, item.toBox) === "horizontal") {
    return Math.abs(boxMidY(item.fromBox) - boxMidY(item.toBox)) > STRAIGHT_LANE_THRESHOLD;
  }
  return Math.abs(boxMidX(item.fromBox) - boxMidX(item.toBox)) > STRAIGHT_LANE_THRESHOLD;
}

function resolveCandidates<EdgeType extends EdgeLayoutInput>(
  edges: readonly EdgeType[],
  boxes: ReadonlyMap<string, BoxRect>,
): readonly ResolvedEdgeCandidate<EdgeType>[] {
  const candidates: ResolvedEdgeCandidate<EdgeType>[] = [];
  for (const [index, edge] of edges.entries()) {
    const fromBox = boxes.get(edge.from);
    const toBox = boxes.get(edge.to);
    if (fromBox && toBox) {
      candidates.push({ edge, fromBox, index, toBox });
    }
  }
  return candidates;
}

type EdgeAxis = "horizontal" | "vertical";

function resolveSides(from: BoxRect, to: BoxRect): readonly [BoxSide, BoxSide] {
  if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD) {
    return ["right", "left"];
  }
  if (from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) {
    return ["left", "right"];
  }
  if (to.top >= from.bottom + VERTICAL_GAP_THRESHOLD) {
    return ["bottom", "top"];
  }
  return ["top", "bottom"];
}

function sideLengthForBox(box: BoxRect, side: BoxSide): number {
  if (side === "left" || side === "right") {
    return box.height;
  }
  return box.width;
}

function collectPortAttachments<EdgeType extends EdgeLayoutInput>(
  candidates: readonly ResolvedEdgeCandidate<EdgeType>[],
): readonly PortAttachment[] {
  const attachments: PortAttachment[] = [];
  for (const item of candidates) {
    const [fromSide, toSide] = resolveSides(item.fromBox, item.toBox);
    attachments.push(
      {
        edgeIndex: item.index,
        nodeKey: item.edge.from,
        otherCoord: sortCoordForPort(item.fromBox, item.toBox),
        role: "from",
        side: fromSide,
        sideLength: sideLengthForBox(item.fromBox, fromSide),
      },
      {
        edgeIndex: item.index,
        nodeKey: item.edge.to,
        otherCoord: sortCoordForPort(item.toBox, item.fromBox),
        role: "to",
        side: toSide,
        sideLength: sideLengthForBox(item.toBox, toSide),
      },
    );
  }
  return attachments;
}

function layoutGraphEdges<EdgeType extends EdgeLayoutInput>(
  edges: readonly EdgeType[],
  boxes: ReadonlyMap<string, BoxRect>,
): readonly { readonly edge: EdgeType; readonly index: number; readonly path: ComputedEdgePath }[] {
  const candidates = resolveCandidates(edges, boxes);
  const { fromMap, toMap } = buildUnifiedPortOffsets(collectPortAttachments(candidates));
  const laneOffsets = buildOffsetLookup(
    groupByKey(
      candidates.filter((item) => needsChannelLane(item)),
      (item) => channelKeyForEdge(item.fromBox, item.toBox),
    ),
    (item) => boxMidY(item.fromBox) + boxMidY(item.toBox),
    LANE_SPREAD_STEP,
  );
  return candidates.map((item) => ({
    edge: item.edge,
    index: item.index,
    path: computeEdgePath({
      from: item.fromBox,
      fromOffset: fromMap.get(item.index) ?? ZERO,
      laneOffset: laneOffsets.get(item.index) ?? ZERO,
      obstacles: collectObstacles(boxes, item.edge),
      to: item.toBox,
      toOffset: toMap.get(item.index) ?? ZERO,
    }),
  }));
}

export { measureNodeBoxes } from "./graph-routing.ts";
export { layoutGraphEdges };
export type { ComputedEdgePath };
