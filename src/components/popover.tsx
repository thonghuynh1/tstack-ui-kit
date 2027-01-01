import type { ComponentProps, JSX, ReactNode } from "react";
import { FloatingPortal, useFloatingDismiss, useFloatingPosition } from "../lib/floating.tsx";
import { createContext, useContext, useRef, useState } from "react";
import { cn } from "../lib/cn.ts";

interface MutableElementRef<ElementType extends HTMLElement> {
  current: ElementType | null;
}

interface PopoverContextValue {
  readonly close: () => void;
  readonly contentRef: MutableElementRef<HTMLDivElement>;
  readonly open: boolean;
  readonly toggle: () => void;
  readonly triggerRef: MutableElementRef<HTMLButtonElement>;
}

interface PopoverProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
}

interface PopoverTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}

interface PopoverContentProps extends ComponentProps<"div"> {
  readonly align?: "start" | "center" | "end";
  readonly children: ReactNode;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(): PopoverContextValue {
  const ctx = useContext(PopoverContext);
  if (ctx === null) {
    throw new Error("Popover subcomponents must be rendered inside <Popover>");
  }
  return ctx;
}

function toNullableBool(value: boolean | undefined): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }
  return null;
}

function resolveOpen(controlled: boolean | null, uncontrolled: boolean): boolean {
  if (controlled !== null) {
    return controlled;
  }
  return uncontrolled;
}

function openDataState(open: boolean): "open" | "closed" {
  if (open) {
    return "open";
  }
  return "closed";
}

function usePopoverState(options: {
  readonly controlledOpen: boolean | undefined;
  readonly defaultOpen: boolean;
  readonly onOpenChange: ((open: boolean) => void) | undefined;
}): { readonly close: () => void; readonly open: boolean; readonly toggle: () => void } {
  const [uncontrolled, setUncontrolled] = useState(options.defaultOpen);
  const controlled = toNullableBool(options.controlledOpen);
  const open = resolveOpen(controlled, uncontrolled);

  function setOpen(next: boolean): void {
    if (controlled === null) {
      setUncontrolled(next);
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
    toggle(): void {
      setOpen(!open);
    },
  };
}

function Popover({
  children,
  className,
  defaultOpen = false,
  onOpenChange,
  open: controlledOpen,
}: PopoverProps): JSX.Element {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const state = usePopoverState({ controlledOpen, defaultOpen, onOpenChange });

  useFloatingDismiss({ contentRef, onClose: state.close, open: state.open, triggerRef });

  return (
    <PopoverContext value={{ ...state, contentRef, triggerRef }}>
      <div className={cn("relative inline-block", className)} data-slot="popover">
        {children}
      </div>
    </PopoverContext>
  );
}

function PopoverTrigger({ children, className, onClick, type = "button", ...props }: PopoverTriggerProps): JSX.Element {
  const { open, toggle, triggerRef } = usePopoverContext();
  return (
    <button
      aria-expanded={open}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-slot="popover-trigger"
      data-state={openDataState(open)}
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
      {children}
    </button>
  );
}

function PopoverContent({
  align = "start",
  children,
  className,
  style,
  ...props
}: PopoverContentProps): JSX.Element | null {
  const { contentRef, open, triggerRef } = usePopoverContext();
  const { style: floatingStyle, themeScope } = useFloatingPosition({
    align,
    contentRef,
    matchTriggerWidth: false,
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
        className={cn(
          "z-50 flex w-72 flex-col gap-3 rounded-lg border border-border bg-popover p-4 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none",
          className,
        )}
        data-slot="popover-content"
        ref={contentRef}
        role="dialog"
        style={{ ...floatingStyle, ...style }}
        {...props}
      >
        {children}
      </div>
    </FloatingPortal>
  );
}

function PopoverHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("flex flex-col gap-1", className)} data-slot="popover-header" {...props} />;
}

function PopoverTitle({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div className={cn("text-sm font-semibold text-foreground", className)} data-slot="popover-title" {...props} />
  );
}

function PopoverDescription({ className, ...props }: ComponentProps<"p">): JSX.Element {
  return <p className={cn("text-xs text-muted-foreground", className)} data-slot="popover-description" {...props} />;
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };
export type { PopoverContentProps, PopoverProps, PopoverTriggerProps };
