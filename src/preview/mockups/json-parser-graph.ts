import {
  DEPTH_STEP,
  isRecord,
  parseCols,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import type { GraphNodeItem, GridCols, MockupNode, ProjectionGraphNode, TableNode } from "./json-types.ts";
import type { ProjectionEdgeSpec, ProjectionEdgeStatus } from "../../index.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

const EDGE_STATUSES: readonly ProjectionEdgeStatus[] = ["neutral", "added", "removed", "modified", "moved"];

function parseGraphNodeItem(entry: unknown): GraphNodeItem | null {
  if (!isRecord(entry)) {
    return null;
  }
  const key = readRequiredString(entry, "key");
  const title = readRequiredString(entry, "title");
  if (key === null || title === null) {
    return null;
  }
  const extras: { status?: ProjectionEdgeStatus; subtitle?: string } = {};
  setOptional(extras, "status", pickFrom(entry["status"], EDGE_STATUSES));
  setOptional(extras, "subtitle", readOptionalString(entry, "subtitle"));
  return { ...extras, key, title };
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
