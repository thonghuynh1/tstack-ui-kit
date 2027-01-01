import type { ComponentProps, JSX, ReactNode } from "react";
import { createContext, useContext, useState } from "react";
import { ChevronDown } from "./icons.tsx";
import { cn } from "../lib/cn.ts";

type AccordionType = "single" | "multiple";

interface AccordionContextValue {
  readonly isOpen: (value: string) => boolean;
  readonly toggle: (value: string) => void;
}

interface AccordionItemContextValue {
  readonly open: boolean;
  readonly value: string;
}

interface AccordionProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: readonly string[]) => void;
  readonly type?: AccordionType;
  readonly value?: readonly string[];
}

interface AccordionItemProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly value: string;
}

interface AccordionTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}

interface AccordionContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

function useAccordionContext(): AccordionContextValue {
  const ctx = useContext(AccordionContext);
  if (ctx === null) {
    throw new Error("Accordion subcomponents must be rendered inside <Accordion>");
  }
  return ctx;
}

function useAccordionItemContext(): AccordionItemContextValue {
  const ctx = useContext(AccordionItemContext);
  if (ctx === null) {
    throw new Error("AccordionTrigger and AccordionContent must be rendered inside <AccordionItem>");
  }
  return ctx;
}

function computeNextOpenList(current: readonly string[], target: string, type: AccordionType): readonly string[] {
  const exists = current.includes(target);
  if (exists) {
    return current.filter((item) => item !== target);
  }
  if (type === "single") {
    return [target];
  }
  return [...current, target];
}

function openStateAttr(open: boolean): "open" | "closed" {
  if (open) {
    return "open";
  }
  return "closed";
}

function chevronRotateClass(open: boolean): string {
  if (open) {
    return "rotate-180";
  }
  return "";
}

function Accordion({
  children,
  className,
  defaultValue = [],
  onValueChange,
  type = "multiple",
  value: controlledValue,
  ...props
}: AccordionProps): JSX.Element {
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const openValues = controlledValue ?? uncontrolled;

  function toggle(target: string): void {
    const next = computeNextOpenList(openValues, target, type);
    if (!controlledValue) {
      setUncontrolled(next);
    }
    if (onValueChange) {
      onValueChange(next);
    }
  }

  const ctx: AccordionContextValue = {
    isOpen(target: string): boolean {
      return openValues.includes(target);
    },
    toggle,
  };

  return (
    <AccordionContext value={ctx}>
      <div className={cn("flex flex-col gap-2", className)} data-slot="accordion" {...props}>
        {children}
      </div>
    </AccordionContext>
  );
}

function AccordionItem({ children, className, value, ...props }: AccordionItemProps): JSX.Element {
  const { isOpen } = useAccordionContext();
  const open = isOpen(value);
  return (
    <AccordionItemContext value={{ open, value }}>
      <div
        className={cn("overflow-hidden rounded-lg border border-border bg-card shadow-[var(--shadow-card)]", className)}
        data-slot="accordion-item"
        data-state={openStateAttr(open)}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext>
  );
}

function AccordionTrigger({
  children,
  className,
  onClick,
  type = "button",
  ...props
}: AccordionTriggerProps): JSX.Element {
  const { toggle } = useAccordionContext();
  const { open, value } = useAccordionItemContext();
  return (
    <button
      aria-expanded={open}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-slot="accordion-trigger"
      data-state={openStateAttr(open)}
      onClick={(event) => {
        toggle(value);
        if (onClick) {
          onClick(event);
        }
      }}
      type={type}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
          chevronRotateClass(open),
        )}
      />
    </button>
  );
}

function AccordionContent({ children, className, ...props }: AccordionContentProps): JSX.Element | null {
  const { open } = useAccordionItemContext();
  if (!open) {
    return null;
  }
  return (
    <div
      className={cn("border-t border-border/70 px-3 py-2.5 text-sm text-foreground", className)}
      data-slot="accordion-content"
      data-state="open"
      {...props}
    >
      {children}
    </div>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
export type { AccordionContentProps, AccordionItemProps, AccordionProps, AccordionTriggerProps, AccordionType };
