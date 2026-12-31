type DefinedProps<TObject extends object> = {
  [TKey in keyof TObject]?: Exclude<TObject[TKey], undefined>;
};

function definedProps<TObject extends object>(props: TObject, absent?: never): DefinedProps<TObject> {
  const result: DefinedProps<TObject> = {};
  for (const [key, value] of Object.entries(props)) {
    if (value !== absent) {
      Reflect.set(result, key, value);
    }
  }
  return result;
}

export { definedProps };
