import { DEFAULT_MOCKUP_RECORDS, parseSpecModule } from "./json-samples.ts";
import type { MockupAuthor, MockupRecord, MockupSpec } from "./json-types.ts";
import { parseMockupSpec } from "./json-parser.ts";

const STORAGE_KEY = "tstack-ui:dynamic-mockups:v2";
const EMPTY_COUNT = 0;
const REV_INCREMENT = 1;
const MAX_HISTORY = 20;

function isObjectRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseHistoryList(rawHistory: unknown): readonly MockupSpec[] {
  if (!Array.isArray(rawHistory)) {
    return [];
  }
  const items: MockupSpec[] = [];
  for (const entry of rawHistory) {
    const parsed = parseMockupSpec(entry);
    if (parsed.ok) {
      items.push(parsed.spec);
    }
  }
  return items;
}

function refreshBuiltInRecord(entry: MockupRecord): MockupRecord {
  const builtin = DEFAULT_MOCKUP_RECORDS.find((item) => item.current.meta.slug === entry.current.meta.slug);
  if (builtin && builtin.current.revision.number > entry.current.revision.number) {
    return {
      current: builtin.current,
      history: [entry.current, ...entry.history].slice(EMPTY_COUNT, MAX_HISTORY),
    };
  }
  return entry;
}

function mergeMissingDefaults(records: readonly MockupRecord[]): readonly MockupRecord[] {
  const upgraded = records.map((entry) => refreshBuiltInRecord(entry));
  const existing = new Set(upgraded.map((entry) => entry.current.meta.slug));
  const missing = DEFAULT_MOCKUP_RECORDS.filter((entry) => !existing.has(entry.current.meta.slug));
  return [...upgraded, ...missing];
}

function parseStoredList(parsed: unknown): readonly MockupRecord[] {
  if (!Array.isArray(parsed)) {
    return DEFAULT_MOCKUP_RECORDS;
  }
  const records = parsed
    .map((entry) => parseSpecModule(entry))
    .filter((entry): entry is MockupRecord => entry !== null);
  if (records.length > EMPTY_COUNT) {
    return mergeMissingDefaults(records);
  }
  return DEFAULT_MOCKUP_RECORDS;
}

function loadStoredRecords(): readonly MockupRecord[] {
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_MOCKUP_RECORDS;
    }
    return parseStoredList(JSON.parse(raw));
  } catch {
    return DEFAULT_MOCKUP_RECORDS;
  }
}

