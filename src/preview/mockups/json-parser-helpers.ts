import type { BadgeVariant, SelectItemOption } from "../../index.ts";
import { COLS_FOUR, COLS_ONE, COLS_THREE, COLS_TWO } from "./json-types.ts";
import type { GridCols, MockupAction, MockupCondition, StateValue } from "./json-types.ts";

type JsonRecord = Readonly<Record<string, unknown>>;

const ZERO = 0;
const DEPTH_STEP = 1;
const MAX_DEPTH = 12;
const MIN_ROWS = 1;
const MAX_ROWS = 12;

const BADGE_VARIANTS: readonly BadgeVariant[] = [
  "default",
  "secondary",
  "outline",
  "destructive",
  "success",
  "warning",
  "info",
  "moved",
];

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalString(record: JsonRecord, key: string): string | null {
  const value = record[key];
  if (typeof value === "string") {
    return value;
  }
  return null;
}

function readRequiredString(record: JsonRecord, key: string): string | null {
  const value = record[key];
  if (typeof value === "string" && value.trim().length > ZERO) {
    return value;
  }
  return null;
}

function pickFrom<Item extends string>(value: unknown, allowed: readonly Item[]): Item | null {
  if (typeof value !== "string") {
    return null;
  }
  const found = allowed.find((item) => item === value);
  if (typeof found === "string") {
    return found;
  }
  return null;
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseStateValue(value: unknown): StateValue | null {
  if (typeof value === "string" || typeof value === "boolean" || isFiniteNumber(value)) {
    return value;
  }
  if (isStringArray(value)) {
    return value;
  }
  return null;
}

function parseCondition(raw: unknown): MockupCondition | null {
  if (!isRecord(raw)) {
    return null;
  }
  const key = readRequiredString(raw, "key");
  const equals = parseStateValue(raw["equals"]);
  if (key === null || equals === null) {
    return null;
  }
  return { equals, key };
}

function setOptional<Target extends object, Key extends keyof Target>(
  target: Target,
  key: Key,
  value: Target[Key] | null,
): void {
  if (value !== null) {
    target[key] = value;
  }
}

function readBaseFields(raw: JsonRecord): {
  readonly className?: string;
  readonly nodeKey?: string;
  readonly when?: MockupCondition;
} {
  const base: { className?: string; nodeKey?: string; when?: MockupCondition } = {};
  setOptional(base, "className", readOptionalString(raw, "className"));
  setOptional(base, "nodeKey", readOptionalString(raw, "nodeKey") ?? readOptionalString(raw, "id"));
  setOptional(base, "when", parseCondition(raw["when"]));
  return base;
}

function parseInlineBadge(raw: unknown): { readonly label: string; readonly variant?: BadgeVariant } | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readRequiredString(raw, "label");
  if (label === null) {
    return null;
  }
  const badge: { label: string; variant?: BadgeVariant } = { label };
  setOptional(badge, "variant", pickFrom(raw["variant"], BADGE_VARIANTS));
  return badge;
}

function parseOptionEntry(entry: unknown): SelectItemOption | null {
  if (!isRecord(entry)) {
    return null;
  }
  const label = readRequiredString(entry, "label");
  const value = readRequiredString(entry, "value");
  if (label !== null && value !== null) {
    return { label, value };
  }
  return null;
}

function parseOptions(raw: unknown): readonly SelectItemOption[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: SelectItemOption[] = [];
  for (const entry of raw) {
    const parsed = parseOptionEntry(entry);
    if (parsed !== null) {
      items.push(parsed);
    }
  }
  return items;
}

function parseCols(rawCols: unknown): GridCols | null {
  if (rawCols === COLS_ONE || rawCols === COLS_TWO || rawCols === COLS_THREE || rawCols === COLS_FOUR) {
    return rawCols;
  }
  return null;
}

function parseRowCount(rawRows: unknown): number | null {
  if (typeof rawRows === "number" && Number.isInteger(rawRows) && rawRows >= MIN_ROWS && rawRows <= MAX_ROWS) {
    return rawRows;
  }
  return null;
}

type ActionParserFn = (
  raw: JsonRecord,
  depth: number,
  recurse: (item: unknown, nextDepth: number) => MockupAction | null,
) => MockupAction | null;

function parseSetAction(raw: JsonRecord): MockupAction | null {
  const key = readRequiredString(raw, "key");
  const value = parseStateValue(raw["value"]);
  if (key === null || value === null) {
    return null;
  }
  return { key, kind: "set", value };
}

function parseToggleAction(raw: JsonRecord): MockupAction | null {
  const key = readRequiredString(raw, "key");
  if (key === null) {
    return null;
  }
  return { key, kind: "toggle" };
}

function parseBatchAction(
  raw: JsonRecord,
  depth: number,
  recurse: (item: unknown, nextDepth: number) => MockupAction | null,
): MockupAction | null {
  const rawSteps = raw["steps"];
  if (!Array.isArray(rawSteps)) {
    return null;
  }
  const steps: MockupAction[] = [];
  for (const step of rawSteps) {
    const parsed = recurse(step, depth + DEPTH_STEP);
    if (parsed !== null) {
      steps.push(parsed);
    }
  }
  return { kind: "batch", steps };
}

const ACTION_HANDLERS: Readonly<Record<string, ActionParserFn>> = {
  batch: parseBatchAction,
  reset: () => ({ kind: "reset" }),
  set: (raw) => parseSetAction(raw),
  toggle: (raw) => parseToggleAction(raw),
};

function dispatchAction(
  raw: JsonRecord,
  depth: number,
  recurse: (item: unknown, nextDepth: number) => MockupAction | null,
): MockupAction | null {
  const kind = readOptionalString(raw, "kind");
  if (kind === null) {
    return null;
  }
  const handler = ACTION_HANDLERS[kind];
  if (handler) {
    return handler(raw, depth, recurse);
  }
  return null;
}

function parseAction(raw: unknown, depth = ZERO): MockupAction | null {
  if (depth > MAX_DEPTH || !isRecord(raw)) {
    return null;
  }
  return dispatchAction(raw, depth, parseAction);
}

export {
  BADGE_VARIANTS,
  DEPTH_STEP,
  MAX_DEPTH,
  ZERO,
  isRecord,
  parseAction,
  parseCols,
  parseInlineBadge,
  parseOptions,
  parseRowCount,
  parseStateValue,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
};
export type { JsonRecord };
