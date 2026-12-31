import type { ComponentProps, JSX } from "react";
import { Textarea as UiSdkTextarea } from "@ui-sdk/react/textarea";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/props.ts";
import { textValueOptions } from "../lib/text-control.ts";

type TextareaProps = ComponentProps<"textarea">;

const TEXTAREA_BASE =
  "flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function renderWithSubmit(onSubmit: TextareaProps["onSubmit"]): {
  readonly render?: JSX.Element;
} {
  if (!onSubmit) {
    return {};
  }
  return { render: <textarea onSubmit={onSubmit} /> };
}

function Textarea({ className, defaultValue, onSubmit, value, ...props }: TextareaProps): JSX.Element {
  return (
    <UiSdkTextarea
      className={cn(TEXTAREA_BASE, className)}
      data-slot="textarea"
      {...definedProps(props)}
      {...textValueOptions(value, defaultValue)}
      {...renderWithSubmit(onSubmit)}
    />
  );
}

export { Textarea };
export type { TextareaProps };