function saveStoredRecords(records: readonly MockupRecord[]): boolean {
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

function upsertSpecRecord(records: readonly MockupRecord[], next: MockupSpec): readonly MockupRecord[] {
  const exists = records.some((item) => item.current.meta.slug === next.meta.slug);
  if (!exists) {
    return [{ current: next, history: [] }, ...records];
  }
  return records.map((item) => {
    if (item.current.meta.slug === next.meta.slug) {
      return { ...item, current: next };
    }
    return item;
  });
}

function upsertFullRecord(records: readonly MockupRecord[], incoming: MockupRecord): readonly MockupRecord[] {
  const exists = records.some((item) => item.current.meta.slug === incoming.current.meta.slug);
  if (!exists) {
    return [incoming, ...records];
  }
  return records.map((item) => {
    if (item.current.meta.slug === incoming.current.meta.slug) {
      return incoming;
    }
    return item;
  });
}

function snapshotRecordVersion(options: {
  readonly author: MockupAuthor;
  readonly note: string;
  readonly records: readonly MockupRecord[];
  readonly slug: string;
}): readonly MockupRecord[] {
  const { author, note, records, slug } = options;
  return records.map((item) => {
    if (item.current.meta.slug !== slug) {
      return item;
    }
    const nextNumber = item.current.revision.number + REV_INCREMENT;
    const nextSpec: MockupSpec = {
      ...item.current,
      revision: {
        author,
        note: note.trim() || `Snapshot v${String(nextNumber)}`,
        number: nextNumber,
        updatedAt: new Date().toISOString(),
      },
    };
    const nextHistory = [item.current, ...item.history].slice(EMPTY_COUNT, MAX_HISTORY);
    return { current: nextSpec, history: nextHistory };
  });
}

function restoreRecordVersion(
  records: readonly MockupRecord[],
  slug: string,
  revisionNumber: number,
): readonly MockupRecord[] {
  return records.map((item) => {
    if (item.current.meta.slug !== slug) {
      return item;
    }
    const target = item.history.find((entry) => entry.revision.number === revisionNumber);
    if (!target) {
      return item;
    }
    const remaining = item.history.filter((entry) => entry.revision.number !== revisionNumber);
    return { current: target, history: [item.current, ...remaining].slice(EMPTY_COUNT, MAX_HISTORY) };
  });
}

function mergeRemoteRecords(base: readonly MockupRecord[], incoming: readonly MockupRecord[]): readonly MockupRecord[] {
  let current = base;
  for (const item of incoming) {
    current = upsertFullRecord(current, item);
  }
  return current;
}

function removeSpecRecord(records: readonly MockupRecord[], slug: string): readonly MockupRecord[] {
  return records.filter((item) => item.current.meta.slug !== slug);
}

function readSlugEntry(entry: unknown): string | null {
  if (isObjectRecord(entry) && typeof entry["slug"] === "string") {
    return entry["slug"];
  }
  return null;
}

function readFabricSlugs(raw: unknown): readonly string[] {
  if (!isObjectRecord(raw)) {
    return [];
  }
  const { items } = raw;
  if (!Array.isArray(items)) {
    return [];
  }
  return items.map((entry) => readSlugEntry(entry)).filter((slug): slug is string => slug !== null);
}

function parseRemoteEnvelope(json: unknown): MockupRecord | null {
  if (!isObjectRecord(json)) {
    return null;
  }
  if (Object.hasOwn(json, "current")) {
    return parseSpecModule(json);
  }
  const parsed = parseMockupSpec(json["body"]);
  if (parsed.ok) {
    return { current: parsed.spec, history: parseHistoryList(json["history"]) };
  }
  return null;
}

function mockupsApiBase(): string {
  const { pathname } = globalThis.location;
  if (pathname === "/ui-kit" || pathname.startsWith("/ui-kit/")) {
    return "/ui-kit/api/mockups";
  }
  return "./api/mockups";
}

async function fetchSingleFabricRecord(slug: string): Promise<MockupRecord | null> {
  const res = await fetch(`${mockupsApiBase()}/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    return null;
  }
  return parseRemoteEnvelope(await res.json());
}

async function fetchSlugsFromFabric(): Promise<readonly string[] | null> {
  const res = await fetch(mockupsApiBase());
  if (!res.ok) {
    return null;
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return null;
  }
  return readFabricSlugs(await res.json());
}

async function pullFabricMockups(): Promise<readonly MockupRecord[] | null> {
  try {
    const slugs = await fetchSlugsFromFabric();
    if (slugs === null) {
      return null;
    }
    const loaded = await Promise.all(slugs.map(async (slug) => fetchSingleFabricRecord(slug)));
    return loaded.filter((item): item is MockupRecord => item !== null);
  } catch {
    return null;
  }
}

async function pushFabricMockup(record: MockupRecord): Promise<boolean> {
  const { current: spec, history } = record;
  try {
    const res = await fetch(`${mockupsApiBase()}/${encodeURIComponent(spec.meta.slug)}`, {
      body: JSON.stringify({
        app: spec.meta.app,
        body: spec,
        current: spec,
        history,
        revision: spec.revision.number,
        status: spec.meta.status,
        title: spec.meta.title,
      }),
      headers: { "content-type": "application/json" },
      method: "PUT",
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function deleteFabricMockup(slug: string): Promise<boolean> {
  try {
    const res = await fetch(`./api/mockups/${encodeURIComponent(slug)}`, { method: "DELETE" });
    return res.ok;
  } catch {
    return false;
  }
}

export {
  deleteFabricMockup,
  loadStoredRecords,
  mergeRemoteRecords,
  pullFabricMockups,
  pushFabricMockup,
  removeSpecRecord,
  restoreRecordVersion,
  saveStoredRecords,
  snapshotRecordVersion,
  upsertFullRecord,
  upsertSpecRecord,
};
