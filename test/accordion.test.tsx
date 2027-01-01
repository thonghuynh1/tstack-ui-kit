import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../src/index.ts";
import { clickElement, findByText, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { JSX } from "react";

function AccordionHarness(): JSX.Element {
  return (
    <Accordion defaultValue={["first"]} type="single">
      <AccordionItem value="first">
        <AccordionTrigger>First Section</AccordionTrigger>
        <AccordionContent>First Body</AccordionContent>
      </AccordionItem>
      <AccordionItem value="second">
        <AccordionTrigger>Second Section</AccordionTrigger>
        <AccordionContent>Second Body</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function runAccordionScenario(): readonly [boolean, boolean, boolean, boolean] {
  const rendered = renderIntoDom(<AccordionHarness />);
  try {
    const firstOpen = rendered.container.textContent.includes("First Body");
    const secondClosed = !rendered.container.textContent.includes("Second Body");
    clickElement(findByText(rendered.container, '[data-slot="accordion-trigger"]', "Second Section"));
    const firstClosedAfter = !rendered.container.textContent.includes("First Body");
    const secondOpenAfter = rendered.container.textContent.includes("Second Body");
    return [firstOpen, secondClosed, firstClosedAfter, secondOpenAfter];
  } finally {
    rendered.unmount();
  }
}

it("expands and collapses AccordionItem sections in single mode", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(runAccordionScenario()).toStrictEqual([true, true, true, true]);
});
