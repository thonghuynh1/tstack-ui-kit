import {
  BADGE_VARIANTS,
  parseInlineBadge,
  parseOptions,
  parseRowCount,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import type {
  BadgeNode,
  ButtonNode,
  InputNode,
  MockupAction,
  MultiSelectNode,
  SearchInputNode,
  SelectNode,
  StatNode,
  TextNode,
  TextareaNode,
} from "./json-types.ts";
import type { BadgeVariant, ButtonSize, ButtonVariant } from "../../index.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

const BUTTON_VARIANTS: readonly ButtonVariant[] = ["default", "secondary", "outline", "ghost", "destructive"];
const BUTTON_SIZES: readonly ButtonSize[] = ["sm", "default", "icon"];
const TONES = ["default", "muted", "heading", "mono"] as const;

function parseStatNode(raw: JsonRecord): StatNode | string {
  const label = readRequiredString(raw, "label");
  const value = readRequiredString(raw, "value");
  if (label === null || value === null) {
    return "stat node requires non-empty label and value";
  }
  const extras: { badge?: { readonly label: string; readonly variant?: BadgeVariant }; hint?: string } = {};
  setOptional(extras, "badge", parseInlineBadge(raw["badge"]));
  setOptional(extras, "hint", readOptionalString(raw, "hint"));
  return { ...readBaseFields(raw), ...extras, label, type: "stat", value };
}

function parseTextNode(raw: JsonRecord): TextNode | string {
  const content = readOptionalString(raw, "content");
  if (content === null) {
    return "text node requires string content";
  }
  const extras: { tone?: "default" | "muted" | "heading" | "mono" } = {};
  setOptional(extras, "tone", pickFrom(raw["tone"], TONES));
  return { ...readBaseFields(raw), ...extras, content, type: "text" };
}

function parseBadgeNode(raw: JsonRecord): BadgeNode | string {
  const label = readRequiredString(raw, "label");
  if (label === null) {
    return "badge node requires non-empty label";
  }
  const extras: { variant?: BadgeVariant } = {};
  setOptional(extras, "variant", pickFrom(raw["variant"], BADGE_VARIANTS));
  return { ...readBaseFields(raw), ...extras, label, type: "badge" };
}

function parseButtonNode(raw: JsonRecord, action: MockupAction | null): ButtonNode | string {
  const label = readRequiredString(raw, "label");
  if (label === null) {
    return "button node requires non-empty label";
  }
  const extras: { action?: MockupAction; size?: ButtonSize; variant?: ButtonVariant } = {};
  setOptional(extras, "action", action);
  setOptional(extras, "size", pickFrom(raw["size"], BUTTON_SIZES));
  setOptional(extras, "variant", pickFrom(raw["variant"], BUTTON_VARIANTS));
  return { ...readBaseFields(raw), ...extras, label, type: "button" };
}

function readLabeledPlaceholder(raw: JsonRecord): { readonly label?: string; readonly placeholder?: string } {
  const extras: { label?: string; placeholder?: string } = {};
  setOptional(extras, "label", readOptionalString(raw, "label"));
  setOptional(extras, "placeholder", readOptionalString(raw, "placeholder"));
  return extras;
}

function parseInputNode(raw: JsonRecord): InputNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "input node requires non-empty bind key";
  }
  return { ...readBaseFields(raw), ...readLabeledPlaceholder(raw), bind, type: "input" };
}

function parseSearchInputNode(raw: JsonRecord): SearchInputNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "search-input node requires non-empty bind key";
  }
  return { ...readBaseFields(raw), ...readLabeledPlaceholder(raw), bind, type: "search-input" };
}

function parseTextareaNode(raw: JsonRecord): TextareaNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "textarea node requires non-empty bind key";
  }
  const extras: { rows?: number } = {};
  setOptional(extras, "rows", parseRowCount(raw["rows"]));
  return { ...readBaseFields(raw), ...readLabeledPlaceholder(raw), ...extras, bind, type: "textarea" };
}

function parseSelectNode(raw: JsonRecord): SelectNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "select node requires non-empty bind key";
  }
  return {
    ...readBaseFields(raw),
    ...readLabeledPlaceholder(raw),
    bind,
    options: parseOptions(raw["options"]),
    type: "select",
  };
}

function parseMultiSelectNode(raw: JsonRecord): MultiSelectNode | string {
  const bind = readRequiredString(raw, "bind");
  if (bind === null) {
    return "multi-select node requires non-empty bind key";
  }
  return {
    ...readBaseFields(raw),
    ...readLabeledPlaceholder(raw),
    bind,
    options: parseOptions(raw["options"]),
    type: "multi-select",
  };
}

export {
  parseBadgeNode,
  parseButtonNode,
  parseInputNode,
  parseMultiSelectNode,
  parseSearchInputNode,
  parseSelectNode,
  parseStatNode,
  parseTextNode,
  parseTextareaNode,
};
