import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type AlertVariant = "default" | "destructive" | "success" | "warning" | "info";

interface AlertProps extends ComponentProps<"div"> {
  readonly variant?: AlertVariant;
}

const ALERT_BASE =
  "relative grid w-full gap-1 rounded-lg border px-4 py-3 text-left text-sm shadow-[var(--shadow-card)]";

const ALERT_VARIANTS: Readonly<Record<AlertVariant, string>> = {
  default: "border-border bg-card text-card-foreground",
  destructive: "border-[color:var(--removed-border)] bg-[var(--removed-muted)] text-[color:var(--removed)]",
  info: "border-[color:var(--blue-border)] bg-[var(--blue-bg)] text-[color:var(--blue)]",
  success: "border-[color:var(--added-border)] bg-[var(--added-muted)] text-[color:var(--added)]",
  warning: "border-[color:var(--modified-border)] bg-[var(--modified-muted)] text-[color:var(--modified)]",
};

function Alert({ className, variant = "default", ...props }: AlertProps): JSX.Element {
  return (
    <div
      className={cn(ALERT_BASE, ALERT_VARIANTS[variant], className)}
      data-slot="alert"
      data-variant={variant}
      role="alert"
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("font-medium tracking-tight", className)} data-slot="alert-title" {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn("text-sm opacity-90 [&_p:not(:last-child)]:mb-2", className)}
      data-slot="alert-description"
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("absolute top-2.5 right-3", className)} data-slot="alert-action" {...props} />;
}

export { Alert, AlertAction, AlertDescription, AlertTitle };
export type { AlertProps, AlertVariant };
