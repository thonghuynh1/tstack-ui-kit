import type { EvidenceGalleryNode, EvidenceItemKind, EvidenceItemSpec, GridCols } from "./json-types.ts";
import {
  isRecord,
  parseCols,
  pickFrom,
  readBaseFields,
  readOptionalString,
  readRequiredString,
  setOptional,
} from "./json-parser-helpers.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

const EVIDENCE_KINDS: readonly EvidenceItemKind[] = ["image", "video", "text"];

interface EvidenceOptionalFields {
  badge?: string;
  caption?: string;
  duration?: string;
  posterSrc?: string;
  src?: string;
  textPreview?: string;
}

function readEvidenceMediaExtras(entry: JsonRecord): EvidenceOptionalFields {
  const extras: EvidenceOptionalFields = {};
  setOptional(extras, "posterSrc", readOptionalString(entry, "posterSrc"));
  setOptional(extras, "src", readOptionalString(entry, "src"));
  setOptional(extras, "textPreview", readOptionalString(entry, "textPreview"));
  return extras;
}

function readEvidenceMetaExtras(entry: JsonRecord): EvidenceOptionalFields {
  const extras: EvidenceOptionalFields = {};
  setOptional(extras, "badge", readOptionalString(entry, "badge"));
  setOptional(extras, "caption", readOptionalString(entry, "caption"));
  setOptional(extras, "duration", readOptionalString(entry, "duration"));
  return extras;
}

function parseEvidenceItem(entry: unknown): EvidenceItemSpec | null {
  if (!isRecord(entry)) {
    return null;
  }
  const label = readRequiredString(entry, "label");
  const relPath = readRequiredString(entry, "relPath");
  const kind = pickFrom(entry["kind"], EVIDENCE_KINDS);
  if (label === null || relPath === null || kind === null) {
    return null;
  }
  return {
    ...readEvidenceMetaExtras(entry),
    ...readEvidenceMediaExtras(entry),
    kind,
    label,
    relPath,
  };
}

function parseEvidenceGalleryNode(raw: JsonRecord): EvidenceGalleryNode | string {
  const rawItems = raw["items"];
  if (!Array.isArray(rawItems)) {
    return "evidence-gallery requires an items array";
  }
  const items = rawItems
    .map((entry) => parseEvidenceItem(entry))
    .filter((item): item is EvidenceItemSpec => item !== null);
  const extras: { cols?: GridCols } = {};
  setOptional(extras, "cols", parseCols(raw["cols"]));
  return { ...readBaseFields(raw), ...extras, items, type: "evidence-gallery" };
}

export { parseEvidenceGalleryNode };
