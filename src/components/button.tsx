import type { ComponentProps, JSX, MouseEvent, MouseEventHandler } from "react";
import { Button as UiSdkButton } from "@ui-sdk/react/button";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/text-control.ts";

type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "default" | "sm" | "icon";

interface ButtonProps extends ComponentProps<"button"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}

const BUTTON_BASE =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

const BUTTON_VARIANTS: Readonly<Record<ButtonVariant, string>> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  destructive: "bg-destructive text-white hover:bg-destructive/90",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
};

const BUTTON_SIZES: Readonly<Record<ButtonSize, string>> = {
  default: "h-9 px-3.5 py-2 text-sm",
  icon: "size-8 text-sm",
  sm: "h-7 rounded-md px-2.5 text-xs",
};

function isButtonMouseEvent(event: MouseEvent<HTMLElement>): event is MouseEvent<HTMLButtonElement> {
  return event.currentTarget instanceof HTMLButtonElement;
}

function forwardClick(onClick: MouseEventHandler<HTMLButtonElement> | undefined): {
  readonly onClick?: (event: MouseEvent<HTMLElement>) => void;
} {
  if (!onClick) {
    return {};
  }
  return {
    onClick(event: MouseEvent<HTMLElement>): void {
      if (isButtonMouseEvent(event)) {
        onClick(event);
      }
    },
  };
}

function Button({
  className,
  onClick,
  size = "default",
  type = "button",
  variant = "default",
  ...props
}: ButtonProps): JSX.Element {
  return (
    <UiSdkButton
      className={cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className)}
      data-size={size}
      data-slot="button"
      data-variant={variant}
      type={type}
      {...definedProps(props)}
      {...forwardClick(onClick)}
    />
  );
}

export { Button };
export type { ButtonProps, ButtonSize, ButtonVariant };
