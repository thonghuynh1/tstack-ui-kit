import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type SeparatorOrientation = "horizontal" | "vertical";

interface SeparatorProps extends ComponentProps<"div"> {
  readonly decorative?: boolean;
  readonly orientation?: SeparatorOrientation;
}

const ORIENTATION_CLASSES: Readonly<Record<SeparatorOrientation, string>> = {
  horizontal: "h-px w-full",
  vertical: "w-px self-stretch",
};

function separatorRoleProps(options: { readonly decorative: boolean; readonly orientation: SeparatorOrientation }): {
  readonly "aria-orientation"?: SeparatorOrientation;
  readonly role: "none" | "separator";
} {
  if (options.decorative) {
    return { role: "none" };
  }
  return { "aria-orientation": options.orientation, role: "separator" };
}

function Separator({
  className,
  decorative = true,
  orientation = "horizontal",
  ...props
}: SeparatorProps): JSX.Element {
  return (
    <div
      className={cn("shrink-0 bg-border", ORIENTATION_CLASSES[orientation], className)}
      data-orientation={orientation}
      data-slot="separator"
      {...separatorRoleProps({ decorative, orientation })}
      {...props}
    />
  );
}

export { Separator };
export type { SeparatorOrientation, SeparatorProps };
