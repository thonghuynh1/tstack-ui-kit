import type { ComponentProps, JSX, ReactNode } from "react";
import { createContext, useContext } from "react";
import { cn } from "../lib/cn.ts";

type ToggleVariant = "default" | "outline";
type ToggleSize = "default" | "sm";

interface ToggleProps extends Omit<ComponentProps<"button">, "onChange"> {
  readonly onPressedChange: (pressed: boolean) => void;
  readonly pressed: boolean;
  readonly size?: ToggleSize;
  readonly variant?: ToggleVariant;
}

interface ToggleGroupContextValue {
  readonly onValueChange: (value: string) => void;
  readonly size: ToggleSize;
  readonly value: string;
  readonly variant: ToggleVariant;
}

interface ToggleGroupProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly onValueChange: (value: string) => void;
  readonly size?: ToggleSize;
  readonly value: string;
  readonly variant?: ToggleVariant;
}

interface ToggleGroupItemProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

const TOGGLE_BASE =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

const TOGGLE_VARIANTS: Readonly<Record<ToggleVariant, string>> = {
  default: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
  outline: "border border-input bg-transparent text-muted-foreground shadow-xs hover:bg-accent hover:text-foreground",
};

const TOGGLE_SIZES: Readonly<Record<ToggleSize, string>> = {
  default: "h-8 px-2.5",
  sm: "h-7 px-2",
};

function pressedClass(pressed: boolean): string {
  if (pressed) {
    return "bg-accent text-accent-foreground shadow-[var(--bevel)]";
  }
  return "";
}

function pressedDataState(pressed: boolean): "on" | "off" {
  if (pressed) {
    return "on";
  }
  return "off";
}

function Toggle({
  className,
  onClick,
  onPressedChange,
  pressed,
  size = "default",
  type = "button",
  variant = "default",
  ...props
}: ToggleProps): JSX.Element {
  return (
    <button
      aria-pressed={pressed}
      className={cn(TOGGLE_BASE, TOGGLE_VARIANTS[variant], TOGGLE_SIZES[size], pressedClass(pressed), className)}
      data-slot="toggle"
      data-state={pressedDataState(pressed)}
      onClick={(event) => {
        onPressedChange(!pressed);
        if (onClick) {
          onClick(event);
        }
      }}
      type={type}
      {...props}
    />
  );
}

function ToggleGroup({
  children,
  className,
  onValueChange,
  size = "default",
  value,
  variant = "outline",
  ...props
}: ToggleGroupProps): JSX.Element {
  return (
    <ToggleGroupContext value={{ onValueChange, size, value, variant }}>
      <div
        className={cn(
          "inline-flex w-fit items-center rounded-md [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
          className,
        )}
        data-slot="toggle-group"
        role="group"
        {...props}
      >
        {children}
      </div>
    </ToggleGroupContext>
  );
}

function ToggleGroupItem({
  children,
  className,
  onClick,
  type = "button",
  value,
  ...props
}: ToggleGroupItemProps): JSX.Element {
  const ctx = useContext(ToggleGroupContext);
  if (ctx === null) {
    throw new Error("ToggleGroupItem must be rendered inside <ToggleGroup>");
  }
  const pressed = ctx.value === value;
  return (
    <button
      aria-pressed={pressed}
      className={cn(
        TOGGLE_BASE,
        TOGGLE_VARIANTS[ctx.variant],
        TOGGLE_SIZES[ctx.size],
        pressedClass(pressed),
        className,
      )}
      data-slot="toggle-group-item"
      data-state={pressedDataState(pressed)}
      onClick={(event) => {
        ctx.onValueChange(value);
        if (onClick) {
          onClick(event);
        }
      }}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export { Toggle, ToggleGroup, ToggleGroupItem };
export type { ToggleGroupItemProps, ToggleGroupProps, ToggleProps, ToggleSize, ToggleVariant };
