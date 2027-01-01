import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Checkbox,
  DeltaCounters,
  DiffBadge,
  Dropdown,
  DropdownContent,
  DropdownEmpty,
  DropdownItem,
  DropdownSearch,
  DropdownTrigger,
  EmptyState,
  EmptyStateAction,
  EmptyStateDescription,
  EmptyStateTitle,
  Label,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from "../../index.ts";
import type {
  AlertNode,
  CheckboxNode,
  DeltaCountersNode,
  DiffBadgeNode,
  DropdownNode,
  EmptyStateNode,
  SegmentedNode,
  SliderNode,
  ToggleGroupNode,
} from "./json-types.ts";
import { interpolateText, readBooleanState, readNumberState, readStringState } from "./json-state.ts";
import type { JSX } from "react";
import type { RenderCtx } from "./json-renderer-controls.tsx";
import { useState } from "react";

const DEFAULT_SLIDER_MIN = 0;
const EMPTY_LEN = 0;

function renderAlertDesc(description: string | null, ctx: RenderCtx): JSX.Element | null {
  if (description === null) {
    return null;
  }
  return <AlertDescription>{interpolateText(description, ctx.state)}</AlertDescription>;
}

function renderAlert(node: AlertNode, ctx: RenderCtx): JSX.Element {
  return (
    <Alert className={node.className ?? ""} variant={node.variant ?? "default"}>
      <AlertTitle>{interpolateText(node.title, ctx.state)}</AlertTitle>
      {renderAlertDesc(node.description ?? null, ctx)}
    </Alert>
  );
}

function renderEmptyDesc(description: string | null, ctx: RenderCtx): JSX.Element | null {
  if (description === null) {
    return null;
  }
  return <EmptyStateDescription>{interpolateText(description, ctx.state)}</EmptyStateDescription>;
}

function renderEmptyActions(node: EmptyStateNode, ctx: RenderCtx): JSX.Element | null {
  if (!node.children || node.children.length === EMPTY_LEN) {
    return null;
  }
  return <EmptyStateAction>{ctx.renderNodes(node.children)}</EmptyStateAction>;
}

function renderEmptyState(node: EmptyStateNode, ctx: RenderCtx): JSX.Element {
  return (
    <EmptyState className={node.className ?? ""} size={node.size ?? "default"}>
      <EmptyStateTitle>{interpolateText(node.title, ctx.state)}</EmptyStateTitle>
      {renderEmptyDesc(node.description ?? null, ctx)}
      {renderEmptyActions(node, ctx)}
    </EmptyState>
  );
}

function renderCheckbox(node: CheckboxNode, ctx: RenderCtx): JSX.Element {
  return (
    <Label className={cn("cursor-pointer", node.className)}>
      <Checkbox
        checked={readBooleanState(ctx.state, node.bind)}
        onCheckedChange={(next) => {
          ctx.setField(node.bind, next);
        }}
      />
      <span>{interpolateText(node.label, ctx.state)}</span>
    </Label>
  );
}

function renderSlider(node: SliderNode, ctx: RenderCtx): JSX.Element {
  const min = node.min ?? DEFAULT_SLIDER_MIN;
  const value = readNumberState(ctx.state, node.bind, min);
  const optionalRange: { max?: number; step?: number } = {};
  if (typeof node.max === "number") {
    optionalRange.max = node.max;
  }
  if (typeof node.step === "number") {
    optionalRange.step = node.step;
  }
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{node.label ?? node.bind}</span>
        <Badge variant="outline">{String(value)}</Badge>
      </div>
      <Slider
        {...optionalRange}
        min={min}
        onValueChange={(next) => {
          ctx.setField(node.bind, next);
        }}
        value={value}
      />
    </div>
  );
}

function readDropdownLabel(node: DropdownNode, currentVal: string): string {
  const activeOption = node.options.find((opt) => opt.value === currentVal);
  if (activeOption) {
    return activeOption.label;
  }
  return node.placeholder ?? "Select...";
}

function OptionalNodeLabel({ label }: { readonly label: string | null }): JSX.Element | null {
  if (label === null) {
    return null;
  }
  return <span className="text-xs font-medium text-muted-foreground">{label}</span>;
}

function DropdownEmptySlot({ count }: { readonly count: number }): JSX.Element | null {
  if (count > EMPTY_LEN) {
    return null;
  }
  return <DropdownEmpty>No matches</DropdownEmpty>;
}

function JsonDropdownField({ ctx, node }: { readonly ctx: RenderCtx; readonly node: DropdownNode }): JSX.Element {
  const [query, setQuery] = useState("");
  const currentVal = readStringState(ctx.state, node.bind);
  const trimmed = query.trim().toLowerCase();
  const filtered = node.options.filter((opt) => `${opt.label} ${opt.value}`.toLowerCase().includes(trimmed));

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <OptionalNodeLabel label={node.label ?? null} />
      <Dropdown>
        <DropdownTrigger className="w-full">{readDropdownLabel(node, currentVal)}</DropdownTrigger>
        <DropdownContent>
          <DropdownSearch onValueChange={setQuery} placeholder="Search..." value={query} />
          <div className="max-h-56 overflow-y-auto p-1">
            {filtered.map((opt) => (
              <DropdownItem
                key={opt.value}
                onSelect={() => {
                  ctx.setField(node.bind, opt.value);
                }}
                selected={opt.value === currentVal}
              >
                {opt.label}
              </DropdownItem>
            ))}
            <DropdownEmptySlot count={filtered.length} />
          </div>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}

function renderToggleGroup(node: ToggleGroupNode, ctx: RenderCtx): JSX.Element {
  return (
    <ToggleGroup
      className={node.className ?? ""}
      onValueChange={(next) => {
        ctx.setField(node.bind, next);
      }}
      value={readStringState(ctx.state, node.bind)}
    >
      {node.options.map((opt) => (
        <ToggleGroupItem key={opt.value} value={opt.value}>
          {opt.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function renderSegmented(node: SegmentedNode, ctx: RenderCtx): JSX.Element {
  return (
    <SegmentedControl
      className={node.className ?? ""}
      onValueChange={(next) => {
        ctx.setField(node.bind, next);
      }}
      value={readStringState(ctx.state, node.bind)}
    >
      {node.options.map((opt) => (
        <SegmentedControlItem key={opt.value} value={opt.value}>
          {opt.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

function renderDiffBadge(node: DiffBadgeNode, ctx: RenderCtx): JSX.Element {
  if (typeof node.label === "string") {
    return (
      <DiffBadge className={node.className ?? ""} label={interpolateText(node.label, ctx.state)} status={node.status} />
    );
  }
  return <DiffBadge className={node.className ?? ""} status={node.status} />;
}

function assignIfNumber(target: Record<string, number>, key: string, value: number | undefined): void {
  if (typeof value === "number") {
    target[key] = value;
  }
}

function renderDeltaCounters(node: DeltaCountersNode): JSX.Element {
  const props: Record<string, number> = {};
  assignIfNumber(props, "added", node.added);
  assignIfNumber(props, "removed", node.removed);
  assignIfNumber(props, "modified", node.modified);
  assignIfNumber(props, "moved", node.moved);
  return <DeltaCounters className={node.className ?? ""} {...props} />;
}

export {
  JsonDropdownField,
  renderAlert,
  renderCheckbox,
  renderDeltaCounters,
  renderDiffBadge,
  renderEmptyState,
  renderSegmented,
  renderSlider,
  renderToggleGroup,
};
