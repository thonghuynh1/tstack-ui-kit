import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
} from "../src/index.ts";
import type { BadgeVariant, ButtonSize, ButtonVariant } from "../src/index.ts";
import { expect, it } from "vitest";
import type { JSX } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";

const BUTTON_VARIANTS: readonly ButtonVariant[] = ["default", "secondary", "outline", "ghost", "destructive"];
const BUTTON_SIZES: readonly ButtonSize[] = ["default", "sm", "icon"];
const BADGE_VARIANTS: readonly BadgeVariant[] = [
  "default",
  "secondary",
  "outline",
  "destructive",
  "success",
  "warning",
  "info",
];
const FIRST_INDEX = 0;
const SECOND_INDEX = 1;
const EXPECTED_CARD_COUNT = 2;
const EXPECTED_CLICK_COUNT = 1;

function renderIntoDom(element: JSX.Element): {
  readonly container: HTMLDivElement;
  readonly unmount: () => void;
} {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() => {
    root.render(element);
  });
  return {
    container,
    unmount(): void {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function queryRequiredElement(container: HTMLElement, selector: string): HTMLElement {
  const element = container.querySelector(selector);
  if (!(element instanceof HTMLElement)) {
    throw new TypeError(`Expected element matching ${selector}`);
  }
  return element;
}

function datasetSizeAt(elements: NodeListOf<Element>, index: number): string {
  const item = elements.item(index);
  if (item instanceof HTMLElement) {
    return item.dataset["size"] ?? "";
  }
  return "";
}

function buttonTypeAt(elements: NodeListOf<Element>, index: number): string {
  const item = elements.item(index);
  if (item instanceof HTMLButtonElement) {
    return item.type;
  }
  return "";
}

function readInputValue(container: HTMLElement, selector: string): string {
  const element = container.querySelector(selector);
  if (element instanceof HTMLInputElement) {
    return element.value;
  }
  return "";
}

function readTextareaValue(container: HTMLElement, selector: string): string {
  const element = container.querySelector(selector);
  if (element instanceof HTMLTextAreaElement) {
    return element.value;
  }
  return "";
}

function VariantsShowcase(): JSX.Element {
  return (
    <div>
      {BUTTON_VARIANTS.flatMap((variant) =>
        BUTTON_SIZES.map((size) => (
          <Button key={`${variant}-${size}`} size={size} variant={variant}>
            {`${variant}-${size}`}
          </Button>
        )),
      )}
      {BADGE_VARIANTS.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
      <Card size="default">
        <CardHeader>
          <CardTitle>Default Card</CardTitle>
          <CardDescription>Default Description</CardDescription>
        </CardHeader>
        <CardContent>
          <Input aria-label="Title" placeholder="Enter title" />
          <Textarea aria-label="Notes" placeholder="Enter notes" />
        </CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Compact Card</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}

function readVariantsSummary(container: HTMLElement): {
  readonly badgeCount: number;
  readonly buttonCount: number;
  readonly cardCount: number;
  readonly cardSizes: readonly [string, string];
  readonly defaultButtonType: string;
  readonly descriptionText: string;
  readonly footerText: string;
  readonly headerText: string;
  readonly inputInContent: boolean;
  readonly inputType: string;
  readonly textareaTag: string;
  readonly titleText: string;
} {
  const buttons = container.querySelectorAll('[data-slot="button"]');
  const badges = container.querySelectorAll('[data-slot="badge"]');
  const cards = container.querySelectorAll('[data-slot="card"]');
  const input = queryRequiredElement(container, 'input[data-slot="input"]');
  const textarea = queryRequiredElement(container, 'textarea[data-slot="textarea"]');
  return {
    badgeCount: badges.length,
    buttonCount: buttons.length,
    cardCount: cards.length,
    cardSizes: [datasetSizeAt(cards, FIRST_INDEX), datasetSizeAt(cards, SECOND_INDEX)],
    defaultButtonType: buttonTypeAt(buttons, FIRST_INDEX),
    descriptionText: queryRequiredElement(container, '[data-slot="card-description"]').textContent,
    footerText: queryRequiredElement(container, '[data-slot="card-footer"]').textContent,
    headerText: queryRequiredElement(container, '[data-slot="card-header"]').textContent,
    inputInContent: queryRequiredElement(container, '[data-slot="card-content"]').contains(input),
    inputType: input.getAttribute("type") ?? "",
    textareaTag: textarea.tagName,
    titleText: queryRequiredElement(container, '[data-slot="card-title"]').textContent,
  };
}

function hasOverridePair(element: HTMLElement, removedClasses: readonly string[]): boolean {
  const tokens = new Set(element.classList);
  const hasAdded = tokens.has("bg-red-600") && tokens.has("px-6");
  const hasNoConflict = removedClasses.every((token) => !tokens.has(token));
  return hasAdded && hasNoConflict;
}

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
      readInputValue(rendered.container, 'input[data-slot="input"]'),
      readTextareaValue(rendered.container, 'textarea[data-slot="textarea"]'),
    ]).toStrictEqual([EXPECTED_CLICK_COUNT, "submit", "hello", "world"]);
  } finally {
    rendered.unmount();
  }
});
