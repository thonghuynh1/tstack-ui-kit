import type { CSSProperties, ComponentProps, JSX, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { createContext, useContext, useRef, useState } from "react";
import { cn } from "../lib/cn.ts";

type ResizableOrientation = "horizontal" | "vertical";
type ResizablePanelSlot = "primary" | "secondary";
type ResizableStyle = CSSProperties & { readonly "--resizable-size": string };

interface ResizableContextValue {
  readonly defaultSize: number;
  readonly dragging: boolean;
  readonly maxSize: number;
  readonly minSize: number;
  readonly orientation: ResizableOrientation;
  readonly setDragging: (next: boolean) => void;
  readonly setSize: (next: number) => void;
  readonly size: number;
  readonly updateFromPointer: (clientX: number, clientY: number) => void;
}

interface ResizableProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultSize?: number;
  readonly maxSize?: number;
  readonly minSize?: number;
  readonly onValueChange?: (size: number) => void;
  readonly orientation?: ResizableOrientation;
  readonly value?: number;
}

interface ResizablePanelProps extends ComponentProps<"div"> {
  readonly panel?: ResizablePanelSlot;
}

interface ResizableHandleProps extends ComponentProps<"div"> {
  readonly step?: number;
}

const DEFAULT_SIZE = 50;
const DEFAULT_MIN = 20;
const DEFAULT_MAX = 80;
const DEFAULT_KEY_STEP = 5;
const PERCENT_SCALE = 100;
const ZERO = 0;

const ResizableContext = createContext<ResizableContextValue | null>(null);

function useResizableContext(): ResizableContextValue {
  const ctx = useContext(ResizableContext);
  if (ctx === null) {
    throw new Error("Resizable subcomponents must be rendered inside <Resizable>");
  }
  return ctx;
}

function clampSize(value: number, minSize: number, maxSize: number): number {
  if (value < minSize) {
    return minSize;
  }
  if (value > maxSize) {
    return maxSize;
  }
  return Math.round(value);
}

function resolveSize(controlled: number | undefined, uncontrolled: number): number {
  if (typeof controlled === "number") {
    return controlled;
  }
  return uncontrolled;
}

function containerDirectionClass(orientation: ResizableOrientation): string {
  if (orientation === "vertical") {
    return "flex-col";
  }
  return "flex-row";
}

function computePointerPercent(options: {
  readonly clientX: number;
  readonly clientY: number;
  readonly orientation: ResizableOrientation;
  readonly rect: DOMRect;
}): number | null {
  const { clientX, clientY, orientation, rect } = options;
  if (orientation === "vertical") {
    if (rect.height <= ZERO) {
      return null;
    }
    return ((clientY - rect.top) / rect.height) * PERCENT_SCALE;
  }
  if (rect.width <= ZERO) {
    return null;
  }
  return ((clientX - rect.left) / rect.width) * PERCENT_SCALE;
}

function buildSizeStyle(size: number, style: CSSProperties | undefined): ResizableStyle {
  return {
    ...style,
    "--resizable-size": `${String(size)}%`,
  };
}

function readPointerNextSize(
  container: HTMLDivElement | null,
  orientation: ResizableOrientation,
  coords: readonly [number, number],
): number | null {
  if (container === null) {
    return null;
  }
  const [clientX, clientY] = coords;
  return computePointerPercent({
    clientX,
    clientY,
    orientation,
    rect: container.getBoundingClientRect(),
  });
}

function useResizableController(options: {
  readonly controlledValue: number | undefined;
  readonly defaultSize: number;
  readonly maxSize: number;
  readonly minSize: number;
  readonly onValueChange: ((size: number) => void) | undefined;
  readonly orientation: ResizableOrientation;
}): {
  readonly containerRef: { readonly current: HTMLDivElement | null };
  readonly ctx: ResizableContextValue;
} {
  const { controlledValue, defaultSize, maxSize, minSize, onValueChange, orientation } = options;
  const containerRef = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(() => clampSize(defaultSize, minSize, maxSize));
  const [dragging, setDragging] = useState(false);
  const size = clampSize(resolveSize(controlledValue, uncontrolled), minSize, maxSize);

  function setSize(next: number): void {
    const clamped = clampSize(next, minSize, maxSize);
    if (typeof controlledValue !== "number") {
      setUncontrolled(clamped);
    }
    if (onValueChange) {
      onValueChange(clamped);
    }
  }

  function updateFromPointer(clientX: number, clientY: number): void {
    const percent = readPointerNextSize(containerRef.current, orientation, [clientX, clientY]);
    if (percent !== null) {
      setSize(percent);
    }
  }

  return {
    containerRef,
    ctx: {
      defaultSize: clampSize(defaultSize, minSize, maxSize),
      dragging,
      maxSize,
      minSize,
      orientation,
      setDragging,
      setSize,
      size,
      updateFromPointer,
    },
  };
}

