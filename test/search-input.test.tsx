import { act, useState } from "react";
import { expect, it } from "vitest";
import { queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import type { JSX } from "react";
import { SearchInput } from "../src/index.ts";

function readInputValue(element: Element): string {
  if (element instanceof HTMLInputElement) {
    return element.value;
  }
  return "";
}

function SearchHarness(): JSX.Element {
  const [query, setQuery] = useState("initial");
  return <SearchInput aria-label="Filter mockups" onValueChange={setQuery} value={query} />;
}

function runSearchInputScenario(): readonly [string, string] {
  const rendered = renderIntoDom(<SearchHarness />);
  try {
    const input = queryRequiredElement(rendered.container, 'input[data-slot="search-input"]');
    const before = readInputValue(input);
    const clearBtn = queryRequiredElement(rendered.container, '[data-slot="search-input-clear"]');
    act(() => {
      clearBtn.click();
    });
    return [before, readInputValue(input)];
  } finally {
    rendered.unmount();
  }
}

it("renders SearchInput with clear button that resets value", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(runSearchInputScenario()).toStrictEqual(["initial", ""]);
});
