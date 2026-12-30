type DefinedProps<TObject extends object> = {
  [TKey in keyof TObject]?: Exclude<TObject[TKey], undefined>;
};

type NativeTextValue = string | number | readonly string[] | undefined;

function definedProps<TObject extends object>(props: TObject, absent?: never): DefinedProps<TObject> {
  const result: DefinedProps<TObject> = {};
  for (const [key, value] of Object.entries(props)) {
    if (value !== absent) {
      Reflect.set(result, key, value);
    }
  }
  return result;
}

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

export { definedProps, textValueOptions };
