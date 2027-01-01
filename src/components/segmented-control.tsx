import type { ComponentProps, JSX, ReactNode } from "react";
import { createContext, useContext } from "react";
import { cn } from "../lib/cn.ts";

interface SegmentedContextValue {
  readonly onValueChange: (value: string) => void;
  readonly value: string;
}

const SegmentedContext = createContext<SegmentedContextValue | null>(null);

function useSegmentedContext(): SegmentedContextValue {
  const ctx = useContext(SegmentedContext);
  if (ctx === null) {
    throw new Error("SegmentedControlItem must be rendered inside <SegmentedControl>");
  }
  return ctx;
}

interface SegmentedControlProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly onValueChange: (value: string) => void;
  readonly value: string;
}

interface SegmentedControlItemProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}

function itemStateClass(isActive: boolean): string {
  if (isActive) {
    return "bg-[var(--surface-raised)] text-foreground shadow-[var(--bevel),var(--shadow-card)]";
  }
  return "text-muted-foreground hover:text-foreground";
}

function SegmentedControl({ children, className, onValueChange, value, ...props }: SegmentedControlProps): JSX.Element {
  return (
    <SegmentedContext value={{ onValueChange, value }}>
      <div
        className={cn(
          "inline-flex items-center gap-0.5 rounded-lg border border-border bg-[var(--surface-inset)] p-0.5",
          className,
        )}
        data-slot="segmented-control"
        role="tablist"
        {...props}
      >
        {children}
      </div>
    </SegmentedContext>
  );
}

function activeStateAttr(isActive: boolean): "active" | "inactive" {
  if (isActive) {
    return "active";
  }
  return "inactive";
}

function SegmentedControlItem({
  children,
  className,
  onClick,
  type = "button",
  value,
  ...props
}: SegmentedControlItemProps): JSX.Element {
  const ctx = useSegmentedContext();
  const isActive = ctx.value === value;
  return (
    <button
      aria-selected={isActive}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        itemStateClass(isActive),
        className,
      )}
      data-slot="segmented-control-item"
      data-state={activeStateAttr(isActive)}
      onClick={(event) => {
        ctx.onValueChange(value);
        if (onClick) {
          onClick(event);
        }
      }}
      role="tab"
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export { SegmentedControl, SegmentedControlItem };
export type { SegmentedControlItemProps, SegmentedControlProps };
