import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type EmptyStateSize = "default" | "sm";

interface EmptyStateProps extends ComponentProps<"div"> {
  readonly size?: EmptyStateSize;
}

const EMPTY_SIZE_CLASSES: Readonly<Record<EmptyStateSize, string>> = {
  default: "gap-3 px-6 py-10",
  sm: "gap-2 px-4 py-6",
};

function EmptyState({ className, size = "default", ...props }: EmptyStateProps): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[var(--surface-subtle)]/65 text-center",
        EMPTY_SIZE_CLASSES[size],
        className,
      )}
      data-size={size}
      data-slot="empty-state"
      {...props}
    />
  );
}

function EmptyStateIcon({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-[var(--shadow-card)]",
        className,
      )}
      data-slot="empty-state-icon"
      {...props}
    />
  );
}

function EmptyStateTitle({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div className={cn("text-sm font-semibold text-foreground", className)} data-slot="empty-state-title" {...props} />
  );
}

function EmptyStateDescription({ className, ...props }: ComponentProps<"p">): JSX.Element {
  return (
    <p
      className={cn("max-w-md text-xs leading-relaxed text-muted-foreground", className)}
      data-slot="empty-state-description"
      {...props}
    />
  );
}

function EmptyStateAction({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("mt-1 flex items-center gap-2", className)} data-slot="empty-state-action" {...props} />;
}

export { EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle };
export type { EmptyStateProps, EmptyStateSize };
