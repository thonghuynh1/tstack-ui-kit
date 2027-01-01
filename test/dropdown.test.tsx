import {
  Dropdown,
  DropdownContent,
  DropdownEmpty,
  DropdownItem,
  DropdownLabel,
  DropdownSearch,
  DropdownTrigger,
} from "../src/index.ts";
import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { JSX } from "react";
import { useState } from "react";

const ITEMS = ["Alpha", "Beta", "Gamma"] as const;
const EMPTY_COUNT = 0;

function EmptySlot({ count }: { readonly count: number }): JSX.Element | null {
  if (count > EMPTY_COUNT) {
    return null;
  }
  return <DropdownEmpty>Empty</DropdownEmpty>;
}

function DropdownHarness(): JSX.Element {
  const [selected, setSelected] = useState<string>("Alpha");
  const [query, setQuery] = useState("");
  const filtered = ITEMS.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

  return (
    <Dropdown>
      <DropdownTrigger>{selected}</DropdownTrigger>
      <DropdownContent>
        <DropdownSearch aria-label="Search options" onValueChange={setQuery} value={query} />
        <DropdownLabel>Options</DropdownLabel>
        {filtered.map((item) => (
          <DropdownItem
            key={item}
            onSelect={() => {
              setSelected(item);
            }}
            selected={selected === item}
          >
            {item}
          </DropdownItem>
        ))}
        <EmptySlot count={filtered.length} />
      </DropdownContent>
    </Dropdown>
  );
}

function runDropdownScenario(): readonly [boolean, string, boolean] {
  const rendered = renderIntoDom(<DropdownHarness />);
  try {
    const trigger = queryRequiredElement(rendered.container, '[data-slot="dropdown-trigger"]');
    clickElement(trigger);
    const hasSearch = document.body.querySelector('input[aria-label="Search options"]') !== null;
    clickElement(findByText(document.body, '[data-slot="dropdown-item"]', "Gamma"));
    const closedAfter = document.body.querySelector('[data-slot="dropdown-content"]') === null;
    return [hasSearch, trigger.textContent.trim(), closedAfter];
  } finally {
    rendered.unmount();
  }
}

it("opens Dropdown with DropdownSearch, selects DropdownItem, and closes automatically", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(runDropdownScenario()).toStrictEqual([true, "Gamma", true]);
});
