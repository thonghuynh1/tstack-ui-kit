import type { ChangeEvent, ComponentProps, JSX } from "react";
import { CloseIcon, Search } from "./icons.tsx";
import { cn } from "../lib/cn.ts";
import { useRef } from "react";

const EMPTY_LEN = 0;

interface SearchInputProps extends Omit<ComponentProps<"input">, "type" | "value"> {
  readonly clearLabel?: string;
  readonly inputClassName?: string;
  readonly onValueChange?: (value: string) => void;
  readonly value: string;
}

const INPUT_BASE =
  "flex h-9 w-full rounded-md border border-input bg-background py-1 pr-8 pl-9 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-search-cancel-button]:appearance-none";

function ClearButton({
  clearLabel,
  disabled,
  onClear,
  visible,
}: {
  readonly clearLabel: string;
  readonly disabled: boolean;
  readonly onClear: () => void;
  readonly visible: boolean;
}): JSX.Element | null {
  if (!visible || disabled) {
    return null;
  }
  return (
    <button
      aria-label={clearLabel}
      className="absolute top-1/2 right-2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      data-slot="search-input-clear"
      onClick={onClear}
      type="button"
    >
      <CloseIcon aria-hidden="true" className="size-3.5" />
    </button>
  );
}

function forwardSearchChange(
  event: ChangeEvent<HTMLInputElement>,
  onChange?: SearchInputProps["onChange"],
  onValueChange?: (value: string) => void,
): void {
  if (onChange) {
    onChange(event);
  }
  if (onValueChange) {
    onValueChange(event.target.value);
  }
}

function SearchInput({
  className,
  clearLabel = "Clear search",
  disabled = false,
  inputClassName,
  onChange,
  onValueChange,
  placeholder = "Search...",
  value,
  ...props
}: SearchInputProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("relative w-full", className)} data-slot="search-input-wrapper">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        className={cn(INPUT_BASE, inputClassName)}
        data-slot="search-input"
        disabled={disabled}
        onChange={(event) => {
          forwardSearchChange(event, onChange, onValueChange);
        }}
        placeholder={placeholder}
        ref={inputRef}
        type="search"
        value={value}
        {...props}
      />
      <ClearButton
        clearLabel={clearLabel}
        disabled={disabled}
        onClear={() => {
          if (onValueChange) {
            onValueChange("");
          }
          if (inputRef.current !== null) {
            inputRef.current.focus();
          }
        }}
        visible={value.length > EMPTY_LEN && Boolean(onValueChange)}
      />
    </div>
  );
}

export { SearchInput };
export type { SearchInputProps };
