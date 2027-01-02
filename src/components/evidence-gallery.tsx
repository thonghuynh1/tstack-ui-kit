import type { ComponentProps, JSX } from "react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.tsx";
import { Badge } from "./badge.tsx";
import { cn } from "../lib/cn.ts";

type EvidenceItemKind = "image" | "video" | "text";

const COLS_ONE = 1;
const COLS_TWO = 2;
const COLS_THREE = 3;
const COLS_FOUR = 4;
const ZERO = 0;

type EvidenceGalleryCols = typeof COLS_ONE | typeof COLS_TWO | typeof COLS_THREE | typeof COLS_FOUR;

interface EvidenceItem {
  readonly badge?: string;
  readonly caption?: string;
  readonly duration?: string;
  readonly kind: EvidenceItemKind;
  readonly label: string;
  readonly posterSrc?: string;
  readonly relPath?: string;
  readonly src?: string;
  readonly textPreview?: string;
}

interface EvidenceCardProps extends ComponentProps<"div"> {
  readonly item: EvidenceItem;
}

interface EvidenceGalleryProps extends ComponentProps<"div"> {
  readonly cols?: EvidenceGalleryCols;
  readonly items: readonly EvidenceItem[];
}

const GALLERY_COLS_CLASSES: Readonly<Record<EvidenceGalleryCols, string>> = {
  [COLS_FOUR]: "grid-cols-1 @[520px]:grid-cols-2 @[820px]:grid-cols-4",
  [COLS_ONE]: "grid-cols-1",
  [COLS_THREE]: "grid-cols-1 @[480px]:grid-cols-2 @[720px]:grid-cols-3",
  [COLS_TWO]: "grid-cols-1 @[520px]:grid-cols-2",
};

const KIND_LABELS: Readonly<Record<EvidenceItemKind, string>> = {
  image: "screenshot",
  text: "log capture",
  video: "recording",
};

function hasNonEmptyText(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > ZERO;
}

function renderOptionalBadge(badge: string | undefined): JSX.Element | null {
  if (!hasNonEmptyText(badge)) {
    return null;
  }
  return <Badge variant="success">{badge}</Badge>;
}

function renderDurationTag(duration: string | undefined): JSX.Element | null {
  if (!hasNonEmptyText(duration)) {
    return null;
  }
  return (
    <span className="rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">{duration}</span>
  );
}

function renderMissingPreview(duration?: string): JSX.Element {
  return (
    <div
      className="relative flex h-44 w-full items-center justify-center bg-slate-950 p-3 text-center"
      data-slot="evidence-missing-preview"
    >
      <span className="font-mono text-[11px] text-slate-400">No preview available</span>
      <div className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-1.5">
        {renderDurationTag(duration)}
      </div>
    </div>
  );
}

function renderImageBody(item: EvidenceItem): JSX.Element {
  if (!hasNonEmptyText(item.src)) {
    return renderMissingPreview();
  }
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-950 p-1.5">
      <img alt={item.label} className="max-h-full max-w-full rounded-sm object-contain" loading="lazy" src={item.src} />
      <span className="pointer-events-none absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white/90">
        zoom
      </span>
    </div>
  );
}

function renderVideoPosterOverlay(item: EvidenceItem): JSX.Element {
  if (!hasNonEmptyText(item.posterSrc)) {
    return renderMissingPreview(item.duration);
  }
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-950 p-1.5">
      <img
        alt={item.label}
        className="max-h-full max-w-full rounded-sm object-contain opacity-90"
        loading="lazy"
        src={item.posterSrc}
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/70 pl-0.5 text-sm text-white shadow-md">
          ▶
        </span>
      </div>
      <div className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-1.5">
        {renderDurationTag(item.duration)}
      </div>
    </div>
  );
}

function videoPosterProp(posterSrc: string | undefined): { readonly poster?: string } {
  if (hasNonEmptyText(posterSrc)) {
    return { poster: posterSrc };
  }
  return {};
}

function renderVideoBody(item: EvidenceItem): JSX.Element {
  if (hasNonEmptyText(item.src)) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-slate-950">
        <video
          className="max-h-full max-w-full"
          controls
          {...videoPosterProp(item.posterSrc)}
          preload="metadata"
          src={item.src}
        >
          <track kind="captions" />
        </video>
      </div>
    );
  }
  return renderVideoPosterOverlay(item);
}

function renderTextBody(item: EvidenceItem): JSX.Element {
  return (
    <pre className="m-0 h-44 w-full overflow-auto bg-slate-950 p-2.5 text-left font-mono text-[10.5px] leading-snug text-slate-100">
      {item.textPreview ?? ""}
    </pre>
  );
}

function renderEvidencePreview(item: EvidenceItem): JSX.Element {
  if (item.kind === "image") {
    return renderImageBody(item);
  }
  if (item.kind === "video") {
    return renderVideoBody(item);
  }
  return renderTextBody(item);
}

