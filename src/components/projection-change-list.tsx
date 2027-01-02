import type { ComponentProps, JSX, ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.tsx";
import { cn } from "../lib/cn.ts";
import { useState } from "react";

type ProjectionChangeKind = "added" | "removed" | "modified" | "neutral";
type ProjectionDiffLineKind = "added" | "removed" | "context";

interface ProjectionDiffCodeLine {
  readonly kind: ProjectionDiffLineKind;
  readonly text: string;
}

interface ProjectionDiffSpec {
  readonly commit?: string;
  readonly file: string;
  readonly lines: readonly ProjectionDiffCodeLine[];
  readonly title: string;
}

interface ProjectionChangeItem {
  readonly diff?: ProjectionDiffSpec;
  readonly itemKey?: string;
  readonly kind: ProjectionChangeKind;
  readonly onClick?: () => void;
  readonly tag?: string;
  readonly text: string;
}

interface ProjectionDiffPopoverProps {
  readonly align?: "start" | "center" | "end";
  readonly children?: ReactNode;
  readonly className?: string;
  readonly contentClassName?: string;
  readonly diff: ProjectionDiffSpec;
  readonly triggerClassName?: string;
}

interface ProjectionChangeListProps extends ComponentProps<"div"> {
  readonly defaultExpanded?: boolean;
  readonly hiddenCount?: number;
  readonly items: readonly ProjectionChangeItem[];
  readonly maxVisible?: number;
  readonly onExpandHidden?: () => void;
}

const ZERO = 0;

const CHANGE_ROW_CLASSES: Readonly<Record<ProjectionChangeKind, string>> = {
  added: "bg-[var(--added-muted)]/75 text-foreground",
  modified: "bg-[var(--modified-muted)]/65 text-foreground",
  neutral: "bg-transparent text-foreground",
  removed: "bg-[var(--removed-muted)] text-foreground line-through decoration-[color:var(--removed)]",
};

const CHANGE_TAG_CLASSES: Readonly<Record<ProjectionChangeKind, string>> = {
  added: "bg-[var(--added-muted)] text-[color:var(--added)] border-[color:var(--added-border)]/50",
  modified: "bg-[var(--modified-muted)] text-[color:var(--modified)] border-[color:var(--modified-border)]/50",
  neutral: "bg-[var(--surface-subtle)] text-muted-foreground border-border",
  removed: "bg-[var(--removed-muted)] text-[color:var(--removed)] border-[color:var(--removed-border)]",
};

const DIFF_CODE_ROW_CLASSES: Readonly<Record<ProjectionDiffLineKind, string>> = {
  added: "bg-[var(--added-muted)]/75 text-foreground",
  context: "bg-transparent text-muted-foreground",
  removed: "bg-[var(--removed-muted)] text-foreground line-through decoration-[color:var(--removed)]",
};

const DIFF_CODE_PREFIX: Readonly<Record<ProjectionDiffLineKind, string>> = {
  added: "+",
  context: " ",
  removed: "−",
};

const DIFF_CODE_PREFIX_CLASS: Readonly<Record<ProjectionDiffLineKind, string>> = {
  added: "text-[color:var(--added)] font-bold",
  context: "text-muted-foreground",
  removed: "text-[color:var(--removed)] font-bold",
};

function formatDiffSubtitle(diff: ProjectionDiffSpec): string {
  if (typeof diff.commit === "string" && diff.commit.length > ZERO) {
    return `${diff.commit} · ${diff.file}`;
  }
  return diff.file;
}

function renderDiffCodeRow(codeLine: ProjectionDiffCodeLine, index: number): JSX.Element {
  return (
    <div
      className={cn(
        "flex items-start gap-2 px-2 py-0.5 font-mono text-[11px] leading-snug",
        DIFF_CODE_ROW_CLASSES[codeLine.kind],
      )}
      data-diff-line-kind={codeLine.kind}
      key={`${codeLine.kind}-${String(index)}`}
    >
      <span className={cn("w-3 shrink-0 select-none", DIFF_CODE_PREFIX_CLASS[codeLine.kind])}>
        {DIFF_CODE_PREFIX[codeLine.kind]}
      </span>
      <span className="min-w-0 whitespace-pre-wrap break-all">{codeLine.text}</span>
    </div>
  );
}

function ProjectionDiffPopover({
  align = "start",
  children,
  className,
  contentClassName,
  diff,
  triggerClassName,
}: ProjectionDiffPopoverProps): JSX.Element {
  return (
    <Popover className={cn(className)}>
      <PopoverTrigger className={triggerClassName} data-slot="projection-diff-trigger">
        {children ?? "diff"}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn("w-[min(560px,85vw)] p-3", contentClassName)}
        data-slot="projection-diff-popover"
      >
        <PopoverHeader className="mb-2">
          <PopoverTitle className="font-mono text-xs font-bold">{diff.title}</PopoverTitle>
          <PopoverDescription className="font-mono text-[11px]">{formatDiffSubtitle(diff)}</PopoverDescription>
        </PopoverHeader>
        <div
          className="max-h-80 overflow-auto rounded-md border border-border bg-[var(--surface-subtle)] py-1"
          data-slot="projection-diff-lines"
        >
          {diff.lines.map((codeLine, idx) => renderDiffCodeRow(codeLine, idx))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function renderChangeTag(tag: string | undefined, kind: ProjectionChangeKind): JSX.Element | null {
  if (typeof tag !== "string" || tag.length === ZERO) {
    return null;
  }
  return (
    <span
      className={cn(
        "shrink-0 rounded border px-1 py-0.5 text-[10px] font-semibold no-underline",
        CHANGE_TAG_CLASSES[kind],
      )}
    >
      {tag}
    </span>
  );
}

function renderChangeBody(item: ProjectionChangeItem): JSX.Element {
  return (
    <>
      {renderChangeTag(item.tag, item.kind)}
      <span className="min-w-0 flex-1 break-words leading-snug">{item.text}</span>
    </>
  );
}

function renderChangeRow(item: ProjectionChangeItem, index: number): JSX.Element {
  const rowKey = item.itemKey ?? `${item.kind}-${String(index)}`;
  const body = renderChangeBody(item);
  if (item.diff) {
    return (
      <div data-change-kind={item.kind} data-slot="projection-change-row" key={rowKey}>
        <ProjectionDiffPopover
          className="block w-full"
          diff={item.diff}
          triggerClassName={cn(
            "flex h-auto w-full cursor-pointer items-start gap-1.5 rounded-none border-0 px-2.5 py-1.5 text-left font-mono text-[11px] font-normal shadow-none transition hover:bg-transparent hover:brightness-95",
            CHANGE_ROW_CLASSES[item.kind],
          )}
        >
          {body}
          <span className="shrink-0 text-[10px] text-muted-foreground no-underline">diff</span>
        </ProjectionDiffPopover>
      </div>
    );
  }
  if (item.onClick) {
    return (
      <button
        className={cn(
          "flex w-full cursor-pointer items-start gap-1.5 px-2.5 py-1.5 text-left transition hover:brightness-95",
          CHANGE_ROW_CLASSES[item.kind],
        )}
        data-change-kind={item.kind}
        data-slot="projection-change-row"
        key={rowKey}
        onClick={item.onClick}
        type="button"
      >
        {body}
        <span className="shrink-0 text-[10px] text-muted-foreground no-underline">diff</span>
      </button>
    );
  }
  return (
    <div
      className={cn("flex items-start gap-1.5 px-2.5 py-1.5", CHANGE_ROW_CLASSES[item.kind])}
      data-change-kind={item.kind}
      data-slot="projection-change-row"
      key={rowKey}
    >
      {body}
    </div>
  );
}

function resolveFoldState(options: {
  readonly expanded: boolean;
  readonly items: readonly ProjectionChangeItem[];
  readonly maxVisible: number | undefined;
}): {
  readonly canCollapse: boolean;
  readonly localHidden: number;
  readonly visibleItems: readonly ProjectionChangeItem[];
} {
  const { expanded, items, maxVisible } = options;
  if (typeof maxVisible !== "number" || maxVisible < ZERO || items.length <= maxVisible) {
    return { canCollapse: false, localHidden: ZERO, visibleItems: items };
  }
  if (expanded) {
    return { canCollapse: true, localHidden: ZERO, visibleItems: items };
  }
  return {
    canCollapse: false,
    localHidden: items.length - maxVisible,
    visibleItems: items.slice(ZERO, maxVisible),
  };
}

function renderExternalFoldRow(hiddenCount: number, onExpandHidden: (() => void) | undefined): JSX.Element {
  const label = `+ ${String(hiddenCount)} more`;
  if (onExpandHidden) {
    return (
      <button
        className="w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground"
        data-slot="projection-change-fold"
        onClick={onExpandHidden}
        type="button"
      >
        {label}
      </button>
    );
  }
  return (
    <div
      className="bg-[var(--surface-subtle)]/60 px-2.5 py-1 font-mono text-[10.5px] text-muted-foreground"
      data-slot="projection-change-fold"
    >
      {label}
    </div>
  );
}

function renderCollapseButton(onCollapse: () => void): JSX.Element {
  return (
    <button
      className="w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground"
      data-slot="projection-change-fold"
      onClick={onCollapse}
      type="button"
    >
      Show less
    </button>
  );
}

function renderExpandedFooter(
  externalHidden: number,
  onExpandHidden: (() => void) | undefined,
  onCollapse: () => void,
): JSX.Element {
  if (externalHidden > ZERO) {
    return (
      <>
        {renderExternalFoldRow(externalHidden, onExpandHidden)}
        {renderCollapseButton(onCollapse)}
      </>
    );
  }
  return renderCollapseButton(onCollapse);
}

function renderFoldFooter(options: {
  readonly canCollapse: boolean;
  readonly hiddenCount: number;
  readonly localHidden: number;
  readonly onCollapse: () => void;
  readonly onExpandHidden: (() => void) | undefined;
  readonly onExpandLocal: () => void;
}): JSX.Element | null {
  const externalHidden = Math.max(ZERO, options.hiddenCount);
  if (options.localHidden > ZERO) {
    return (
      <button
        className="w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground"
        data-slot="projection-change-fold"
        onClick={options.onExpandLocal}
        type="button"
      >
        {`+ ${String(options.localHidden + externalHidden)} more`}
      </button>
    );
  }
  if (options.canCollapse) {
    return renderExpandedFooter(externalHidden, options.onExpandHidden, options.onCollapse);
  }
  if (externalHidden > ZERO) {
    return renderExternalFoldRow(externalHidden, options.onExpandHidden);
  }
  return null;
}

function ProjectionChangeList({
  className,
  defaultExpanded = false,
  hiddenCount = ZERO,
  items,
  maxVisible,
  onExpandHidden,
  ...props
}: ProjectionChangeListProps): JSX.Element | null {
  const [expanded, setExpanded] = useState(defaultExpanded);
  if (items.length === ZERO && hiddenCount <= ZERO) {
    return null;
  }
  const fold = resolveFoldState({ expanded, items, maxVisible });
  return (
    <div
      className={cn("flex flex-col divide-y divide-border/50 font-mono text-[11px]", className)}
      data-slot="projection-change-list"
      {...props}
    >
      {fold.visibleItems.map((item, index) => renderChangeRow(item, index))}
      {renderFoldFooter({
        canCollapse: fold.canCollapse,
        hiddenCount,
        localHidden: fold.localHidden,
        onCollapse: () => {
          setExpanded(false);
        },
        onExpandHidden,
        onExpandLocal: () => {
          setExpanded(true);
        },
      })}
    </div>
  );
}

export { ProjectionChangeList, ProjectionDiffPopover };
export type {
  ProjectionChangeItem,
  ProjectionChangeKind,
  ProjectionChangeListProps,
  ProjectionDiffCodeLine,
  ProjectionDiffLineKind,
  ProjectionDiffPopoverProps,
  ProjectionDiffSpec,
};
