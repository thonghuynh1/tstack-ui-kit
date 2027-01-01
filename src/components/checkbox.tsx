import type { ComponentProps, JSX } from "react";
import { Check } from "./icons.tsx";
import { cn } from "../lib/cn.ts";

interface CheckboxProps extends Omit<ComponentProps<"button">, "onChange"> {
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
}

const CHECKBOX_BASE =
  "peer relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function checkedStateClass(checked: boolean): string {
  if (checked) {
    return "border-primary bg-primary text-primary-foreground";
  }
  return "hover:border-foreground/50";
}

function checkedDataState(checked: boolean): "checked" | "unchecked" {
  if (checked) {
    return "checked";
  }
  return "unchecked";
}

function CheckboxIndicator({ checked }: { readonly checked: boolean }): JSX.Element | null {
  if (!checked) {
    return null;
  }
  return <Check aria-hidden="true" className="size-3" data-slot="checkbox-indicator" />;
}

function Checkbox({
  checked,
  className,
  disabled = false,
  onCheckedChange,
  onClick,
  type = "button",
  ...props
}: CheckboxProps): JSX.Element {
  return (
    <button
      aria-checked={checked}
      className={cn(CHECKBOX_BASE, checkedStateClass(checked), className)}
      data-slot="checkbox"
      data-state={checkedDataState(checked)}
      disabled={disabled}
      onClick={(event) => {
        onCheckedChange(!checked);
        if (onClick) {
          onClick(event);
        }
      }}
      role="checkbox"
      type={type}
      {...props}
    >
      <CheckboxIndicator checked={checked} />
    </button>
  );
}

export { Checkbox };
export type { CheckboxProps };
