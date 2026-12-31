import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type TextareaProps = ComponentProps<"textarea">;

const TEXTAREA_BASE =
  "flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function Textarea({ className, ...props }: TextareaProps): JSX.Element {
  return <textarea className={cn(TEXTAREA_BASE, className)} data-slot="textarea" {...props} />;
}

export { Textarea };
export type { TextareaProps };
