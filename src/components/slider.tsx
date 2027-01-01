import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const DEFAULT_STEP = 1;

interface SliderProps extends Omit<ComponentProps<"input">, "onChange" | "type" | "value"> {
  readonly max?: number;
  readonly min?: number;
  readonly onValueChange: (value: number) => void;
  readonly step?: number;
  readonly value: number;
}

const SLIDER_BASE =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-[var(--surface-raised)] [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-[var(--surface-raised)]";

function Slider({
  className,
  max = DEFAULT_MAX,
  min = DEFAULT_MIN,
  onValueChange,
  step = DEFAULT_STEP,
  value,
  ...props
}: SliderProps): JSX.Element {
  return (
    <input
      className={cn(SLIDER_BASE, className)}
      data-slot="slider"
      max={max}
      min={min}
      onChange={(event) => {
        onValueChange(Number(event.target.value));
      }}
      step={step}
      type="range"
      value={value}
      {...props}
    />
  );
}

export { Slider };
export type { SliderProps };
