import {
  DEPTH_STEP,
  ZERO,
  isRecord,
  parseAction,
  parseCols,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import type {
  GraphChangeKind,
  GraphDiffCodeLine,
  GraphDiffLineKind,
  GraphNodeChangeLine,
  GraphNodeDiffPopover,
  GraphNodeItem,
  GridCols,
  MockupAction,
  MockupNode,
  ProjectionGraphNode,
  TableNode,
} from "./json-types.ts";
import type { ProjectionEdgeSpec, ProjectionEdgeStatus } from "../../index.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

const EDGE_STATUSES: readonly ProjectionEdgeStatus[] = ["neutral", "added", "removed", "modified", "moved"];
const CHANGE_KINDS: readonly GraphChangeKind[] = ["added", "removed", "modified", "neutral"];
const DIFF_LINE_KINDS: readonly GraphDiffLineKind[] = ["added", "removed", "context"];

function parseDiffCodeLine(entry: unknown): GraphDiffCodeLine | null {
  if (!isRecord(entry)) {
    return null;
  }
  const text = readOptionalString(entry, "text");
  if (text === null) {
    return null;
  }
  const kind = pickFrom(entry["kind"], DIFF_LINE_KINDS) ?? "context";
  return { kind, text };
}

function parseDiffLines(raw: unknown): readonly GraphDiffCodeLine[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  return raw.map((entry) => parseDiffCodeLine(entry)).filter((item): item is GraphDiffCodeLine => item !== null);
}

function readDiffMeta(
  raw: JsonRecord,
): { readonly commit?: string; readonly file: string; readonly title: string } | null {
  const title = readRequiredString(raw, "title");
  const file = readRequiredString(raw, "file");
  if (title === null || file === null) {
    return null;
  }
  const extras: { commit?: string } = {};
  setOptional(extras, "commit", readOptionalString(raw, "commit"));
  return { ...extras, file, title };
}

function parseGraphDiffPopover(raw: unknown): GraphNodeDiffPopover | null {
  if (!isRecord(raw)) {
    return null;
  }
  const meta = readDiffMeta(raw);
  const lines = parseDiffLines(raw["lines"]);
  if (meta === null || lines === null) {
    return null;
  }
  return { ...meta, lines };
}

function readChangeLineExtras(entry: JsonRecord): {
  readonly action?: MockupAction;
  readonly diff?: GraphNodeDiffPopover;
  readonly tag?: string;
} {
  const extras: { action?: MockupAction; diff?: GraphNodeDiffPopover; tag?: string } = {};
  setOptional(extras, "action", parseAction(entry["action"]));
  setOptional(extras, "diff", parseGraphDiffPopover(entry["diff"]));
  setOptional(extras, "tag", readOptionalString(entry, "tag"));
  return extras;
}

function parseGraphChangeLine(entry: unknown): GraphNodeChangeLine | null {
  if (!isRecord(entry)) {
    return null;
  }
  const text = readRequiredString(entry, "text");
  if (text === null) {
    return null;
  }
  const kind = pickFrom(entry["kind"], CHANGE_KINDS) ?? "neutral";
  return { ...readChangeLineExtras(entry), kind, text };
}

function parseGraphChangeList(raw: unknown): readonly GraphNodeChangeLine[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const items = raw
    .map((entry) => parseGraphChangeLine(entry))
    .filter((item): item is GraphNodeChangeLine => item !== null);
  if (items.length > ZERO) {
    return items;
  }
  return null;
}

function readGraphNodeExtras(entry: JsonRecord): {
  readonly changes?: readonly GraphNodeChangeLine[];
  readonly footer?: string;
  readonly status?: ProjectionEdgeStatus;
  readonly subtitle?: string;
} {
  const extras: {
    changes?: readonly GraphNodeChangeLine[];
    footer?: string;
    status?: ProjectionEdgeStatus;
    subtitle?: string;
  } = {};
  setOptional(extras, "changes", parseGraphChangeList(entry["changes"]));
  setOptional(extras, "footer", readOptionalString(entry, "footer"));
  setOptional(extras, "status", pickFrom(entry["status"], EDGE_STATUSES));
  setOptional(extras, "subtitle", readOptionalString(entry, "subtitle"));
  return extras;
}

function parseGraphNodeItem(entry: unknown): GraphNodeItem | null {
  if (!isRecord(entry)) {
    return null;
  }
  const key = readRequiredString(entry, "key");
  const title = readRequiredString(entry, "title");
  if (key === null || title === null) {
    return null;
  }
  return { ...readGraphNodeExtras(entry), key, title };
}

function parseGraphEdgeItem(entry: unknown): ProjectionEdgeSpec | null {
  if (!isRecord(entry)) {
    return null;
  }
  const from = readRequiredString(entry, "from");
  const to = readRequiredString(entry, "to");
  if (from === null || to === null) {
    return null;
  }
  const extras: { label?: string; status?: ProjectionEdgeStatus } = {};
  setOptional(extras, "label", readOptionalString(entry, "label"));
  setOptional(extras, "status", pickFrom(entry["status"], EDGE_STATUSES));
  return { ...extras, from, to };
}

function parseEdgeList(rawEdges: unknown): readonly ProjectionEdgeSpec[] {
  if (!Array.isArray(rawEdges)) {
    return [];
  }
  return rawEdges.map((entry) => parseGraphEdgeItem(entry)).filter((item): item is ProjectionEdgeSpec => item !== null);
}

function parseProjectionGraphNode(raw: JsonRecord): ProjectionGraphNode | string {
  const rawNodes = raw["nodes"];
  if (!Array.isArray(rawNodes)) {
    return "projection-graph requires a nodes array";
  }
  const nodes = rawNodes
    .map((entry) => parseGraphNodeItem(entry))
    .filter((item): item is GraphNodeItem => item !== null);
  const extras: { cols?: GridCols } = {};
  setOptional(extras, "cols", parseCols(raw["cols"]));
  return { ...readBaseFields(raw), ...extras, edges: parseEdgeList(raw["edges"]), nodes, type: "projection-graph" };
}

type NodeParser = (raw: unknown, depth: number) => MockupNode | string;

function parseStringArray(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string");
}

function parseTableCell(cell: unknown, depth: number, parseAny: NodeParser): string | MockupNode {
  if (typeof cell === "string") {
    return cell;
  }
  const parsed = parseAny(cell, depth + DEPTH_STEP);
  if (typeof parsed === "string") {
    return "";
  }
  return parsed;
}

function parseTableRow(row: unknown, depth: number, parseAny: NodeParser): readonly (string | MockupNode)[] {
  if (!Array.isArray(row)) {
    return [];
  }
  return row.map((cell) => parseTableCell(cell, depth, parseAny));
}

function parseTableNode(raw: JsonRecord, depth: number, parseAny: NodeParser): TableNode {
  const columns = parseStringArray(raw["columns"]);
  const rawRows = raw["rows"];
  const rows: (readonly (string | MockupNode)[])[] = [];
  if (Array.isArray(rawRows)) {
    for (const row of rawRows) {
      rows.push(parseTableRow(row, depth, parseAny));
    }
  }
  const extras: { caption?: string } = {};
  setOptional(extras, "caption", readOptionalString(raw, "caption"));
  return { ...readBaseFields(raw), ...extras, columns, rows, type: "table" };
}

export { parseProjectionGraphNode, parseTableNode };
