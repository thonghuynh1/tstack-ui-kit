import { Check, ChevronDown } from "./icons.tsx";
import type { ComponentProps, JSX, ReactNode } from "react";
import { DropdownContext, useDropdownContext } from "./dropdown-context.ts";
import { FloatingPortal, useFloatingDismiss, useFloatingPosition } from "../lib/floating.tsx";
import { SELECT_CONTENT_BASE, SELECT_ITEM_BASE } from "./select-styles.ts";
import { useRef, useState } from "react";
import { SearchInput } from "./search-input.tsx";
import type { SearchInputProps } from "./search-input.tsx";
import { cn } from "../lib/cn.ts";

interface DropdownProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
}

interface DropdownTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}

interface DropdownContentProps extends ComponentProps<"div"> {
  readonly align?: "start" | "end";
  readonly children: ReactNode;
}

interface DropdownItemProps extends Omit<ComponentProps<"button">, "onSelect"> {
  readonly children: ReactNode;
  readonly closeOnSelect?: boolean;
  readonly onSelect?: () => void;
  readonly selected?: boolean;
}

type DropdownSearchProps = SearchInputProps;

const TRIGGER_BASE =
  "inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function toNullableBool(value: boolean | undefined): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }
  return null;
}

function resolveOpenState(controlledOpen: boolean | null, uncontrolledOpen: boolean): boolean {
  if (controlledOpen !== null) {
    return controlledOpen;
  }
  return uncontrolledOpen;
}

function openStateAttr(open: boolean): "open" | "closed" {
  if (open) {
    return "open";
  }
  return "closed";
}

function selectedDataAttr(selected: boolean): { readonly "data-selected"?: string } {
  if (selected) {
    return { "data-selected": "" };
  }
  return {};
}

function useDropdownState(options: {
  readonly controlledOpen: boolean | undefined;
  readonly defaultOpen: boolean;
  readonly onOpenChange: ((open: boolean) => void) | undefined;
}): {
  readonly close: () => void;
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly toggle: () => void;
} {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(options.defaultOpen);
  const controlled = toNullableBool(options.controlledOpen);
  const open = resolveOpenState(controlled, uncontrolledOpen);

  function setOpen(next: boolean): void {
    if (controlled === null) {
      setUncontrolledOpen(next);
    }
    if (options.onOpenChange) {
      options.onOpenChange(next);
    }
  }

  return {
    close(): void {
      setOpen(false);
    },
    open,
    setOpen,
    toggle(): void {
      setOpen(!open);
    },
  };
}

function Dropdown({
  children,
  className,
  defaultOpen = false,
  onOpenChange,
  open: controlledOpen,
}: DropdownProps): JSX.Element {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const state = useDropdownState({ controlledOpen, defaultOpen, onOpenChange });

  useFloatingDismiss({ contentRef, onClose: state.close, open: state.open, triggerRef });

  return (
    <DropdownContext value={{ ...state, contentRef, triggerRef }}>
      <div className={cn("relative inline-block", className)} data-slot="dropdown">
        {children}
      </div>
    </DropdownContext>
  );
}

function DropdownTrigger({
  children,
  className,
  onClick,
  type = "button",
  ...props
}: DropdownTriggerProps): JSX.Element {
  const { open, toggle, triggerRef } = useDropdownContext();
  return (
    <button
      aria-expanded={open}
      aria-haspopup="menu"
      className={cn(TRIGGER_BASE, className)}
      data-slot="dropdown-trigger"
      data-state={openStateAttr(open)}
      onClick={(event) => {
        toggle();
        if (onClick) {
          onClick(event);
        }
      }}
      ref={triggerRef}
      type={type}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate text-left">{children}</span>
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}

function DropdownContent({
  align = "start",
  children,
  className,
  style,
  ...props
}: DropdownContentProps): JSX.Element | null {
  const { contentRef, open, triggerRef } = useDropdownContext();
  const { style: floatingStyle, themeScope } = useFloatingPosition({
    align,
    contentRef,
    matchTriggerWidth: true,
    open,
    side: "bottom",
    triggerRef,
  });
  if (!open) {
    return null;
  }
  return (
    <FloatingPortal themeScope={themeScope}>
      <div
        className={cn(SELECT_CONTENT_BASE, "z-50 min-w-72 overflow-hidden p-0", className)}
        data-slot="dropdown-content"
        ref={contentRef}
        role="menu"
        style={{ ...floatingStyle, ...style }}
        {...props}
      >
        {children}
      </div>
    </FloatingPortal>
  );
}

function DropdownSearch({ className, ...props }: DropdownSearchProps): JSX.Element {
  return (
    <div className="border-b border-border bg-popover p-2" data-slot="dropdown-search">
      <SearchInput className={className} {...props} />
    </div>
  );
}

function DropdownLabel({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn(
        "px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
        className,
      )}
      data-slot="dropdown-label"
      {...props}
    />
  );
}

function DropdownSeparator({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div className={cn("my-1 h-px bg-border", className)} data-slot="dropdown-separator" role="separator" {...props} />
  );
}

function DropdownEmpty({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("px-3 py-4 text-center text-xs text-muted-foreground", className)}
      data-slot="dropdown-empty"
      {...props}
    />
  );
}

function SelectedCheck({ selected }: { readonly selected: boolean }): JSX.Element | null {
  if (!selected) {
    return null;
  }
  return <Check aria-hidden="true" className="size-3.5 shrink-0 text-foreground" />;
}

function DropdownItem({
  children,
  className,
  closeOnSelect = true,
  disabled = false,
  onClick,
  onSelect,
  selected = false,
  type = "button",
  ...props
}: DropdownItemProps): JSX.Element {
  const { close } = useDropdownContext();
  return (
    <button
      className={cn(SELECT_ITEM_BASE, "w-full text-left hover:bg-accent hover:text-accent-foreground", className)}
      data-slot="dropdown-item"
      disabled={disabled}
      onClick={(event) => {
        if (onSelect) {
          onSelect();
        }
        if (onClick) {
          onClick(event);
        }
        if (closeOnSelect) {
          close();
        }
      }}
      role="menuitem"
      type={type}
      {...selectedDataAttr(selected)}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</span>
      <SelectedCheck selected={selected} />
    </button>
  );
}

export {
  Dropdown,
  DropdownContent,
  DropdownEmpty,
  DropdownItem,
  DropdownLabel,
  DropdownSearch,
  DropdownSeparator,
  DropdownTrigger,
};
export type { DropdownContentProps, DropdownItemProps, DropdownProps, DropdownSearchProps, DropdownTriggerProps };
