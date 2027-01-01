import type { ComponentProps, JSX, ReactNode } from "react";
import type { DiffStatus } from "./diff-badge.tsx";
import { cn } from "../lib/cn.ts";

type ProjectionEntityStatus = "neutral" | DiffStatus;

interface ProjectionEntityProps extends ComponentProps<"div"> {
  readonly children?: ReactNode;
  readonly footer?: ReactNode;
  readonly headerAction?: ReactNode;
  readonly status?: ProjectionEntityStatus;
  readonly subtitle?: string;
  readonly title: string;
}

const ENTITY_BORDER_CLASSES: Readonly<Record<ProjectionEntityStatus, string>> = {
  added: "border-[color:var(--added-border)]",
  modified: "border-[color:var(--modified-border)]",
  moved: "border-[color:var(--moved-border)]",
  neutral: "border-border",
  removed: "border-dashed border-[color:var(--removed-border)]",
};

const ENTITY_FOOTER_CLASSES: Readonly<Record<ProjectionEntityStatus, string>> = {
  added: "border-t border-[color:var(--added-border)]/40 bg-[var(--added-muted)] text-[color:var(--added)]",
  modified: "border-t border-[color:var(--modified-border)]/40 bg-[var(--modified-muted)] text-[color:var(--modified)]",
  moved: "border-t border-[color:var(--moved-border)]/40 bg-[var(--moved-muted)] text-[color:var(--moved)]",
  neutral: "border-t border-border bg-[var(--surface-subtle)] text-muted-foreground",
  removed: "border-t border-[color:var(--removed-border)]/40 bg-[var(--removed-muted)] text-[color:var(--removed)]",
};

function ProjectionFrame({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-border bg-[var(--surface-canvas)] text-foreground shadow-[var(--shadow-card)]",
        className,
      )}
      data-slot="projection-frame"
      {...props}
    />
  );
}

function ProjectionToolbar({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[var(--surface-canvas)] px-3 py-2",
        className,
      )}
      data-slot="projection-toolbar"
      {...props}
    />
  );
}

function ProjectionCanvas({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return <div className={cn("flex-1 overflow-auto p-4", className)} data-slot="projection-canvas" {...props} />;
}

function ProjectionLegend({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div className="flex justify-center px-3 pb-3">
      <div
        className={cn(
          "inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-[var(--surface-raised)]/95 px-3 py-1.5 text-xs text-muted-foreground shadow-[var(--shadow-card)]",
          className,
        )}
        data-slot="projection-legend"
        {...props}
      />
    </div>
  );
}

function EntitySubtitle({ subtitle }: { readonly subtitle: string | null }): JSX.Element | null {
  if (subtitle === null) {
    return null;
  }
  return <span className="font-mono text-[11px] text-muted-foreground">{subtitle}</span>;
}

function EntityFooter({
  footer,
  status,
}: {
  readonly footer: ReactNode;
  readonly status: ProjectionEntityStatus;
}): JSX.Element | null {
  if (footer === null || footer === false || footer === "") {
    return null;
  }
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium",
        ENTITY_FOOTER_CLASSES[status],
      )}
    >
      {footer}
    </div>
  );
}

function ProjectionEntity({
  children,
  className,
  footer,
  headerAction,
  status = "neutral",
  subtitle,
  title,
  ...props
}: ProjectionEntityProps): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border bg-[var(--surface-raised)] shadow-[var(--shadow-card)]",
        ENTITY_BORDER_CLASSES[status],
        className,
      )}
      data-slot="projection-entity"
      data-status={status}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-[var(--surface-header)]/55 px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-2">
          <span className="truncate text-xs font-semibold text-foreground">{title}</span>
          <EntitySubtitle subtitle={subtitle ?? null} />
        </div>
        {headerAction}
      </div>
      {children}
      <EntityFooter footer={footer ?? null} status={status} />
    </div>
  );
}

export { ProjectionCanvas, ProjectionEntity, ProjectionFrame, ProjectionLegend, ProjectionToolbar };
export type { ProjectionEntityProps, ProjectionEntityStatus };
