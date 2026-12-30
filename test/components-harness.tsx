import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  MultiSelect,
  Select,
  Textarea,
} from "../src/index.ts";
import type { BadgeVariant, ButtonSize, ButtonVariant, SelectItemOption } from "../src/index.ts";
import { act, useState } from "react";
import type { JSX } from "react";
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
const SELECT_OPTIONS: readonly SelectItemOption[] = [
  { label: "Alpha", value: "a" },
  { disabled: true, label: "Blocked", value: "blocked" },
  { label: "Beta", value: "b" },
];

function emptyAnimations(): readonly Animation[] {
  return [];
}

function noopScroll(): void {
  Reflect.set(globalThis, "__tstackScrollCalled", true);
}

function ensureJsdomUiApis(): void {
  if (typeof Reflect.get(Element.prototype, "getAnimations") !== "function") {
    Reflect.set(Element.prototype, "getAnimations", emptyAnimations);
  }
  if (typeof Reflect.get(Element.prototype, "scrollIntoView") !== "function") {
    Reflect.set(Element.prototype, "scrollIntoView", noopScroll);
  }
}

function renderIntoDom(element: JSX.Element): {
  readonly container: HTMLDivElement;
  readonly unmount: () => void;
} {
  ensureJsdomUiApis();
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

function queryRequiredInput(container: HTMLElement, selector: string): HTMLInputElement {
  const element = container.querySelector(selector);
  if (!(element instanceof HTMLInputElement)) {
    throw new TypeError(`Expected input matching ${selector}`);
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

function readFieldValue(container: HTMLElement, selector: string): string {
  const element = container.querySelector(selector);
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return element.value;
  }
  return "";
}

function hasOverridePair(element: HTMLElement, removedClasses: readonly string[]): boolean {
  const tokens = new Set(element.classList);
  return tokens.has("bg-red-600") && tokens.has("px-6") && removedClasses.every((token) => !tokens.has(token));
}

function dispatchKey(target: EventTarget, key: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key }));
  });
}

function clickElement(element: HTMLElement): void {
  act(() => {
    element.click();
  });
}

function findByText(root: ParentNode, selector: string, text: string): HTMLElement {
  for (const node of root.querySelectorAll(selector)) {
    if (node instanceof HTMLElement && node.textContent.includes(text)) {
      return node;
    }
  }
  throw new TypeError(`Expected ${selector} containing "${text}"`);
}

function setInputText(input: HTMLInputElement, nextText: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value") ?? null;
  if (descriptor !== null && typeof descriptor.set === "function") {
    descriptor.set.call(input, nextText);
  }
  act(() => {
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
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

function ControlledSelect({ onChange }: { readonly onChange: (nextValue: string) => void }): JSX.Element {
  const [value, setValue] = useState("");
  return (
    <Select
      aria-label="Fruit"
      className="bg-red-600 px-6"
      items={SELECT_OPTIONS}
      onValueChange={(nextValue) => {
        setValue(nextValue);
        onChange(nextValue);
      }}
      placeholder="Pick one"
      value={value}
    />
  );
}

function ControlledMultiSelect({ onChange }: { readonly onChange: (nextValue: string[]) => void }): JSX.Element {
  const [value, setValue] = useState<string[]>([]);
  return (
    <MultiSelect
      aria-label="Tags"
      className="bg-red-600 px-6"
      emptyText="Nothing matches"
      items={SELECT_OPTIONS}
      onValueChange={(nextValue) => {
        setValue(nextValue);
        onChange(nextValue);
      }}
      placeholder="Add tags"
      value={value}
    />
  );
}

function ControlledDialog({ onCloseRequest }: { readonly onCloseRequest: (open: boolean) => void }): JSX.Element {
  const [open, setOpen] = useState(true);
  return (
    <Dialog
      className="bg-red-600 p-8"
      description="Review details"
      footer={<button type="button">Confirm</button>}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        onCloseRequest(nextOpen);
      }}
      open={open}
      title="Edit item"
    >
      <p>Body content</p>
    </Dialog>
  );
}

export {
  BADGE_VARIANTS,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  ControlledDialog,
  ControlledMultiSelect,
  ControlledSelect,
  FIRST_INDEX,
  VariantsShowcase,
  clickElement,
  dispatchKey,
  findByText,
  hasOverridePair,
  queryRequiredElement,
  queryRequiredInput,
  readFieldValue,
  readVariantsSummary,
  renderIntoDom,
  setInputText,
};
