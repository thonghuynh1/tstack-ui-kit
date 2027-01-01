import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type LabelProps = ComponentProps<"label">;

const LABEL_BASE =
  "inline-flex items-center gap-2 text-sm leading-none font-medium text-foreground select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50";

function Label({ className, ...props }: LabelProps): JSX.Element {
  return <label className={cn(LABEL_BASE, className)} data-slot="label" {...props} />;
}

export { Label };
export type { LabelProps };
