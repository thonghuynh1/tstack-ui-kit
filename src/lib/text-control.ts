type NativeTextValue = string | number | readonly string[] | undefined;

function toTextValue(raw: NativeTextValue): string | null {
  if (typeof raw === "string") {
    return raw;
  }
  if (typeof raw === "number") {
    return String(raw);
  }
  if (Array.isArray(raw)) {
    return raw.join(",");
  }
  return null;
}

function textValueOptions(
  value: NativeTextValue,
  defaultValue: NativeTextValue,
): { readonly defaultValue?: string; readonly value?: string } {
  const normalizedValue = toTextValue(value);
  const normalizedDefault = toTextValue(defaultValue);
  const options: { defaultValue?: string; value?: string } = {};
  if (normalizedDefault !== null) {
    options.defaultValue = normalizedDefault;
  }
  if (normalizedValue !== null) {
    options.value = normalizedValue;
  }
  return options;
}

export { textValueOptions };
