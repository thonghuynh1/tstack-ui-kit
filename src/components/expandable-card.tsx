import type { ComponentProps, JSX, ReactNode } from "react";
import { createContext, useContext, useState } from "react";
import { ChevronDown } from "./icons.tsx";
import { cn } from "../lib/cn.ts";

type ExpandableCardTone = "default" | "success" | "warning" | "destructive" | "info" | "moved";

interface ExpandableCardContextValue {
  readonly open: boolean;
  readonly toggle: () => void;
}

interface ExpandableCardProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultOpen?: boolean;
  readonly muted?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
  readonly tone?: ExpandableCardTone;
}

interface ExpandableCardHeaderProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}

interface ExpandableCardTriggerProps extends ComponentProps<"button"> {
  readonly chevronClassName?: string;
  readonly children: ReactNode;
  readonly hideChevron?: boolean;
}

interface ExpandableCardActionsProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}

interface ExpandableCardContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}

const ExpandableCardContext = createContext<ExpandableCardContextValue | null>(null);

const TONE_CLASSES: Readonly<Record<ExpandableCardTone, string>> = {
  default: "",
  destructive: "border-l-[3px] border-l-[color:var(--removed-border)]",
  info: "border-l-[3px] border-l-[color:var(--lens)]",
  moved: "border-l-[3px] border-l-[color:var(--moved-border)]",
  success: "border-l-[3px] border-l-[color:var(--added-border)]",
  warning: "border-l-[3px] border-l-[color:var(--modified-border)]",
};

function useExpandableCardContext(): ExpandableCardContextValue {
  const ctx = useContext(ExpandableCardContext);
  if (ctx === null) {
    throw new Error("ExpandableCard subcomponents must be rendered inside <ExpandableCard>");
  }
  return ctx;
}

function openStateAttr(open: boolean): "open" | "closed" {
  if (open) {
    return "open";
  }
  return "closed";
}

function boolDataAttr(flag: boolean): "true" | "false" {
  if (flag) {
    return "true";
  }
  return "false";
}

function chevronClass(open: boolean): string {
  if (open) {
    return "rotate-0 text-foreground";
  }
  return "-rotate-90 text-muted-foreground";
}

function mutedCardClass(muted: boolean): string {
  if (muted) {
    return "bg-[var(--surface-subtle)]/70";
  }
  return "bg-card";
}

function resolveOpenState(controlled: boolean | undefined, uncontrolled: boolean): boolean {
  if (typeof controlled === "boolean") {
    return controlled;
  }
  return uncontrolled;
}

function ExpandableCard({
  children,
  className,
  defaultOpen = false,
  muted = false,
  onOpenChange,
  open: controlledOpen,
  tone = "default",
  ...props
}: ExpandableCardProps): JSX.Element {
  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);
  const open = resolveOpenState(controlledOpen, uncontrolledOpen);

  function toggle(): void {
    const next = !open;
    if (typeof controlledOpen !== "boolean") {
      setUncontrolledOpen(next);
    }
    if (onOpenChange) {
      onOpenChange(next);
    }
  }

  return (
    <ExpandableCardContext value={{ open, toggle }}>
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-border text-sm text-card-foreground shadow-[var(--shadow-card)] transition-colors",
          mutedCardClass(muted),
          TONE_CLASSES[tone],
          className,
        )}
        data-muted={boolDataAttr(muted)}
        data-slot="expandable-card"
        data-state={openStateAttr(open)}
        data-tone={tone}
        {...props}
      >
        {children}
      </div>
    </ExpandableCardContext>
  );
}

function ExpandableCardHeader({ children, className, ...props }: ExpandableCardHeaderProps): JSX.Element {
  const { open } = useExpandableCardContext();
  return (
    <div
      className={cn("flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5", className)}
      data-slot="expandable-card-header"
      data-state={openStateAttr(open)}
      {...props}
    >
      {children}
    </div>
  );
}

function ExpandableCardTrigger({
  chevronClassName,
  children,
  className,
  hideChevron = false,
  onClick,
  type = "button",
  ...props
}: ExpandableCardTriggerProps): JSX.Element {
  const { open, toggle } = useExpandableCardContext();
  return (
    <button
      aria-expanded={open}
      className={cn(
        "flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-2 rounded-md text-left text-sm font-medium text-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-slot="expandable-card-trigger"
      data-state={openStateAttr(open)}
      onClick={(event) => {
        toggle();
        if (onClick) {
          onClick(event);
        }
      }}
      type={type}
      {...props}
    >
      {!hideChevron && (
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 shrink-0 transition-transform duration-150", chevronClass(open), chevronClassName)}
        />
      )}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">{children}</span>
    </button>
  );
}

function ExpandableCardActions({ children, className, ...props }: ExpandableCardActionsProps): JSX.Element {
  return (
    <div
      className={cn("flex shrink-0 flex-wrap items-center gap-1.5", className)}
      data-slot="expandable-card-actions"
      {...props}
    >
      {children}
    </div>
  );
}

function ExpandableCardContent({ children, className, ...props }: ExpandableCardContentProps): JSX.Element | null {
  const { open } = useExpandableCardContext();
  if (!open) {
    return null;
  }
  return (
    <div
      className={cn("border-t border-border px-3.5 py-3 text-sm text-foreground", className)}
      data-slot="expandable-card-content"
      data-state="open"
      {...props}
    >
      {children}
    </div>
  );
}

export { ExpandableCard, ExpandableCardActions, ExpandableCardContent, ExpandableCardHeader, ExpandableCardTrigger };
export type {
  ExpandableCardActionsProps,
  ExpandableCardContentProps,
  ExpandableCardHeaderProps,
  ExpandableCardProps,
  ExpandableCardTone,
  ExpandableCardTriggerProps,
};
