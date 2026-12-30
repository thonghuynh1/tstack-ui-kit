import { Check, ChevronDown } from "lucide-react";
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
  Select as UiSdkSelect,
} from "@ui-sdk/react/select";
import type { JSX } from "react";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/text-control.ts";

interface SelectItemOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface SelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}

const SELECT_TRIGGER_BASE =
  "inline-flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground";

const SELECT_CONTENT_BASE =
  "z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";

const SELECT_ITEM_BASE =
  "relative flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50";

function toUiSdkSelectItem(item: SelectItemOption): {
  readonly disabled?: boolean;
  readonly label: string;
  readonly value: string;
} {
  return {
    label: item.label,
    value: item.value,
    ...definedProps({ disabled: item.disabled }),
  };
}

function resolveSelectValue(items: readonly SelectItemOption[], value: string): string | null {
  if (value === "" && !items.some((item) => item.value === "")) {
    return null;
  }
  return value;
}

function Select({
  "aria-label": ariaLabel,
  className,
  disabled,
  items,
  onValueChange,
  placeholder,
  value,
}: SelectProps): JSX.Element {
  function handleValueChange(nextValue: string | null): void {
    if (nextValue !== null) {
      onValueChange(nextValue);
    }
  }

  return (
    <UiSdkSelect
      items={items.map((item) => toUiSdkSelectItem(item))}
      onValueChange={handleValueChange}
      value={resolveSelectValue(items, value)}
      {...definedProps({ disabled, placeholder })}
    >
      <SelectTrigger className={cn(SELECT_TRIGGER_BASE, className)} {...definedProps({ "aria-label": ariaLabel })}>
        <SelectValue />
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </SelectTrigger>
      <SelectContent className={SELECT_CONTENT_BASE}>
        {items.map((item) => (
          <SelectItem
            className={SELECT_ITEM_BASE}
            key={item.value}
            label={item.label}
            value={item.value}
            {...definedProps({ disabled: item.disabled })}
          >
            {item.label}
            <SelectItemIndicator className="inline-flex items-center text-foreground">
              <Check aria-hidden="true" className="size-3.5" />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </UiSdkSelect>
  );
}

export { Select };
export type { SelectItemOption, SelectProps };
