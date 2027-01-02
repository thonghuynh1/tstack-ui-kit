import {
  Button,
  ExpandableCard,
  ExpandableCardActions,
  ExpandableCardContent,
  ExpandableCardHeader,
  ExpandableCardTrigger,
} from "../src/index.ts";
import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { ExpandableCardTone } from "../src/index.ts";
import type { JSX } from "react";
import { useState } from "react";

const ZERO = 0;
const STEP = 1;

function cardTone(fixed: boolean): ExpandableCardTone {
  if (fixed) {
    return "success";
  }
  return "destructive";
}

function ControlledHarness(): JSX.Element {
  const [open, setOpen] = useState(true);
  const [fixed, setFixed] = useState(false);

  function handleMarkFixed(): void {
    setFixed(true);
    setOpen(false);
  }

  return (
    <ExpandableCard muted={fixed} onOpenChange={setOpen} open={open} tone={cardTone(fixed)}>
      <ExpandableCardHeader>
        <ExpandableCardTrigger>wait_events timeout</ExpandableCardTrigger>
        <ExpandableCardActions>
          <Button onClick={handleMarkFixed} size="sm" type="button">
            Mark Fixed
          </Button>
        </ExpandableCardActions>
      </ExpandableCardHeader>
      <ExpandableCardContent>Detailed stack trace</ExpandableCardContent>
    </ExpandableCard>
  );
}

function UncontrolledHarness(): JSX.Element {
  const [actionCount, setActionCount] = useState(ZERO);

  function handleCopy(): void {
    setActionCount((count) => count + STEP);
  }

  return (
    <ExpandableCard defaultOpen={false}>
      <ExpandableCardHeader>
        <ExpandableCardTrigger>Pattern Row</ExpandableCardTrigger>
        <ExpandableCardActions>
          <Button onClick={handleCopy} size="sm" type="button">
            Copy ({actionCount})
          </Button>
        </ExpandableCardActions>
      </ExpandableCardHeader>
      <ExpandableCardContent>Hidden Details</ExpandableCardContent>
    </ExpandableCard>
  );
}

function runControlledScenario(): readonly [
  boolean,
  string | undefined,
  boolean,
  string | undefined,
  string | undefined,
] {
  const rendered = renderIntoDom(<ControlledHarness />);
  try {
    const card = queryRequiredElement(rendered.container, '[data-slot="expandable-card"]');
    const beforeOpen = rendered.container.textContent.includes("Detailed stack trace");
    const beforeTone = card.dataset["tone"];
    clickElement(findByText(rendered.container, '[data-slot="button"]', "Mark Fixed"));
    const afterOpen = rendered.container.textContent.includes("Detailed stack trace");
    return [beforeOpen, beforeTone, afterOpen, card.dataset["tone"], card.dataset["muted"]];
  } finally {
    rendered.unmount();
  }
}

function runUncontrolledScenario(): readonly [boolean, boolean, boolean, boolean] {
  const rendered = renderIntoDom(<UncontrolledHarness />);
  try {
    const initiallyClosed = !rendered.container.textContent.includes("Hidden Details");
    clickElement(findByText(rendered.container, '[data-slot="button"]', "Copy (0)"));
    const stillClosed = !rendered.container.textContent.includes("Hidden Details");
    const actionRan = rendered.container.textContent.includes("Copy (1)");
    clickElement(findByText(rendered.container, '[data-slot="expandable-card-trigger"]', "Pattern Row"));
    const opened = rendered.container.textContent.includes("Hidden Details");
    return [initiallyClosed, stillClosed, actionRan, opened];
  } finally {
    rendered.unmount();
  }
}

it(
  "collapses controlled ExpandableCard when marked fixed and updates tone and muted attributes",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runControlledScenario()).toStrictEqual([true, "destructive", false, "success", "true"]);
  },
);

it("keeps ExpandableCardActions clicks independent from ExpandableCardTrigger toggling", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(runUncontrolledScenario()).toStrictEqual([true, true, true, true]);
});
