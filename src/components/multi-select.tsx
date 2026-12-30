import { Check, ChevronDown, X } from "lucide-react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@ui-sdk/react/combobox";
import type { JSX } from "react";
import type { SelectItemOption } from "./select.tsx";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/text-control.ts";

interface MultiSelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  readonly placeholder?: string;
  readonly emptyText?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}

const EMPTY_COUNT = 0;

const MULTI_SELECT_CHIPS_BASE =
  "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm shadow-xs transition-colors focus-within:ring-2 focus-within:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50";

const MULTI_SELECT_CHIP_BASE =
  "inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground";

const MULTI_SELECT_CHIP_REMOVE_BASE =
  "inline-flex size-4 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none";

const MULTI_SELECT_CONTENT_BASE =
  "z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";

const MULTI_SELECT_ITEM_BASE =
  "relative flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50";

function readSelectedValues(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((entry): entry is string => typeof entry === "string");
}

function resolveTriggerLabel(ariaLabel = ""): string {
  if (ariaLabel !== "") {
    return `Toggle ${ariaLabel}`;
  }
  return "Toggle options";
}

function findItemLabel(items: readonly SelectItemOption[], itemValue: string): string {
  const matched = items.find((item) => item.value === itemValue);
  if (matched) {
    return matched.label;
  }
  return itemValue;
}

function inputPlaceholderProps(selectedCount: number, placeholder = ""): { readonly placeholder?: string } {
  if (selectedCount === EMPTY_COUNT && placeholder !== "") {
    return { placeholder };
  }
  return {};
}

function renderChip(itemValue: string, label: string): JSX.Element {
  return (
    <ComboboxChip className={MULTI_SELECT_CHIP_BASE} key={itemValue} value={itemValue}>
      {label}
      <ComboboxChipRemove aria-label={`Remove ${label}`} className={MULTI_SELECT_CHIP_REMOVE_BASE}>
        <X aria-hidden="true" className="size-3" />
      </ComboboxChipRemove>
    </ComboboxChip>
  );
}

function MultiSelectPopup({
  emptyText,
  items,
}: {
  readonly emptyText: string;
  readonly items: readonly SelectItemOption[];
}): JSX.Element {
  return (
    <ComboboxContent className={MULTI_SELECT_CONTENT_BASE}>
      <ComboboxEmpty className="px-2.5 py-3 text-center text-xs text-muted-foreground">{emptyText}</ComboboxEmpty>
      <ComboboxList>
        {items.map((item) => (
          <ComboboxItem
            className={MULTI_SELECT_ITEM_BASE}
            key={item.value}
            label={item.label}
            value={item.value}
            {...definedProps({ disabled: item.disabled })}
          >
            {item.label}
            <ComboboxItemIndicator className="inline-flex items-center text-foreground">
              <Check aria-hidden="true" className="size-3.5" />
            </ComboboxItemIndicator>
          </ComboboxItem>
        ))}
      </ComboboxList>
    </ComboboxContent>
  );
}

function MultiSelect({
  "aria-label": ariaLabel,
  className,
  disabled,
  emptyText = "No options found.",
  items,
  onValueChange,
  placeholder,
  value,
}: MultiSelectProps): JSX.Element {
  return (
    <Combobox
      itemToLabel={(itemValue) => findItemLabel(items, itemValue)}
      multiple
      onValueChange={onValueChange}
      value={[...value]}
      {...definedProps({ disabled })}
    >
      <ComboboxChips className={cn(MULTI_SELECT_CHIPS_BASE, className)}>
        <ComboboxValue>
          {(state) =>
            readSelectedValues(state.value).map((itemValue, index) =>
              renderChip(itemValue, state.labels[index] ?? findItemLabel(items, itemValue)),
            )
          }
        </ComboboxValue>
        <ComboboxInput
          className="min-w-20 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          {...definedProps({ "aria-label": ariaLabel })}
          {...inputPlaceholderProps(value.length, placeholder)}
        />
        <ComboboxTrigger
          aria-label={resolveTriggerLabel(ariaLabel)}
          className="ml-auto inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none"
        >
          <ChevronDown aria-hidden="true" className="size-4" />
        </ComboboxTrigger>
      </ComboboxChips>
      <MultiSelectPopup emptyText={emptyText} items={items} />
    </Combobox>
  );
}

export { MultiSelect };
export type { MultiSelectProps };
