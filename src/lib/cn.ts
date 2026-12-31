import { twMerge } from "tailwind-merge";

type ClassDictionary = Readonly<Record<string, unknown>>;
type ClassValue = ClassArray | ClassDictionary | string | number | bigint | boolean | null | undefined;
type ClassArray = readonly ClassValue[];

function isClassArray(input: ClassValue): input is ClassArray {
  return Array.isArray(input);
}

function isClassDictionary(input: ClassValue): input is ClassDictionary {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function isPrimitiveClass(input: ClassValue): input is string | number | bigint {
  return typeof input === "string" || typeof input === "number" || typeof input === "bigint";
}

function appendClassObject(input: ClassDictionary, tokens: string[]): void {
  for (const [key, value] of Object.entries(input)) {
    const enabled = Boolean(value);
    if (enabled) {
      tokens.push(key);
    }
  }
}

function appendPrimitive(input: string | number | bigint, tokens: string[]): void {
  const text = String(input);
  if (text !== "") {
    tokens.push(text);
  }
}

function appendClassValue(input: ClassValue, tokens: string[]): void {
  if (isPrimitiveClass(input)) {
    appendPrimitive(input, tokens);
    return;
  }
  if (isClassArray(input)) {
    for (const item of input) {
      appendClassValue(item, tokens);
    }
    return;
  }
  if (isClassDictionary(input)) {
    appendClassObject(input, tokens);
  }
}

function cn(...inputs: readonly ClassValue[]): string {
  const tokens: string[] = [];
  for (const input of inputs) {
    appendClassValue(input, tokens);
  }
  return twMerge(tokens.join(" "));
}

export { cn };
export type { ClassValue };
