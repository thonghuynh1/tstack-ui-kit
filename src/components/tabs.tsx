import type { ComponentProps, JSX, ReactNode } from "react";
import { createContext, useContext, useState } from "react";
import { cn } from "../lib/cn.ts";

type TabsListVariant = "default" | "line";

interface TabsContextValue {
  readonly onValueChange: (value: string) => void;
  readonly value: string;
}

interface TabsProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly value?: string;
}

interface TabsListProps extends ComponentProps<"div"> {
  readonly variant?: TabsListVariant;
}

interface TabsTriggerProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}

interface TabsContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly value: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (ctx === null) {
    throw new Error("Tabs subcomponents must be rendered inside <Tabs>");
  }
  return ctx;
}

const LIST_VARIANTS: Readonly<Record<TabsListVariant, string>> = {
  default: "inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-[var(--surface-inset)] p-0.5",
  line: "inline-flex flex-wrap items-center gap-1 border-b border-border bg-transparent",
};

function resolveTabValue(controlled: string | null, uncontrolled: string): string {
  if (controlled !== null) {
    return controlled;
  }
  return uncontrolled;
}

function tabTriggerStateClass(isActive: boolean): string {
  if (isActive) {
    return "bg-[var(--surface-raised)] text-foreground shadow-[var(--bevel),var(--shadow-card)]";
  }
  return "text-muted-foreground hover:text-foreground";
}

function tabStateAttr(isActive: boolean): "active" | "inactive" {
  if (isActive) {
    return "active";
  }
  return "inactive";
}

function Tabs({
  children,
  className,
  defaultValue = "",
  onValueChange,
  value: controlledValue,
  ...props
}: TabsProps): JSX.Element {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const controlled = controlledValue ?? null;
  const active = resolveTabValue(controlled, uncontrolled);

  function handleChange(next: string): void {
    if (controlled === null) {
      setUncontrolled(next);
    }
    if (onValueChange) {
      onValueChange(next);
    }
  }

  return (
    <TabsContext value={{ onValueChange: handleChange, value: active }}>
      <div className={cn("flex flex-col gap-3", className)} data-slot="tabs" {...props}>
        {children}
      </div>
    </TabsContext>
  );
}

function TabsList({ className, variant = "default", ...props }: TabsListProps): JSX.Element {
  return (
    <div className={cn("w-fit", LIST_VARIANTS[variant], className)} data-slot="tabs-list" role="tablist" {...props} />
  );
}

function TabsTrigger({
  children,
  className,
  onClick,
  type = "button",
  value,
  ...props
}: TabsTriggerProps): JSX.Element {
  const ctx = useTabsContext();
  const isActive = ctx.value === value;
  return (
    <button
      aria-selected={isActive}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        tabTriggerStateClass(isActive),
        className,
      )}
      data-slot="tabs-trigger"
      data-state={tabStateAttr(isActive)}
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

function TabsContent({ children, className, value, ...props }: TabsContentProps): JSX.Element | null {
  const ctx = useTabsContext();
  if (ctx.value !== value) {
    return null;
  }
  return (
    <div className={cn("outline-none", className)} data-slot="tabs-content" role="tabpanel" {...props}>
      {children}
    </div>
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
export type { TabsContentProps, TabsListProps, TabsListVariant, TabsProps, TabsTriggerProps };
