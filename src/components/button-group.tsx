import type { ComponentProps, JSX } from "react";
import { Separator } from "./separator.tsx";
import type { SeparatorProps } from "./separator.tsx";
import { cn } from "../lib/cn.ts";

type ButtonGroupOrientation = "horizontal" | "vertical";

interface ButtonGroupProps extends ComponentProps<"div"> {
  readonly orientation?: ButtonGroupOrientation;
}

const GROUP_BASE = "inline-flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10";

const GROUP_ORIENTATIONS: Readonly<Record<ButtonGroupOrientation, string>> = {
  horizontal:
    "flex-row [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
  vertical:
    "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
};

function ButtonGroup({ className, orientation = "horizontal", ...props }: ButtonGroupProps): JSX.Element {
  return (
    <div
      className={cn(GROUP_BASE, GROUP_ORIENTATIONS[orientation], className)}
      data-orientation={orientation}
      data-slot="button-group"
      role="group"
      {...props}
    />
  );
}

function ButtonGroupText({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border border-input bg-muted px-2.5 text-sm font-medium text-muted-foreground shadow-xs",
        className,
      )}
      data-slot="button-group-text"
      {...props}
    />
  );
}

function ButtonGroupSeparator({ className, orientation = "vertical", ...props }: SeparatorProps): JSX.Element {
  return (
    <Separator
      className={cn("bg-input", className)}
      data-slot="button-group-separator"
      orientation={orientation}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText };
export type { ButtonGroupOrientation, ButtonGroupProps };
