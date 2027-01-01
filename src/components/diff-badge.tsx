import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type DiffStatus = "added" | "removed" | "modified" | "moved";

interface DiffBadgeProps extends ComponentProps<"span"> {
  readonly label?: string;
  readonly status: DiffStatus;
}

interface DeltaCountersProps extends ComponentProps<"span"> {
  readonly added?: number;
  readonly modified?: number;
  readonly moved?: number;
  readonly removed?: number;
}

const ZERO = 0;

const DIFF_META: Readonly<
  Record<DiffStatus, { readonly defaultLabel: string; readonly glyph: string; readonly style: string }>
> = {
  added: {
    defaultLabel: "Added",
    glyph: "+",
    style: "text-[color:var(--added)]",
  },
  modified: {
    defaultLabel: "Modified",
    glyph: "~",
    style: "text-[color:var(--modified)]",
  },
  moved: {
    defaultLabel: "Moved",
    glyph: "→",
    style: "text-[color:var(--moved)]",
  },
  removed: {
    defaultLabel: "Removed",
    glyph: "−",
    style: "text-[color:var(--removed)]",
  },
};

function DiffBadge({ className, label, status, ...props }: DiffBadgeProps): JSX.Element {
  const meta = DIFF_META[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-xs font-medium", meta.style, className)}
      data-slot="diff-badge"
      data-status={status}
      {...props}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] leading-none font-bold"
      >
        {meta.glyph}
      </span>
      <span>{label ?? meta.defaultLabel}</span>
    </span>
  );
}

function DeltaPart({
  colorClass,
  count,
  prefix,
}: {
  readonly colorClass: string;
  readonly count: number | undefined;
  readonly prefix: string;
}): JSX.Element | null {
  if (typeof count !== "number" || count <= ZERO) {
    return null;
  }
  return (
    <span className={cn("font-mono font-medium tabular-nums", colorClass)}>
      {prefix}
      {String(count)}
    </span>
  );
}

function DeltaCounters({ added, className, modified, moved, removed, ...props }: DeltaCountersProps): JSX.Element {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", className)} data-slot="delta-counters" {...props}>
      <DeltaPart colorClass="text-[color:var(--added)]" count={added} prefix="+" />
      <DeltaPart colorClass="text-[color:var(--removed)]" count={removed} prefix="−" />
      <DeltaPart colorClass="text-[color:var(--modified)]" count={modified} prefix="~" />
      <DeltaPart colorClass="text-[color:var(--moved)]" count={moved} prefix="→" />
    </span>
  );
}

export { DeltaCounters, DiffBadge };
export type { DeltaCountersProps, DiffBadgeProps, DiffStatus };