function Resizable({
  children,
  className,
  defaultSize = DEFAULT_SIZE,
  maxSize = DEFAULT_MAX,
  minSize = DEFAULT_MIN,
  onValueChange,
  orientation = "horizontal",
  style,
  value: controlledValue,
  ...props
}: ResizableProps): JSX.Element {
  const { containerRef, ctx } = useResizableController({
    controlledValue,
    defaultSize,
    maxSize,
    minSize,
    onValueChange,
    orientation,
  });

  return (
    <ResizableContext value={ctx}>
      <div
        className={cn("flex min-h-0 min-w-0", containerDirectionClass(orientation), className)}
        data-dragging={String(ctx.dragging)}
        data-orientation={orientation}
        data-slot="resizable"
        ref={containerRef}
        style={buildSizeStyle(ctx.size, style)}
        {...props}
      >
        {children}
      </div>
    </ResizableContext>
  );
}

function panelSlotClass(panel: ResizablePanelSlot): string {
  if (panel === "primary") {
    return "shrink-0 basis-[var(--resizable-size)]";
  }
  return "flex-1";
}

function ResizablePanel({ className, panel = "secondary", ...props }: ResizablePanelProps): JSX.Element {
  return (
    <div
      className={cn("flex min-h-0 min-w-0 flex-col", panelSlotClass(panel), className)}
      data-panel={panel}
      data-slot="resizable-panel"
      {...props}
    />
  );
}

function handleLayoutClass(orientation: ResizableOrientation): string {
  if (orientation === "vertical") {
    return "h-3 w-full cursor-row-resize flex-row";
  }
  return "w-3 h-auto cursor-col-resize flex-col";
}

function gripShapeClass(orientation: ResizableOrientation): string {
  if (orientation === "vertical") {
    return "h-1 w-10";
  }
  return "h-10 w-1";
}

function gripBarClass(orientation: ResizableOrientation, dragging: boolean): string {
  const shape = gripShapeClass(orientation);
  if (dragging) {
    return cn("rounded-full bg-[var(--lens)] transition-colors", shape);
  }
  return cn(
    "rounded-full bg-border transition-colors group-hover/handle:bg-[var(--border-strong)] group-focus-visible/handle:bg-[var(--lens)]",
    shape,
  );
}

function directionalKeys(orientation: ResizableOrientation): readonly [string, string] {
  if (orientation === "vertical") {
    return ["ArrowUp", "ArrowDown"];
  }
  return ["ArrowLeft", "ArrowRight"];
}

function computeNextKeySize(key: string, ctx: ResizableContextValue, step: number): number | null {
  const [decKey, incKey] = directionalKeys(ctx.orientation);
  if (key === decKey) {
    return ctx.size - step;
  }
  if (key === incKey) {
    return ctx.size + step;
  }
  if (key === "Home") {
    return ctx.minSize;
  }
  if (key === "End") {
    return ctx.maxSize;
  }
  return null;
}

function captureHandlePointer(event: PointerEvent<HTMLDivElement>): void {
  if (typeof event.currentTarget.setPointerCapture === "function") {
    event.currentTarget.setPointerCapture(event.pointerId);
  }
}

function releaseHandlePointer(event: PointerEvent<HTMLDivElement>): void {
  if (
    typeof event.currentTarget.releasePointerCapture === "function" &&
    event.currentTarget.hasPointerCapture(event.pointerId)
  ) {
    event.currentTarget.releasePointerCapture(event.pointerId);
  }
}

function invokeIfDefined<EventType>(event: EventType, handler: ((evt: EventType) => void) | undefined): void {
  if (handler) {
    handler(event);
  }
}

