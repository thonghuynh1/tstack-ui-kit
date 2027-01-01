import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type BadgeVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info" | "moved";

interface BadgeProps extends ComponentProps<"span"> {
  readonly variant?: BadgeVariant;
}

const BADGE_BASE = "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";

const BADGE_VARIANTS: Readonly<Record<BadgeVariant, string>> = {
  default: "border-transparent bg-primary text-primary-foreground",
  destructive: "border-[color:var(--red-border)] bg-[color:var(--red-bg)] text-[color:var(--red)]",
  info: "border-[color:var(--blue-border)] bg-[color:var(--blue-bg)] text-[color:var(--blue)]",
  moved: "border-[color:var(--moved-border)] bg-[color:var(--moved-bg)] text-[color:var(--moved)]",
  outline: "border-border text-foreground",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  success: "border-[color:var(--green-border)] bg-[color:var(--green-bg)] text-[color:var(--green)]",
  warning: "border-[color:var(--amber-border)] bg-[color:var(--amber-bg)] text-[color:var(--amber)]",
};

function Badge({ className, variant = "default", ...props }: BadgeProps): JSX.Element {
  return (
    <span
      className={cn(BADGE_BASE, BADGE_VARIANTS[variant], className)}
      data-slot="badge"
      data-variant={variant}
      {...props}
    />
  );
}

export { Badge };
export type { BadgeProps, BadgeVariant };
