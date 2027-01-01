import type {
  AccordionNode,
  AlertNode,
  CheckboxNode,
  DeltaCountersNode,
  DiffBadgeNode,
  DropdownNode,
  EmptyStateNode,
  MockupNode,
  PopoverNode,
  SegmentedNode,
  SliderNode,
  TabItemSpec,
  TabsNode,
  ToggleGroupNode,
  TooltipNode,
} from "./json-types.ts";
import type { AlertVariant, DiffStatus, EmptyStateSize, TabsListVariant } from "../../index.ts";
import {
  DEPTH_STEP,
  isRecord,
  parseOptions,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

type ChildParser = (raw: unknown, depth: number) => readonly MockupNode[] | string;

const ALERT_VARIANTS: readonly AlertVariant[] = ["default", "destructive", "success", "warning", "info"];
const DIFF_STATUSES: readonly DiffStatus[] = ["added", "removed", "modified", "moved"];
const TAB_VARIANTS: readonly TabsListVariant[] = ["default", "line"];
const EMPTY_SIZES: readonly EmptyStateSize[] = ["default", "sm"];

function readFiniteNumber(raw: JsonRecord, key: string): number | null {
  const value = raw[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return null;
}

function parseAlertNode(raw: JsonRecord): AlertNode | string {
  const title = readRequiredString(raw, "title");
  if (title === null) {
    return "alert node requires non-empty title";
  }
  const extras: { description?: string; variant?: AlertVariant } = {};
  setOptional(extras, "description", readOptionalString(raw, "description"));
  setOptional(extras, "variant", pickFrom(raw["variant"], ALERT_VARIANTS));
  return { ...readBaseFields(raw), ...extras, title, type: "alert" };
}

function parseCheckboxNode(raw: JsonRecord): CheckboxNode | string {
  const bind = readRequiredString(raw, "bind");
  const label = readRequiredString(raw, "label");
  if (bind === null || label === null) {
    return "checkbox node requires non-empty bind and label";
  }
  return { ...readBaseFields(raw), bind, label, type: "checkbox" };
}

function parseSliderNode(raw: JsonRecord): SliderNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "slider node requires non-empty bind key";
  }
  const extras: { label?: string; max?: number; min?: number; step?: number } = {};
  setOptional(extras, "label", readOptionalString(raw, "label"));
  setOptional(extras, "min", readFiniteNumber(raw, "min"));
  setOptional(extras, "max", readFiniteNumber(raw, "max"));
  setOptional(extras, "step", readFiniteNumber(raw, "step"));
  return { ...readBaseFields(raw), ...extras, bind, type: "slider" };
}

function parseDropdownNode(raw: JsonRecord): DropdownNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "dropdown node requires non-empty bind key";
  }
  const extras: { label?: string; placeholder?: string } = {};
  setOptional(extras, "label", readOptionalString(raw, "label"));
  setOptional(extras, "placeholder", readOptionalString(raw, "placeholder"));
  return { ...readBaseFields(raw), ...extras, bind, options: parseOptions(raw["options"]), type: "dropdown" };
}

function parseToggleGroupNode(raw: JsonRecord): ToggleGroupNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "toggle-group node requires non-empty bind key";
  }
  return { ...readBaseFields(raw), bind, options: parseOptions(raw["options"]), type: "toggle-group" };
}

function parseSegmentedNode(raw: JsonRecord): SegmentedNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "segmented-control node requires non-empty bind key";
  }
  return { ...readBaseFields(raw), bind, options: parseOptions(raw["options"]), type: "segmented-control" };
}

function parseTabEntry(entry: unknown, depth: number, parseChildren: ChildParser): TabItemSpec | string {
  if (!isRecord(entry)) {
    return "tab item must be an object";
  }
  const label = readRequiredString(entry, "label");
  const value = readRequiredString(entry, "value");
  if (label === null || value === null) {
    return "tab item requires non-empty label and value";
  }
  const children = parseChildren(entry["children"], depth + DEPTH_STEP);
  if (typeof children === "string") {
    return children;
  }
  return { children, label, value };
}

function parseTabList(rawItems: unknown, depth: number, parseChildren: ChildParser): readonly TabItemSpec[] | string {
  if (!Array.isArray(rawItems)) {
    return "tabs node requires an items array";
  }
  const items: TabItemSpec[] = [];
  for (const entry of rawItems) {
    const parsed = parseTabEntry(entry, depth, parseChildren);
    if (typeof parsed === "string") {
      return parsed;
    }
    items.push(parsed);
  }
  return items;
}

function parseTabsNode(raw: JsonRecord, depth: number, parseChildren: ChildParser): TabsNode | string {
  const items = parseTabList(raw["items"], depth, parseChildren);
  if (typeof items === "string") {
    return items;
  }
  const extras: { bind?: string; defaultValue?: string; variant?: TabsListVariant } = {};
  setOptional(extras, "bind", readOptionalString(raw, "bind"));
  setOptional(extras, "defaultValue", readOptionalString(raw, "defaultValue"));
  setOptional(extras, "variant", pickFrom(raw["variant"], TAB_VARIANTS));
  return { ...readBaseFields(raw), ...extras, items, type: "tabs" };
}