function resolveZoomMediaSrc(item: EvidenceItem): string | null {
  if (hasNonEmptyText(item.src)) {
    return item.src;
  }
  if (hasNonEmptyText(item.posterSrc)) {
    return item.posterSrc;
  }
  return null;
}

function renderZoomContent(item: EvidenceItem): JSX.Element {
  if (item.kind === "text") {
    return (
      <pre className="m-0 max-h-96 overflow-auto rounded-md border border-border bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
        {item.textPreview ?? ""}
      </pre>
    );
  }
  const mediaSrc = resolveZoomMediaSrc(item);
  if (mediaSrc === null) {
    return renderMissingPreview(item.duration);
  }
  return (
    <div className="overflow-hidden rounded-md border border-border bg-slate-950 p-2">
      <img alt={item.label} className="max-h-[65vh] w-full object-contain" src={mediaSrc} />
    </div>
  );
}

function renderPopoverRelPath(relPath: string | undefined): JSX.Element | null {
  if (!hasNonEmptyText(relPath)) {
    return null;
  }
  return <PopoverDescription className="font-mono text-[11px]">{relPath}</PopoverDescription>;
}

function hasMissingMedia(item: EvidenceItem): boolean {
  if (item.kind === "image") {
    return !hasNonEmptyText(item.src);
  }
  if (item.kind === "video") {
    return !hasNonEmptyText(item.src) && !hasNonEmptyText(item.posterSrc);
  }
  return false;
}

function renderInteractivePreview(item: EvidenceItem): JSX.Element {
  if (hasMissingMedia(item)) {
    return renderMissingPreview(item.duration);
  }
  if (item.kind === "video" && hasNonEmptyText(item.src)) {
    return renderVideoBody(item);
  }
  return (
    <Popover className="block w-full">
      <PopoverTrigger
        className="block h-auto w-full cursor-pointer rounded-none border-0 p-0 text-left shadow-none transition hover:bg-transparent hover:brightness-105"
        data-slot="evidence-preview-trigger"
      >
        {renderEvidencePreview(item)}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(720px,90vw)] p-3" data-slot="evidence-zoom-popover">
        <PopoverHeader className="mb-2">
          <PopoverTitle className="font-mono text-xs font-bold">{item.label}</PopoverTitle>
          {renderPopoverRelPath(item.relPath)}
        </PopoverHeader>
        {renderZoomContent(item)}
      </PopoverContent>
    </Popover>
  );
}

function renderCaption(caption: string | undefined): JSX.Element | null {
  if (!hasNonEmptyText(caption)) {
    return null;
  }
  return (
    <p className="m-0 border-t border-border/60 bg-[var(--surface-subtle)]/50 px-2.5 py-1.5 text-[11px] leading-snug text-foreground">
      {caption}
    </p>
  );
}

function renderRelPathFooter(relPath: string | undefined): JSX.Element | null {
  if (!hasNonEmptyText(relPath)) {
    return null;
  }
  return (
    <div
      className="border-t border-border/60 px-2.5 py-1 font-mono text-[10px] text-muted-foreground"
      data-slot="evidence-card-footer"
    >
      <span className="block truncate">{relPath}</span>
    </div>
  );
}

function EvidenceCard({ className, item, ...props }: EvidenceCardProps): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-[1.5px] border-border bg-[var(--surface-raised)] shadow-xs",
        className,
      )}
      data-evidence-kind={item.kind}
      data-slot="evidence-card"
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-[var(--surface-subtle)] px-2.5 py-1.5">
        <code className="min-w-0 truncate font-mono text-[11px] font-semibold text-foreground">{item.label}</code>
        <div className="flex shrink-0 items-center gap-1">
          {renderOptionalBadge(item.badge)}
          <Badge variant="outline">{KIND_LABELS[item.kind]}</Badge>
        </div>
      </div>
      {renderInteractivePreview(item)}
      {renderCaption(item.caption)}
      {renderRelPathFooter(item.relPath)}
    </div>
  );
}

function EvidenceGallery({ className, cols = COLS_THREE, items, ...props }: EvidenceGalleryProps): JSX.Element {
  return (
    <div className="@container" data-slot="evidence-gallery-container">
      <div className={cn("grid gap-3", GALLERY_COLS_CLASSES[cols], className)} data-slot="evidence-gallery" {...props}>
        {items.map((item, index) => (
          <EvidenceCard item={item} key={item.relPath ?? `${item.kind}-${item.label}-${String(index)}`} />
        ))}
      </div>
    </div>
  );
}

export { EvidenceCard, EvidenceGallery };
export type { EvidenceCardProps, EvidenceGalleryCols, EvidenceGalleryProps, EvidenceItem, EvidenceItemKind };
