import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Select } from "../index.ts";
import type { ButtonSize, ButtonVariant, SelectItemOption } from "../index.ts";
import type { JSX } from "react";
import { Plus } from "../components/icons.tsx";
import { useState } from "react";

const INITIAL_CLICKS = 0;
const CLICK_STEP = 1;

const VARIANT_ITEMS: readonly SelectItemOption[] = [
  { label: "default", value: "default" },
  { label: "secondary", value: "secondary" },
  { label: "outline", value: "outline" },
  { label: "ghost", value: "ghost" },
  { label: "destructive", value: "destructive" },
];

const SIZE_ITEMS: readonly SelectItemOption[] = [
  { label: "default", value: "default" },
  { label: "sm", value: "sm" },
  { label: "icon", value: "icon" },
];

interface PlaygroundState {
  readonly className: string;
  readonly disabled: boolean;
  readonly label: string;
  readonly size: ButtonSize;
  readonly variant: ButtonVariant;
}

function isButtonVariant(value: string): value is ButtonVariant {
  return (
    value === "default" || value === "secondary" || value === "outline" || value === "ghost" || value === "destructive"
  );
}

function isButtonSize(value: string): value is ButtonSize {
  return value === "default" || value === "sm" || value === "icon";
}

function snippetBody(state: PlaygroundState): string {
  if (state.size === "icon") {
    return "<Plus />";
  }
  return state.label;
}

function buildSnippet(state: PlaygroundState): string {
  const attrs = [`variant="${state.variant}"`, `size="${state.size}"`];
  if (state.className.trim() !== "") {
    attrs.push(`className="${state.className.trim()}"`);
  }
  if (state.disabled) {
    attrs.push("disabled");
  }
  return `<Button ${attrs.join(" ")}>${snippetBody(state)}</Button>`;
}

function renderStageContent(size: ButtonSize, label: string): JSX.Element | string {
  if (size === "icon") {
    return <Plus aria-hidden="true" className="size-4" />;
  }
  return label;
}

function iconAriaProp(size: ButtonSize, label: string): { readonly "aria-label"?: string } {
  if (size === "icon") {
    return { "aria-label": label };
  }
  return {};
}

function disabledToggleText(disabled: boolean): string {
  if (disabled) {
    return "Disabled: ON";
  }
  return "Disabled: OFF";
}

function PlaygroundSelectField({
  ariaLabel,
  items,
  label,
  onValueChange,
  value,
}: {
  readonly ariaLabel: string;
  readonly items: readonly SelectItemOption[];
  readonly label: string;
  readonly onValueChange: (next: string) => void;
  readonly value: string;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Select aria-label={ariaLabel} items={items} onValueChange={onValueChange} value={value} />
    </div>
  );
}

interface PlaygroundControlsProps {
  readonly onChange: (next: PlaygroundState) => void;
  readonly state: PlaygroundState;
}

function PlaygroundStateField({ onChange, state }: PlaygroundControlsProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">State</span>
      <Button
        onClick={() => {
          onChange({ ...state, disabled: !state.disabled });
        }}
        variant="outline"
      >
        {disabledToggleText(state.disabled)}
      </Button>
    </div>
  );
}

function PlaygroundControls({ onChange, state }: PlaygroundControlsProps): JSX.Element {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <PlaygroundSelectField
        ariaLabel="Playground variant"
        items={VARIANT_ITEMS}
        label="Variant"
        onValueChange={(next) => {
          if (isButtonVariant(next)) {
            onChange({ ...state, variant: next });
          }
        }}
        value={state.variant}
      />
      <PlaygroundSelectField
        ariaLabel="Playground size"
        items={SIZE_ITEMS}
        label="Size"
        onValueChange={(next) => {
          if (isButtonSize(next)) {
            onChange({ ...state, size: next });
          }
        }}
        value={state.size}
      />
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Label</span>
        <Input
          aria-label="Playground label"
          onChange={(event) => {
            onChange({ ...state, label: event.target.value });
          }}
          value={state.label}
        />
      </label>
      <PlaygroundStateField onChange={onChange} state={state} />
    </div>
  );
}

function PlaygroundStage({
  clicks,
  onClick,
  state,
}: {
  readonly clicks: number;
  readonly onClick: () => void;
  readonly state: PlaygroundState;
}): JSX.Element {
  return (
    <div className="flex min-h-24 items-center justify-between gap-4 rounded-lg border border-dashed border-border bg-muted/50 px-6 py-4">
      <Button
        className={state.className}
        disabled={state.disabled}
        onClick={onClick}
        size={state.size}
        variant={state.variant}
        {...iconAriaProp(state.size, state.label)}
      >
        {renderStageContent(state.size, state.label)}
      </Button>
      <Badge variant="outline">Clicks: {String(clicks)}</Badge>
    </div>
  );
}

function PlaygroundStory(): JSX.Element {
  const [state, setState] = useState<PlaygroundState>({
    className: "",
    disabled: false,
    label: "Deploy Slice",
    size: "default",
    variant: "default",
  });
  const [clicks, setClicks] = useState(INITIAL_CLICKS);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interactive Playground</CardTitle>
        <CardDescription>Toggle props and className overrides live and inspect the generated JSX.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <PlaygroundControls onChange={setState} state={state} />
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">className override</span>
          <Input
            aria-label="Playground className"
            className="font-mono text-xs"
            onChange={(event) => {
              setState({ ...state, className: event.target.value });
            }}
            placeholder="e.g. rounded-full px-6 uppercase tracking-wide"
            value={state.className}
          />
        </label>
        <PlaygroundStage
          clicks={clicks}
          onClick={() => {
            setClicks((prev) => prev + CLICK_STEP);
          }}
          state={state}
        />
        <pre className="overflow-x-auto rounded-md border border-border bg-muted px-3 py-2 text-xs text-foreground">
          <code>{buildSnippet(state)}</code>
        </pre>
      </CardContent>
    </Card>
  );
}

export { PlaygroundStory };