function handlePointerStart(
  event: PointerEvent<HTMLDivElement>,
  ctx: ResizableContextValue,
  userHandler: ((evt: PointerEvent<HTMLDivElement>) => void) | undefined,
): void {
  event.preventDefault();
  ctx.setDragging(true);
  captureHandlePointer(event);
  ctx.updateFromPointer(event.clientX, event.clientY);
  invokeIfDefined(event, userHandler);
}

function handlePointerDrag(
  event: PointerEvent<HTMLDivElement>,
  ctx: ResizableContextValue,
  userHandler: ((evt: PointerEvent<HTMLDivElement>) => void) | undefined,
): void {
  if (ctx.dragging) {
    ctx.updateFromPointer(event.clientX, event.clientY);
  }
  invokeIfDefined(event, userHandler);
}

function handlePointerEnd(
  event: PointerEvent<HTMLDivElement>,
  ctx: ResizableContextValue,
  userHandler: ((evt: PointerEvent<HTMLDivElement>) => void) | undefined,
): void {
  ctx.setDragging(false);
  releaseHandlePointer(event);
  invokeIfDefined(event, userHandler);
}

function handleSeparatorKeyDown(options: {
  readonly ctx: ResizableContextValue;
  readonly event: KeyboardEvent<HTMLDivElement>;
  readonly step: number;
  readonly userHandler: ((evt: KeyboardEvent<HTMLDivElement>) => void) | undefined;
}): void {
  const { ctx, event, step, userHandler } = options;
  const next = computeNextKeySize(event.key, ctx, step);
  if (next !== null) {
    event.preventDefault();
    ctx.setSize(next);
  }
  invokeIfDefined(event, userHandler);
}

function handleDoubleClickReset(
  event: MouseEvent<HTMLDivElement>,
  ctx: ResizableContextValue,
  userHandler: ((evt: MouseEvent<HTMLDivElement>) => void) | undefined,
): void {
  ctx.setSize(ctx.defaultSize);
  invokeIfDefined(event, userHandler);
}

function buildHandleEventProps(
  ctx: ResizableContextValue,
  step: number,
  props: ResizableHandleProps,
): Pick<
  ComponentProps<"div">,
  "onDoubleClick" | "onKeyDown" | "onPointerCancel" | "onPointerDown" | "onPointerMove" | "onPointerUp"
> {
  return {
    onDoubleClick(event): void {
      handleDoubleClickReset(event, ctx, props.onDoubleClick);
    },
    onKeyDown(event): void {
      handleSeparatorKeyDown({ ctx, event, step, userHandler: props.onKeyDown });
    },
    onPointerCancel(event): void {
      handlePointerEnd(event, ctx, props.onPointerCancel);
    },
    onPointerDown(event): void {
      handlePointerStart(event, ctx, props.onPointerDown);
    },
    onPointerMove(event): void {
      handlePointerDrag(event, ctx, props.onPointerMove);
    },
    onPointerUp(event): void {
      handlePointerEnd(event, ctx, props.onPointerUp);
    },
  };
}

function ResizableHandle(rawProps: ResizableHandleProps): JSX.Element {
  const {
    className,
    onDoubleClick: _dc,
    onKeyDown: _kd,
    onPointerCancel: _pc,
    onPointerDown: _pd,
    onPointerMove: _pm,
    onPointerUp: _pu,
    step = DEFAULT_KEY_STEP,
    ...rest
  } = rawProps;
  const ctx = useResizableContext();

  return (
    <div
      aria-label="Resize panels"
      aria-orientation={ctx.orientation}
      aria-valuemax={ctx.maxSize}
      aria-valuemin={ctx.minSize}
      aria-valuenow={ctx.size}
      className={cn(
        "group/handle flex shrink-0 touch-none items-center justify-center select-none outline-none focus-visible:ring-2 focus-visible:ring-ring",
        handleLayoutClass(ctx.orientation),
        className,
      )}
      data-dragging={String(ctx.dragging)}
      data-orientation={ctx.orientation}
      data-slot="resizable-handle"
      role="separator"
      tabIndex={ZERO}
      {...rest}
      {...buildHandleEventProps(ctx, step, rawProps)}
    >
      <span aria-hidden="true" className={gripBarClass(ctx.orientation, ctx.dragging)} />
    </div>
  );
}

export { Resizable, ResizableHandle, ResizablePanel };
export type { ResizableHandleProps, ResizableOrientation, ResizablePanelProps, ResizablePanelSlot, ResizableProps };
