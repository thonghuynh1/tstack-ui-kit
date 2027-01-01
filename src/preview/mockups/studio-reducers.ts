import type { MockupRecord, MockupSpec } from "./json-types.ts";
import { createStarterSpec, parseSpecModule } from "./json-samples.ts";
import {
  loadStoredRecords,
  removeSpecRecord,
  restoreRecordVersion,
  saveStoredRecords,
  snapshotRecordVersion,
  upsertFullRecord,
  upsertSpecRecord,
} from "./mockup-store.ts";
import { formatSpecJson } from "./json-handoff.ts";
import { parseMockupJson } from "./json-parser.ts";

const FIRST_INDEX = 0;
const INITIAL_REV = 0;
const REV_STEP = 1;
const RADIX_BASE36 = 36;
const SLUG_SUFFIX_START = 2;
const SLUG_SUFFIX_END = 6;
const PREFERRED_INITIAL_SLUG = "waiter-card-detail";

interface StudioCoreState {
  readonly activeSlug: string;
  readonly draftText: string;
  readonly fabricMessage: string;
  readonly parseError: string | null;
  readonly records: readonly MockupRecord[];
  readonly showEditor: boolean;
  readonly specRevision: number;
}

function resolveInitialRecord(records: readonly MockupRecord[]): MockupRecord | null {
  const preferred = records.find((item) => item.current.meta.slug === PREFERRED_INITIAL_SLUG);
  if (preferred) {
    return preferred;
  }
  return records[FIRST_INDEX] ?? null;
}

function createUniqueSlug(existing: readonly MockupRecord[]): string {
  const suffix = Math.random().toString(RADIX_BASE36).slice(SLUG_SUFFIX_START, SLUG_SUFFIX_END);
  const candidate = `draft-${suffix}`;
  if (existing.some((item) => item.current.meta.slug === candidate)) {
    return `${candidate}-1`;
  }
  return candidate;
}

function nextMockupStatus(status: MockupSpec["meta"]["status"]): MockupSpec["meta"]["status"] {
  if (status === "ready") {
    return "draft";
  }
  return "ready";
}

function findSpecBySlug(records: readonly MockupRecord[], slug: string): MockupSpec | null {
  const found = records.find((item) => item.current.meta.slug === slug);
  if (found) {
    return found.current;
  }
  return null;
}

function formatSpecOrFallback(spec: MockupSpec | null, fallback: string): string {
  if (spec === null) {
    return fallback;
  }
  return formatSpecJson(spec);
}

function readInitialSlug(initial: MockupRecord | null): string {
  if (initial !== null) {
    return initial.current.meta.slug;
  }
  return PREFERRED_INITIAL_SLUG;
}

function readInitialDraft(initial: MockupRecord | null): string {
  if (initial !== null) {
    return formatSpecJson(initial.current);
  }
  return "";
}

function createInitialStudioState(): StudioCoreState {
  const records = loadStoredRecords();
  const initial = resolveInitialRecord(records);
  return {
    activeSlug: readInitialSlug(initial),
    draftText: readInitialDraft(initial),
    fabricMessage: "",
    parseError: null,
    records,
    showEditor: true,
    specRevision: INITIAL_REV,
  };
}

function applySelect(current: StudioCoreState, record: MockupRecord): StudioCoreState {
  return {
    ...current,
    activeSlug: record.current.meta.slug,
    draftText: formatSpecJson(record.current),
    fabricMessage: "",
    parseError: null,
  };
}

function applyDraftEdit(current: StudioCoreState, nextText: string): StudioCoreState {
  const parsed = parseMockupJson(nextText);
  if (!parsed.ok) {
    return { ...current, draftText: nextText, parseError: parsed.error };
  }
  const updated = upsertSpecRecord(current.records, parsed.spec);
  saveStoredRecords(updated);
  return {
    ...current,
    activeSlug: parsed.spec.meta.slug,
    draftText: nextText,
    parseError: null,
    records: updated,
    specRevision: current.specRevision + REV_STEP,
  };
}

function applyImportJson(current: StudioCoreState, rawText: string): StudioCoreState {
  try {
    const parsedRecord = parseSpecModule(JSON.parse(rawText));
    if (parsedRecord === null) {
      return { ...current, parseError: "Imported JSON is not a valid mockup spec or record" };
    }
    const updated = upsertFullRecord(current.records, parsedRecord);
    saveStoredRecords(updated);
    return {
      ...current,
      activeSlug: parsedRecord.current.meta.slug,
      draftText: formatSpecJson(parsedRecord.current),
      fabricMessage: `Imported ${parsedRecord.current.meta.slug}`,
      parseError: null,
      records: updated,
      specRevision: current.specRevision + REV_STEP,
    };
  } catch {
    return { ...current, parseError: "Imported file is not valid JSON" };
  }
}

function applyCreateJson(current: StudioCoreState): StudioCoreState {
  const starter = createStarterSpec(createUniqueSlug(current.records));
  const updated = upsertSpecRecord(current.records, starter);
  saveStoredRecords(updated);
  return {
    activeSlug: starter.meta.slug,
    draftText: formatSpecJson(starter),
    fabricMessage: "",
    parseError: null,
    records: updated,
    showEditor: true,
    specRevision: current.specRevision + REV_STEP,
  };
}

function applyDeleteJson(current: StudioCoreState, slug: string): StudioCoreState {
  const remaining = removeSpecRecord(current.records, slug);
  saveStoredRecords(remaining);
  const fallback = remaining[FIRST_INDEX];
  if (fallback) {
    return {
      ...current,
      activeSlug: fallback.current.meta.slug,
      draftText: formatSpecJson(fallback.current),
      records: remaining,
    };
  }
  return { ...current, activeSlug: "", draftText: "", records: remaining };
}

function applyToggleStatus(current: StudioCoreState, spec: MockupSpec): StudioCoreState {
  const updatedSpec: MockupSpec = {
    ...spec,
    meta: { ...spec.meta, status: nextMockupStatus(spec.meta.status) },
  };
  const updated = upsertSpecRecord(current.records, updatedSpec);
  saveStoredRecords(updated);
  return { ...current, draftText: formatSpecJson(updatedSpec), records: updated };
}

function applySnapshot(current: StudioCoreState, slug: string, note: string): StudioCoreState {
  const updated = snapshotRecordVersion({ author: "human", note, records: current.records, slug });
  saveStoredRecords(updated);
  const nextSpec = findSpecBySlug(updated, slug);
  return {
    ...current,
    draftText: formatSpecOrFallback(nextSpec, current.draftText),
    fabricMessage: "Version saved",
    records: updated,
    specRevision: current.specRevision + REV_STEP,
  };
}

function applyRestore(current: StudioCoreState, slug: string, revNumber: number): StudioCoreState {
  const updated = restoreRecordVersion(current.records, slug, revNumber);
  saveStoredRecords(updated);
  const nextSpec = findSpecBySlug(updated, slug);
  return {
    ...current,
    draftText: formatSpecOrFallback(nextSpec, current.draftText),
    fabricMessage: `Restored v${String(revNumber)}`,
    records: updated,
    specRevision: current.specRevision + REV_STEP,
  };
}

export {
  applyCreateJson,
  applyDeleteJson,
  applyDraftEdit,
  applyImportJson,
  applyRestore,
  applySelect,
  applySnapshot,
  applyToggleStatus,
  createInitialStudioState,
};
export type { StudioCoreState };
