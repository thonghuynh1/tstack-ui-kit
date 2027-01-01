import type { ComponentProps, JSX, ReactNode } from "react";
import { FloatingPortal, useFloatingPosition } from "../lib/floating.tsx";
import { createContext, useContext, useRef, useState } from "react";
import { cn } from "../lib/cn.ts";

type TooltipSide = "top" | "bottom";

interface MutableSpanRef {
  current: HTMLSpanElement | null;
}

interface TooltipContextValue {
  readonly contentRef: MutableSpanRef;
  readonly open: boolean;
  readonly setOpen: (next: boolean) => void;
  readonly triggerRef: MutableSpanRef;
}

interface TooltipProps extends ComponentProps<"span"> {
  readonly children: ReactNode;
}

interface TooltipContentProps extends ComponentProps<"span"> {
  readonly side?: TooltipSide;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(): TooltipContextValue {
  const ctx = useContext(TooltipContext);
  if (ctx === null) {
    throw new Error("Tooltip subcomponents must be rendered inside <Tooltip>");
  }
  return ctx;
}

function Tooltip({ children, className, ...props }: TooltipProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  return (
    <TooltipContext value={{ contentRef, open, setOpen, triggerRef }}>
      <span className={cn("relative inline-flex", className)} data-slot="tooltip" {...props}>
        {children}
      </span>
    </TooltipContext>
  );
}

function TooltipTrigger({
  className,
  onBlur,
  onFocus,
  onMouseEnter,
  onMouseLeave,
  ...props
}: ComponentProps<"span">): JSX.Element {
  const { setOpen, triggerRef } = useTooltipContext();
  return (
    <span
      className={cn("inline-flex", className)}
      data-slot="tooltip-trigger"
      onBlur={(event) => {
        setOpen(false);
        if (onBlur) {
          onBlur(event);
        }
      }}
      onFocus={(event) => {
        setOpen(true);
        if (onFocus) {
          onFocus(event);
        }
      }}
      onMouseEnter={(event) => {
        setOpen(true);
        if (onMouseEnter) {
          onMouseEnter(event);
        }
      }}
      onMouseLeave={(event) => {
        setOpen(false);
        if (onMouseLeave) {
          onMouseLeave(event);
        }
      }}
      ref={triggerRef}
      {...props}
    />
  );
}

function TooltipContent({ className, side = "top", style, ...props }: TooltipContentProps): JSX.Element | null {
  const { contentRef, open, triggerRef } = useTooltipContext();
  const { style: floatingStyle, themeScope } = useFloatingPosition({
    align: "center",
    contentRef,
    matchTriggerWidth: false,
    open,
    side,
    triggerRef,
  });
  if (!open) {
    return null;
  }
  return (
    <FloatingPortal themeScope={themeScope}>
      <span
        className={cn(
          "pointer-events-none z-50 w-max max-w-xs rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-sm",
          className,
        )}
        data-slot="tooltip-content"
        ref={contentRef}
        role="tooltip"
        style={{ ...floatingStyle, ...style }}
        {...props}
      />
    </FloatingPortal>
  );
}

export { Tooltip, TooltipContent, TooltipTrigger };
export type { TooltipContentProps, TooltipProps, TooltipSide };
