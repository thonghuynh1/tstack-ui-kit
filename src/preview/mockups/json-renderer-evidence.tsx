import type { EvidenceGalleryCols, EvidenceItem } from "../../index.ts";
import type { EvidenceGalleryNode, EvidenceItemSpec } from "./json-types.ts";
import { EvidenceGallery } from "../../index.ts";
import type { JSX } from "react";
import type { RenderCtx } from "./json-renderer-controls.tsx";
import { interpolateText } from "./json-state.ts";

interface MutableEvidenceFields {
  badge?: string;
  caption?: string;
  duration?: string;
  posterSrc?: string;
  src?: string;
  textPreview?: string;
}

function interpolateOptional(value: string | undefined, ctx: RenderCtx): string | null {
  if (typeof value !== "string") {
    return null;
  }
  return interpolateText(value, ctx.state);
}

function assignOptional(
  target: MutableEvidenceFields,
  key: keyof MutableEvidenceFields,
  value: string | null | undefined,
): void {
  if (typeof value === "string") {
    target[key] = value;
  }
}

function toEvidenceItem(item: EvidenceItemSpec, ctx: RenderCtx): EvidenceItem {
  const extras: MutableEvidenceFields = {};
  assignOptional(extras, "badge", interpolateOptional(item.badge, ctx));
  assignOptional(extras, "caption", interpolateOptional(item.caption, ctx));
  assignOptional(extras, "textPreview", interpolateOptional(item.textPreview, ctx));
  assignOptional(extras, "duration", item.duration);
  assignOptional(extras, "posterSrc", item.posterSrc);
  assignOptional(extras, "src", item.src);
  return {
    ...extras,
    kind: item.kind,
    label: interpolateText(item.label, ctx.state),
    relPath: item.relPath,
  };
}

function renderEvidenceGallery(node: EvidenceGalleryNode, ctx: RenderCtx): JSX.Element {
  const props: { className?: string; cols?: EvidenceGalleryCols } = {};
  if (typeof node.className === "string") {
    props.className = node.className;
  }
  if (typeof node.cols === "number") {
    props.cols = node.cols;
  }
  return <EvidenceGallery items={node.items.map((item) => toEvidenceItem(item, ctx))} {...props} />;
}

export { renderEvidenceGallery };
