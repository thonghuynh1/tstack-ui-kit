import type { ComponentProps, JSX } from "react";
import { Input as UiSdkInput } from "@ui-sdk/react/input";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/props.ts";
import { textValueOptions } from "../lib/text-control.ts";

type InputProps = ComponentProps<"input">;

const INPUT_BASE =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function Input({ className, defaultValue, type = "text", value, ...props }: InputProps): JSX.Element {
  return (
    <UiSdkInput
      className={cn(INPUT_BASE, className)}
      data-slot="input"
      type={type}
      {...definedProps(props)}
      {...textValueOptions(value, defaultValue)}
    />
  );
}

export { Input };
export type { InputProps };
