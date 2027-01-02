import type { BadgeVariant, DialogSize } from "../../index.ts";
import type {
  CardNode,
  DialogNode,
  GridCols,
  GridNode,
  MockupAction,
  MockupNode,
  MockupState,
  ParsedMockupResult,
  RowNode,
  StackNode,
  StateValue,
} from "./json-types.ts";
import {
  DEPTH_STEP,
  MAX_DEPTH,
  ZERO,
  isRecord,
  parseAction,
  parseCols,
  parseInlineBadge,
  parseStateValue,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import {
  parseAccordionNode,
  parseAlertNode,
  parseCheckboxNode,
  parseDeltaCountersNode,
  parseDiffBadgeNode,
  parseDropdownNode,
  parseEmptyStateNode,
  parsePopoverNode,
  parseProjectionGraphNode,
  parseSegmentedNode,
  parseSliderNode,
  parseTableNode,
  parseTabsNode,
  parseToggleGroupNode,
  parseTooltipNode,
} from "./json-parser-extended.ts";
import {
  parseBadgeNode,
  parseButtonNode,
  parseInputNode,
  parseMultiSelectNode,
  parseSearchInputNode,
  parseSelectNode,
  parseStatNode,
  parseTextNode,
  parseTextareaNode,
} from "./json-parser-nodes.ts";
import { parseMeta, parseRevision, validateSchemaVersion } from "./json-parser-meta.ts";
import { CURRENT_SCHEMA_VERSION } from "./json-types.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";
import { parseEvidenceGalleryNode } from "./json-parser-evidence.ts";

const GAPS = ["sm", "md", "lg"] as const;
const JUSTIFIES = ["start", "between", "end"] as const;
const CARD_SIZES = ["default", "sm"] as const;
const DIALOG_SIZES: readonly DialogSize[] = ["sm", "default", "lg", "xl"];

type NodeParserFn = (raw: unknown, depth: number) => MockupNode | string;

function parseState(raw: unknown): MockupState {
  if (!isRecord(raw)) {
    return {};
  }
  const entries: [string, StateValue][] = [];
  for (const [key, value] of Object.entries(raw)) {
    const parsed = parseStateValue(value);
    if (parsed !== null) {
      entries.push([key, parsed]);
    }
  }
  return Object.fromEntries(entries);
}

function parseChildren(raw: unknown, depth: number, parseAny: NodeParserFn): readonly MockupNode[] | string {
  if (!Array.isArray(raw)) {
    return [];
  }
  const nodes: MockupNode[] = [];
  for (const item of raw) {
    const parsed = parseAny(item, depth + DEPTH_STEP);
    if (typeof parsed === "string") {
      return parsed;
    }
    nodes.push(parsed);
  }
  return nodes;
}

function parseStackNode(raw: JsonRecord, depth: number, parseAny: NodeParserFn): StackNode | string {
  const children = parseChildren(raw["children"], depth, parseAny);
  if (typeof children === "string") {
    return children;
  }
  const extras: { gap?: "sm" | "md" | "lg" } = {};
  setOptional(extras, "gap", pickFrom(raw["gap"], GAPS));
  return { ...readBaseFields(raw), ...extras, children, type: "stack" };
}

function parseRowNode(raw: JsonRecord, depth: number, parseAny: NodeParserFn): RowNode | string {
  const children = parseChildren(raw["children"], depth, parseAny);
  if (typeof children === "string") {
    return children;
  }
  const extras: { gap?: "sm" | "md" | "lg"; justify?: "start" | "between" | "end" } = {};
  setOptional(extras, "gap", pickFrom(raw["gap"], GAPS));
  setOptional(extras, "justify", pickFrom(raw["justify"], JUSTIFIES));
  return { ...readBaseFields(raw), ...extras, children, type: "row" };
}

function parseGridNode(raw: JsonRecord, depth: number, parseAny: NodeParserFn): GridNode | string {
  const children = parseChildren(raw["children"], depth, parseAny);
  if (typeof children === "string") {
    return children;
  }
  const extras: { cols?: GridCols } = {};
  setOptional(extras, "cols", parseCols(raw["cols"]));
  return { ...readBaseFields(raw), ...extras, children, type: "grid" };
}

function readCardExtras(raw: JsonRecord): {
  readonly badge?: { readonly label: string; readonly variant?: BadgeVariant };
  readonly description?: string;
  readonly size?: "default" | "sm";
  readonly title?: string;
} {
  const extras: {
    badge?: { readonly label: string; readonly variant?: BadgeVariant };
    description?: string;
    size?: "default" | "sm";
    title?: string;
  } = {};
  setOptional(extras, "badge", parseInlineBadge(raw["badge"]));
  setOptional(extras, "description", readOptionalString(raw, "description"));
  setOptional(extras, "size", pickFrom(raw["size"], CARD_SIZES));
  setOptional(extras, "title", readOptionalString(raw, "title"));
  return extras;
}

function parseCardNode(raw: JsonRecord, depth: number, parseAny: NodeParserFn): CardNode | string {
  const children = parseChildren(raw["children"], depth, parseAny);
  if (typeof children === "string") {
    return children;
  }
  const base: CardNode = { ...readBaseFields(raw), ...readCardExtras(raw), children, type: "card" };
  if (!Object.hasOwn(raw, "footer")) {
    return base;
  }
  const footer = parseChildren(raw["footer"], depth, parseAny);
  if (typeof footer === "string") {
    return footer;
  }
  return { ...base, footer };
}

function readDialogExtras(raw: JsonRecord): {
  readonly confirmAction?: MockupAction;
  readonly confirmLabel?: string;
  readonly description?: string;
  readonly size?: DialogSize;
} {
  const extras: { confirmAction?: MockupAction; confirmLabel?: string; description?: string; size?: DialogSize } = {};
  setOptional(extras, "confirmAction", parseAction(raw["confirmAction"]));
  setOptional(extras, "confirmLabel", readOptionalString(raw, "confirmLabel"));
  setOptional(extras, "description", readOptionalString(raw, "description"));
  setOptional(extras, "size", pickFrom(raw["size"], DIALOG_SIZES));
  return extras;
}

function parseDialogNode(raw: JsonRecord, depth: number, parseAny: NodeParserFn): DialogNode | string {
  const openBind = readRequiredString(raw, "openBind");
  const title = readRequiredString(raw, "title");
  if (openBind === null || title === null) {
    return "dialog node requires openBind and title";
  }
  if (Object.hasOwn(raw, "children")) {
    const children = parseChildren(raw["children"], depth, parseAny);
    if (typeof children === "string") {
      return children;
    }
    return { ...readBaseFields(raw), ...readDialogExtras(raw), children, openBind, title, type: "dialog" };
  }
  return { ...readBaseFields(raw), ...readDialogExtras(raw), openBind, title, type: "dialog" };
}

const NODE_HANDLERS: Readonly<
  Record<string, (raw: JsonRecord, depth: number, parseAny: NodeParserFn) => MockupNode | string>
> = {
  accordion: (raw, depth, parseAny) =>
    parseAccordionNode(raw, depth, (items, nextDepth) => parseChildren(items, nextDepth, parseAny)),
  alert: (raw) => parseAlertNode(raw),
  badge: (raw) => parseBadgeNode(raw),
  button: (raw) => parseButtonNode(raw, parseAction(raw["action"])),
  card: parseCardNode,
  checkbox: (raw) => parseCheckboxNode(raw),
  "delta-counters": (raw) => parseDeltaCountersNode(raw),
  dialog: parseDialogNode,
  "diff-badge": (raw) => parseDiffBadgeNode(raw),
  divider: (raw) => ({ ...readBaseFields(raw), type: "divider" }),
  dropdown: (raw) => parseDropdownNode(raw),
  "empty-state": (raw, depth, parseAny) =>
    parseEmptyStateNode(raw, depth, (items, nextDepth) => parseChildren(items, nextDepth, parseAny)),
  "evidence-gallery": (raw) => parseEvidenceGalleryNode(raw),
  grid: parseGridNode,
  input: (raw) => parseInputNode(raw),
  "multi-select": (raw) => parseMultiSelectNode(raw),
  popover: (raw, depth, parseAny) =>
    parsePopoverNode(raw, depth, (items, nextDepth) => parseChildren(items, nextDepth, parseAny)),
  "projection-graph": (raw) => parseProjectionGraphNode(raw),
  row: parseRowNode,
  "search-input": (raw) => parseSearchInputNode(raw),
  "segmented-control": (raw) => parseSegmentedNode(raw),
  select: (raw) => parseSelectNode(raw),
  slider: (raw) => parseSliderNode(raw),
  stack: parseStackNode,
  stat: (raw) => parseStatNode(raw),
  table: (raw, depth, parseAny) => parseTableNode(raw, depth, parseAny),
  tabs: (raw, depth, parseAny) =>
    parseTabsNode(raw, depth, (items, nextDepth) => parseChildren(items, nextDepth, parseAny)),
  text: (raw) => parseTextNode(raw),
  textarea: (raw) => parseTextareaNode(raw),
  "toggle-group": (raw) => parseToggleGroupNode(raw),
  tooltip: (raw) => parseTooltipNode(raw),
};

function dispatchNodeHandler(raw: JsonRecord, depth: number, parseAny: NodeParserFn): MockupNode | string {
  const type = readRequiredString(raw, "type");
  if (type === null) {
    return "mockup node requires a string type";
  }
  const handler = NODE_HANDLERS[type];
  if (handler) {
    return handler(raw, depth, parseAny);
  }
  return `unknown mockup node type: "${type}"`;
}

function parseNode(raw: unknown, depth = ZERO): MockupNode | string {
  if (depth > MAX_DEPTH) {
    return "mockup tree exceeds maximum nesting depth";
  }
  if (!isRecord(raw)) {
    return "mockup node must be a JSON object";
  }
  return dispatchNodeHandler(raw, depth, parseNode);
}

function parseSpecRecord(raw: JsonRecord): ParsedMockupResult {
  const meta = parseMeta(raw);
  if (typeof meta === "string") {
    return { error: meta, ok: false };
  }
  const root = parseNode(raw["root"]);
  if (typeof root === "string") {
    return { error: root, ok: false };
  }
  return {
    ok: true,
    spec: {
      meta,
      revision: parseRevision(raw),
      root,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      state: parseState(raw["state"]),
    },
  };
}

function parseMockupSpec(raw: unknown): ParsedMockupResult {
  if (!isRecord(raw)) {
    return { error: "mockup spec must be a JSON object", ok: false };
  }
  const versionErr = validateSchemaVersion(raw);
  if (versionErr !== null) {
    return { error: versionErr, ok: false };
  }
  return parseSpecRecord(raw);
}

function parseMockupJson(text: string): ParsedMockupResult {
  try {
    return parseMockupSpec(JSON.parse(text));
  } catch (error) {
    if (error instanceof Error) {
      return { error: `JSON syntax error: ${error.message}`, ok: false };
    }
    return { error: "JSON syntax error: invalid JSON", ok: false };
  }
}

export { parseMockupJson, parseMockupSpec };
