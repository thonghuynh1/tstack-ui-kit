import type { MockupAction, MockupCondition, MockupState, StateValue } from "./json-types.ts";

const TEMPLATE_PATTERN = /\{\{(?<key>[a-zA-Z0-9_.-]+)\}\}/gu;

function isStringList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function formatStateValue(value: StateValue | null): string {
  if (value === null) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "boolean" || typeof value === "number") {
    return String(value);
  }
  return value.join(", ");
}

function readStateEntry(state: MockupState, key: string): StateValue | null {
  if (Object.hasOwn(state, key)) {
    return state[key] ?? null;
  }
  return null;
}

function interpolateText(template: string, state: MockupState): string {
  return template.replaceAll(TEMPLATE_PATTERN, (_full, key: string) => formatStateValue(readStateEntry(state, key)));
}

function valuesEqual(left: StateValue | null, right: StateValue): boolean {
  if (left === right) {
    return true;
  }
  if (isStringList(left) && isStringList(right)) {
    return left.length === right.length && left.every((item, index) => item === right[index]);
  }
  return false;
}

function matchesCondition(condition: MockupCondition | null, state: MockupState): boolean {
  if (condition === null) {
    return true;
  }
  return valuesEqual(readStateEntry(state, condition.key), condition.equals);
}

function readStringState(state: MockupState, key: string): string {
  const value = readStateEntry(state, key);
  if (typeof value === "string") {
    return value;
  }
  return "";
}

function readBooleanState(state: MockupState, key: string): boolean {
  return readStateEntry(state, key) === true;
}

function readNumberState(state: MockupState, key: string, fallback: number): number {
  const value = readStateEntry(state, key);
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

function readStringListState(state: MockupState, key: string): readonly string[] {
  const value = readStateEntry(state, key);
  if (isStringList(value)) {
    return value;
  }
  return [];
}

function applyBatchSteps(
  state: MockupState,
  steps: readonly MockupAction[],
  applyStep: (cur: MockupState, step: MockupAction) => MockupState,
): MockupState {
  let current = state;
  for (const step of steps) {
    current = applyStep(current, step);
  }
  return current;
}

function applyAction(state: MockupState, action: MockupAction, initialState: MockupState): MockupState {
  switch (action.kind) {
    case "set": {
      return { ...state, [action.key]: action.value };
    }
    case "toggle": {
      return { ...state, [action.key]: !readBooleanState(state, action.key) };
    }
    case "reset": {
      return initialState;
    }
    case "batch": {
      return applyBatchSteps(state, action.steps, (cur, step) => applyAction(cur, step, initialState));
    }
    default: {
      return state;
    }
  }
}

export {
  applyAction,
  interpolateText,
  matchesCondition,
  readBooleanState,
  readNumberState,
  readStringListState,
  readStringState,
};
