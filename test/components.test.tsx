import {
  BADGE_VARIANTS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  FIRST_INDEX,
  VariantsShowcase,
  hasOverridePair,
  queryRequiredElement,
  readFieldValue,
  readVariantsSummary,
  renderIntoDom,
} from "./components-harness.tsx";
import { Badge, Button, Card, CardContent, Input, Textarea } from "../src/index.ts";
import { driveDialogEscape, driveMultiSelectCase, driveSelectCase } from "./interactive-harness.tsx";
import { expect, it } from "vitest";
import { act } from "react";

const EXPECTED_CARD_COUNT = 2;
const EXPECTED_CHIP_COUNT = 2;
const EXPECTED_CLICK_COUNT = 1;
const LAST_INDEX = -1;

it("core primitives render variants and slots", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const rendered = renderIntoDom(<VariantsShowcase />);
  try {
    const summary = readVariantsSummary(rendered.container);

    expect(summary).toStrictEqual({
      badgeCount: BADGE_VARIANTS.length,
      buttonCount: BUTTON_VARIANTS.length * BUTTON_SIZES.length,
      cardCount: EXPECTED_CARD_COUNT,
      cardSizes: ["default", "sm"],
      defaultButtonType: "button",
      descriptionText: "Default Description",
      footerText: "Footer",
      headerText: "Default CardDefault Description",
      inputInContent: true,
      inputType: "text",
      textareaTag: "TEXTAREA",
      titleText: "Default Card",
    });
  } finally {
    rendered.unmount();
  }
});

it("caller className overrides default Tailwind utilities via tailwind-merge", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const rendered = renderIntoDom(
    <div>
      <Button className="bg-red-600 px-6">Action</Button>
      <Badge className="bg-red-600 px-6">Status</Badge>
      <Card className="bg-red-600 px-6">
        <CardContent className="px-6">Body</CardContent>
      </Card>
      <Input className="bg-red-600 px-6" />
      <Textarea className="bg-red-600 px-6" />
    </div>,
  );

  try {
    expect([
      hasOverridePair(queryRequiredElement(rendered.container, '[data-slot="button"]'), ["bg-primary", "px-3.5"]),
      hasOverridePair(queryRequiredElement(rendered.container, '[data-slot="badge"]'), ["bg-primary", "px-2"]),
      hasOverridePair(queryRequiredElement(rendered.container, '[data-slot="card"]'), ["bg-card"]),
      hasOverridePair(queryRequiredElement(rendered.container, '[data-slot="input"]'), ["bg-background", "px-3"]),
      hasOverridePair(queryRequiredElement(rendered.container, '[data-slot="textarea"]'), ["bg-background", "px-3"]),
    ]).toStrictEqual([true, true, true, true, true]);
  } finally {
    rendered.unmount();
  }
});

it("forwards interactive handlers for Button, Input, and Textarea", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  let clicks = 0;
  function handleClick(): void {
    clicks += EXPECTED_CLICK_COUNT;
  }

  const rendered = renderIntoDom(
    <div>
      <Button onClick={handleClick} type="submit">
        Save
      </Button>
      <Input defaultValue="hello" />
      <Textarea defaultValue="world" />
    </div>,
  );

  try {
    const button = queryRequiredElement(rendered.container, '[data-slot="button"]');
    act(() => {
      button.click();
    });

    expect([
      clicks,
      button.getAttribute("type"),
      readFieldValue(rendered.container, 'input[data-slot="input"]'),
      readFieldValue(rendered.container, 'textarea[data-slot="textarea"]'),
    ]).toStrictEqual([EXPECTED_CLICK_COUNT, "submit", "hello", "world"]);
  } finally {
    rendered.unmount();
  }
});

it("select opens, selects via click and keyboard, and forwards aria-label", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  const { changes, result } = await driveSelectCase();

  expect(result).toStrictEqual({ ariaLabel: "Fruit", overrideApplied: true });
  expect(changes).toStrictEqual(["a", "b"]);
});

it("multiSelect selects two items, renders chips, and removes last chip to empty array", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const { changes, initial, remaining } = driveMultiSelectCase();

  expect(initial).toStrictEqual({
    emptyText: "Nothing matches",
    inputLabel: "Tags",
    overrideApplied: true,
    selectedChipCount: EXPECTED_CHIP_COUNT,
  });
  expect(remaining).toBe(FIRST_INDEX);
  expect(changes.at(LAST_INDEX)).toStrictEqual([]);
});

it("dialog opens, renders title/footer, and dismisses on Escape", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const outcome = driveDialogEscape();

  expect(outcome.closedDialog).toBeNull();
  expect(outcome.summary).toStrictEqual({
    bodyPresent: true,
    descriptionPresent: true,
    footerPresent: true,
    overrideApplied: true,
    titlePresent: true,
  });
  expect(outcome.events).toStrictEqual([false]);
  expect(outcome.afterEscape).toBeNull();
});
