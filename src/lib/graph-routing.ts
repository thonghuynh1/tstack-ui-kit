interface Point {
  readonly px: number;
  readonly py: number;
}

interface BoxBounds {
  readonly bottom: number;
  readonly height: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly width: number;
}

type BoxSide = "left" | "right" | "top" | "bottom";

interface PortAttachment {
  readonly edgeIndex: number;
  readonly nodeKey: string;
  readonly otherCoord: number;
  readonly role: "from" | "to";
  readonly side: BoxSide;
  readonly sideLength?: number;
}

const ZERO = 0;
const ONE = 1;
const HALF = 2;
const MIN_POLYLINE_POINTS = 2;
const EPSILON = 0.5;
const MAX_CORNER_RADIUS = 10;
const OBSTACLE_SLOP = 2;
const MIN_CORRIDOR_GAP = 12;
const OUTER_CORRIDOR_PAD = 22;
const MIN_GUTTER_MARGIN = 8;
const PORT_SPREAD_STEP = 18;
const PORT_EDGE_INSET = 6;

function clampMid(value: number, edgeStart: number, edgeEnd: number): number {
  const low = Math.min(edgeStart, edgeEnd) + MIN_GUTTER_MARGIN;
  const high = Math.max(edgeStart, edgeEnd) - MIN_GUTTER_MARGIN;
  if (low >= high) {
    return (edgeStart + edgeEnd) / HALF;
  }
  return Math.max(low, Math.min(high, value));
}

function isSamePoint(first: Point, second: Point): boolean {
  return Math.abs(first.px - second.px) <= EPSILON && Math.abs(first.py - second.py) <= EPSILON;
}

function isCollinear(first: Point, second: Point, third: Point): boolean {
  const sameX = Math.abs(first.px - second.px) <= EPSILON && Math.abs(second.px - third.px) <= EPSILON;
  const sameY = Math.abs(first.py - second.py) <= EPSILON && Math.abs(second.py - third.py) <= EPSILON;
  return sameX || sameY;
}

function dedupePoints(raw: readonly Point[]): readonly Point[] {
  const deduped: Point[] = [];
  for (const pt of raw) {
    const prev = deduped.at(-ONE);
    if (!prev || !isSamePoint(prev, pt)) {
      deduped.push(pt);
    }
  }
  return deduped;
}

function shouldKeepPoint(prev: Point | null, curr: Point, next: Point | null): boolean {
  if (!prev || !next) {
    return true;
  }
  return !isCollinear(prev, curr, next);
}

function simplifyPoints(raw: readonly Point[]): readonly Point[] {
  const deduped = dedupePoints(raw);
  const clean: Point[] = [];
  for (const [index, pt] of deduped.entries()) {
    if (shouldKeepPoint(clean.at(-ONE) ?? null, pt, deduped.at(index + ONE) ?? null)) {
      clean.push(pt);
    }
  }
  return clean;
}

function stepAlong(origin: Point, target: Point, distance: number): Point {
  const deltaX = target.px - origin.px;
  const deltaY = target.py - origin.py;
  const length = Math.hypot(deltaX, deltaY);
  return { px: origin.px + (deltaX / length) * distance, py: origin.py + (deltaY / length) * distance };
}

function buildCornerSegment(prev: Point, curr: Point, next: Point): string {
  const lenIn = Math.hypot(curr.px - prev.px, curr.py - prev.py);
  const lenOut = Math.hypot(next.px - curr.px, next.py - curr.py);
  const radius = Math.min(MAX_CORNER_RADIUS, lenIn / HALF, lenOut / HALF);
  const entry = stepAlong(curr, prev, radius);
  const exit = stepAlong(curr, next, radius);
  return `L ${String(entry.px)} ${String(entry.py)} Q ${String(curr.px)} ${String(curr.py)}, ${String(exit.px)} ${String(exit.py)}`;
}

function appendInteriorCorners(points: readonly Point[], cmds: string[]): void {
  for (let index = ONE; index < points.length - ONE; index += ONE) {
    const prev = points.at(index - ONE);
    const curr = points.at(index);
    const next = points.at(index + ONE);
    if (prev && curr && next) {
      cmds.push(buildCornerSegment(prev, curr, next));
    }
  }
}

function buildRoundedPolyline(raw: readonly Point[]): string {
  const points = simplifyPoints(raw);
  const first = points.at(ZERO);
  const last = points.at(-ONE);
  if (!first || !last || points.length < MIN_POLYLINE_POINTS) {
    return "";
  }
  const cmds: string[] = [`M ${String(first.px)} ${String(first.py)}`];
  appendInteriorCorners(points, cmds);
  cmds.push(`L ${String(last.px)} ${String(last.py)}`);
  return cmds.join(" ");
}

function findSpanObstacles(startX: number, endX: number, obstacles: readonly BoxBounds[]): readonly BoxBounds[] {
  const spanMin = Math.min(startX, endX) - OBSTACLE_SLOP;
  const spanMax = Math.max(startX, endX) + OBSTACLE_SLOP;
  return obstacles.filter((box) => box.left >= spanMin && box.right <= spanMax);
}