function parseEmptyExtras(
  raw: JsonRecord,
  depth: number,
  parseChildren: ChildParser,
):
  | { readonly children?: readonly MockupNode[]; readonly description?: string; readonly size?: EmptyStateSize }
  | string {
  const extras: { children?: readonly MockupNode[]; description?: string; size?: EmptyStateSize } = {};
  setOptional(extras, "description", readOptionalString(raw, "description"));
  setOptional(extras, "size", pickFrom(raw["size"], EMPTY_SIZES));
  if (Object.hasOwn(raw, "children")) {
    const children = parseChildren(raw["children"], depth);
    if (typeof children === "string") {
      return children;
    }
    extras.children = children;
  }
  return extras;
}

function parseEmptyStateNode(raw: JsonRecord, depth: number, parseChildren: ChildParser): EmptyStateNode | string {
  const title = readRequiredString(raw, "title");
  if (title === null) {
    return "empty-state node requires non-empty title";
  }
  const extras = parseEmptyExtras(raw, depth, parseChildren);
  if (typeof extras === "string") {
    return extras;
  }
  return { ...readBaseFields(raw), ...extras, title, type: "empty-state" };
}

function parseStringList(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string");
}

function parsePopoverExtras(
  raw: JsonRecord,
  depth: number,
  parseChildren: ChildParser,
): { readonly children?: readonly MockupNode[]; readonly description?: string } | string {
  const extras: { children?: readonly MockupNode[]; description?: string } = {};
  setOptional(extras, "description", readOptionalString(raw, "description"));
  if (Object.hasOwn(raw, "children")) {
    const children = parseChildren(raw["children"], depth);
    if (typeof children === "string") {
      return children;
    }
    extras.children = children;
  }
  return extras;
}

function parsePopoverNode(raw: JsonRecord, depth: number, parseChildren: ChildParser): PopoverNode | string {
  const triggerLabel = readRequiredString(raw, "triggerLabel");
  const title = readRequiredString(raw, "title");
  if (triggerLabel === null || title === null) {
    return "popover node requires non-empty triggerLabel and title";
  }
  const extras = parsePopoverExtras(raw, depth, parseChildren);
  if (typeof extras === "string") {
    return extras;
  }
  return { ...readBaseFields(raw), ...extras, title, triggerLabel, type: "popover" };
}

function parseTooltipNode(raw: JsonRecord): TooltipNode | string {
  const label = readRequiredString(raw, "label");
  const content = readRequiredString(raw, "content");
  if (label === null || content === null) {
    return "tooltip node requires non-empty label and content";
  }
  return { ...readBaseFields(raw), content, label, type: "tooltip" };
}

function parseDiffBadgeNode(raw: JsonRecord): DiffBadgeNode | string {
  const status = pickFrom(raw["status"], DIFF_STATUSES);
  if (status === null) {
    return "diff-badge node requires valid status (added|removed|modified|moved)";
  }
  const extras: { label?: string } = {};
  setOptional(extras, "label", readOptionalString(raw, "label"));
  return { ...readBaseFields(raw), ...extras, status, type: "diff-badge" };
}

function parseDeltaCountersNode(raw: JsonRecord): DeltaCountersNode {
  const extras: { added?: number; modified?: number; moved?: number; removed?: number } = {};
  setOptional(extras, "added", readFiniteNumber(raw, "added"));
  setOptional(extras, "removed", readFiniteNumber(raw, "removed"));
  setOptional(extras, "modified", readFiniteNumber(raw, "modified"));
  setOptional(extras, "moved", readFiniteNumber(raw, "moved"));
  return { ...readBaseFields(raw), ...extras, type: "delta-counters" };
}

function parseAccordionMode(raw: unknown): "single" | "multiple" {
  if (raw === "single") {
    return "single";
  }
  return "multiple";
}

function parseAccordionNode(raw: JsonRecord, depth: number, parseChildren: ChildParser): AccordionNode | string {
  const items = parseTabList(raw["items"], depth, parseChildren);
  if (typeof items === "string") {
    return items;
  }
  return {
    ...readBaseFields(raw),
    defaultOpen: parseStringList(raw["defaultOpen"]),
    items,
    mode: parseAccordionMode(raw["mode"]),
    type: "accordion",
  };
}

export { parseProjectionGraphNode, parseTableNode } from "./json-parser-graph.ts";
export {
  parseAccordionNode,
  parseAlertNode,
  parseCheckboxNode,
  parseDeltaCountersNode,
  parseDiffBadgeNode,
  parseDropdownNode,
  parseEmptyStateNode,
  parsePopoverNode,
  parseSegmentedNode,
  parseSliderNode,
  parseTabsNode,
  parseToggleGroupNode,
  parseTooltipNode,
};