function appendGapCorridors(sorted: readonly BoxBounds[], candidates: number[]): void {
  const firstBox = sorted.at(ZERO);
  if (!firstBox) {
    return;
  }
  let maxBottom = firstBox.bottom;
  for (const box of sorted.slice(ONE)) {
    if (box.top - maxBottom >= MIN_CORRIDOR_GAP) {
      candidates.push((maxBottom + box.top) / HALF);
    }
    maxBottom = Math.max(maxBottom, box.bottom);
  }
  candidates.push(maxBottom + OUTER_CORRIDOR_PAD);
}

function collectCorridorCandidates(obstacles: readonly BoxBounds[]): readonly number[] {
  const sorted = obstacles.toSorted((first, second) => first.top - second.top);
  const firstBox = sorted.at(ZERO);
  if (!firstBox) {
    return [];
  }
  const candidates: number[] = [firstBox.top - OUTER_CORRIDOR_PAD];
  appendGapCorridors(sorted, candidates);
  return candidates;
}

function pickNearestCorridor(candidates: readonly number[], targetY: number): number {
  let best = candidates.at(ZERO) ?? targetY;
  let bestDist = Math.abs(best - targetY);
  for (const candidate of candidates.slice(ONE)) {
    const dist = Math.abs(candidate - targetY);
    if (dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return best;
}

function horizontalSpanEdges(obstacles: readonly BoxBounds[]): readonly [number, number] {
  let minLeft = Number.POSITIVE_INFINITY;
  let maxRight = Number.NEGATIVE_INFINITY;
  for (const box of obstacles) {
    minLeft = Math.min(minLeft, box.left);
    maxRight = Math.max(maxRight, box.right);
  }
  return [minLeft, maxRight];
}

function orderedSpanEdges(startX: number, endX: number, obstacles: readonly BoxBounds[]): readonly [number, number] {
  const [minLeft, maxRight] = horizontalSpanEdges(obstacles);
  if (endX >= startX) {
    return [minLeft, maxRight];
  }
  return [maxRight, minLeft];
}

function buildDetourWaypoints(options: {
  readonly endX: number;
  readonly endY: number;
  readonly laneOffset: number;
  readonly obstacles: readonly BoxBounds[];
  readonly startX: number;
  readonly startY: number;
}): readonly Point[] | null {
  const { endX, endY, laneOffset, obstacles, startX, startY } = options;
  const spanObstacles = findSpanObstacles(startX, endX, obstacles);
  if (spanObstacles.length === ZERO) {
    return null;
  }
  const corridorY = pickNearestCorridor(collectCorridorCandidates(spanObstacles), (startY + endY) / HALF);
  const [nearEdge, farEdge] = orderedSpanEdges(startX, endX, spanObstacles);
  const turnA = clampMid((startX + nearEdge) / HALF + laneOffset, startX, nearEdge);
  const turnB = clampMid((farEdge + endX) / HALF + laneOffset, farEdge, endX);
  return [
    { px: startX, py: startY },
    { px: turnA, py: startY },
    { px: turnA, py: corridorY },
    { px: turnB, py: corridorY },
    { px: turnB, py: endY },
    { px: endX, py: endY },
  ];
}

function measureNodeBoxes(container: HTMLElement): ReadonlyMap<string, BoxBounds> {
  const base = container.getBoundingClientRect();
  const map = new Map<string, BoxBounds>();
  const nodes = container.querySelectorAll<HTMLElement>("[data-projection-node]");
  for (const el of nodes) {
    const key = el.dataset["projectionNode"];
    if (typeof key === "string" && key.length > ZERO) {
      const rect = el.getBoundingClientRect();
      map.set(key, {
        bottom: rect.bottom - base.top,
        height: rect.height,
        left: rect.left - base.left,
        right: rect.right - base.left,
        top: rect.top - base.top,
        width: rect.width,
      });
    }
  }
  return map;
}

function computeCenteredOffset(slotIndex: number, totalSlots: number, step: number): number {
  const centered = slotIndex - (totalSlots - ONE) / HALF;
  return centered * step;
}

function groupByKey<Item>(items: readonly Item[], keyOf: (item: Item) => string): ReadonlyMap<string, readonly Item[]> {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const key = keyOf(item);
    const list = groups.get(key);
    if (list) {
      list.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
}

function findVerticalSpanObstacles(
  span: { readonly endY: number; readonly lineX: number; readonly startY: number },
  obstacles: readonly BoxBounds[],
): readonly BoxBounds[] {
  const spanMin = Math.min(span.startY, span.endY) - OBSTACLE_SLOP;
  const spanMax = Math.max(span.startY, span.endY) + OBSTACLE_SLOP;
  return obstacles.filter(
    (box) =>
      box.top >= spanMin &&
      box.bottom <= spanMax &&
      box.left - OBSTACLE_SLOP <= span.lineX &&
      box.right + OBSTACLE_SLOP >= span.lineX,
  );
}

function appendVerticalGapCorridors(sorted: readonly BoxBounds[], candidates: number[]): void {
  const firstBox = sorted.at(ZERO);
  if (!firstBox) {
    return;
  }
  let maxRight = firstBox.right;
  for (const box of sorted.slice(ONE)) {
    if (box.left - maxRight >= MIN_CORRIDOR_GAP) {
      candidates.push((maxRight + box.left) / HALF);
    }
    maxRight = Math.max(maxRight, box.right);
  }
  candidates.push(maxRight + OUTER_CORRIDOR_PAD);
}

function collectVerticalCorridors(obstacles: readonly BoxBounds[]): readonly number[] {
  const sorted = obstacles.toSorted((first, second) => first.left - second.left);
  const firstBox = sorted.at(ZERO);
  if (!firstBox) {
    return [];
  }
  const candidates: number[] = [firstBox.left - OUTER_CORRIDOR_PAD];
  appendVerticalGapCorridors(sorted, candidates);
  return candidates;
}

function verticalSpanEdges(obstacles: readonly BoxBounds[]): readonly [number, number] {
  let minTop = Number.POSITIVE_INFINITY;
  let maxBottom = Number.NEGATIVE_INFINITY;
  for (const box of obstacles) {
    minTop = Math.min(minTop, box.top);
    maxBottom = Math.max(maxBottom, box.bottom);
  }
  return [minTop, maxBottom];
}

function orderedVerticalSpanEdges(
  startY: number,
  endY: number,
  obstacles: readonly BoxBounds[],
): readonly [number, number] {
  const [minTop, maxBottom] = verticalSpanEdges(obstacles);
  if (endY >= startY) {
    return [minTop, maxBottom];
  }
  return [maxBottom, minTop];
}

function pickVisibleVerticalCorridor(spanObstacles: readonly BoxBounds[], targetX: number, laneOffset: number): number {
  const raw = collectVerticalCorridors(spanObstacles);
  const visible = raw.filter((coord) => coord + laneOffset >= ZERO);
  if (visible.length > ZERO) {
    return pickNearestCorridor(visible, targetX) + laneOffset;
  }
  return pickNearestCorridor(raw, targetX) + laneOffset;
}

function buildVerticalDetourWaypoints(options: {
  readonly endX: number;
  readonly endY: number;
  readonly laneOffset: number;
  readonly obstacles: readonly BoxBounds[];
  readonly startX: number;
  readonly startY: number;
}): readonly Point[] | null {
  const { endX, endY, laneOffset, obstacles, startX, startY } = options;
  const spanObstacles = findVerticalSpanObstacles({ endY, lineX: (startX + endX) / HALF, startY }, obstacles);
  if (spanObstacles.length === ZERO) {
    return null;
  }
  const corridorX = pickVisibleVerticalCorridor(spanObstacles, (startX + endX) / HALF, laneOffset);
  const [nearEdge, farEdge] = orderedVerticalSpanEdges(startY, endY, spanObstacles);
  const turnA = clampMid((startY + nearEdge) / HALF, startY, nearEdge);
  const turnB = clampMid((farEdge + endY) / HALF, farEdge, endY);
  return [
    { px: startX, py: startY },
    { px: startX, py: turnA },
    { px: corridorX, py: turnA },
    { px: corridorX, py: turnB },
    { px: endX, py: turnB },
    { px: endX, py: endY },
  ];
}

function resolvePortStep(list: readonly PortAttachment[]): number {
  const first = list.at(ZERO);
  if (!first || typeof first.sideLength !== "number" || list.length <= ONE) {
    return PORT_SPREAD_STEP;
  }
  const usableSpan = Math.max(ZERO, first.sideLength - HALF * PORT_EDGE_INSET);
  return Math.min(PORT_SPREAD_STEP, usableSpan / Math.max(ONE, list.length - ONE));
}

function assignSideGroupOffsets(
  list: readonly PortAttachment[],
  fromMap: Map<number, number>,
  toMap: Map<number, number>,
): void {
  const ordered = list.toSorted((first, second) => first.otherCoord - second.otherCoord);
  const step = resolvePortStep(ordered);
  for (const [slot, att] of ordered.entries()) {
    const offset = computeCenteredOffset(slot, ordered.length, step);
    if (att.role === "from") {
      fromMap.set(att.edgeIndex, offset);
    } else {
      toMap.set(att.edgeIndex, offset);
    }
  }
}

function buildUnifiedPortOffsets(attachments: readonly PortAttachment[]): {
  readonly fromMap: ReadonlyMap<number, number>;
  readonly toMap: ReadonlyMap<number, number>;
} {
  const fromMap = new Map<number, number>();
  const toMap = new Map<number, number>();
  const groups = groupByKey(attachments, (att) => `${att.nodeKey}:${att.side}`);
  for (const list of groups.values()) {
    assignSideGroupOffsets(list, fromMap, toMap);
  }
  return { fromMap, toMap };
}

export {
  buildDetourWaypoints,
  buildRoundedPolyline,
  buildUnifiedPortOffsets,
  buildVerticalDetourWaypoints,
  clampMid,
  computeCenteredOffset,
  groupByKey,
  measureNodeBoxes,
};
export type { BoxBounds, BoxSide, Point, PortAttachment };
