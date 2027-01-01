import type { MockupAuthor, MockupMeta, MockupRevision, MockupStatus } from "./json-types.ts";
import { isRecord, readOptionalString, readRequiredString } from "./json-parser-helpers.ts";
import { CURRENT_SCHEMA_VERSION } from "./json-types.ts";
import type { JsonRecord } from "./json-parser-helpers.ts";

const INITIAL_REV_NUM = 1;
const DEFAULT_TIMESTAMP = "2026-12-31T00:00:00.000Z";

function parseStatus(raw: unknown): MockupStatus {
  if (raw === "ready") {
    return "ready";
  }
  return "draft";
}

function parseTags(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string");
}

function parseAuthor(raw: unknown): MockupAuthor {
  if (raw === "human") {
    return "human";
  }
  return "agent";
}

function parseRevisionNumber(raw: unknown): number {
  if (typeof raw === "number" && Number.isInteger(raw) && raw >= INITIAL_REV_NUM) {
    return raw;
  }
  return INITIAL_REV_NUM;
}

function selectMetaSource(raw: JsonRecord): JsonRecord {
  const nested = raw["meta"];
  if (isRecord(nested)) {
    return nested;
  }
  return raw;
}

function parseMeta(raw: JsonRecord): MockupMeta | string {
  const source = selectMetaSource(raw);
  const slug = readRequiredString(source, "slug");
  const title = readRequiredString(source, "title");
  if (slug === null || title === null) {
    return "mockup spec requires non-empty meta.slug and meta.title";
  }
  return {
    app: readOptionalString(source, "app") ?? "prototype",
    description: readOptionalString(source, "description") ?? "",
    slug,
    status: parseStatus(source["status"]),
    tags: parseTags(source["tags"]),
    title,
  };
}

function parseRevision(raw: JsonRecord): MockupRevision {
  const source = raw["revision"];
  if (!isRecord(source)) {
    return { author: "agent", note: "Initial draft", number: INITIAL_REV_NUM, updatedAt: DEFAULT_TIMESTAMP };
  }
  return {
    author: parseAuthor(source["author"]),
    note: readOptionalString(source, "note") ?? "Updated draft",
    number: parseRevisionNumber(source["number"]),
    updatedAt: readOptionalString(source, "updatedAt") ?? DEFAULT_TIMESTAMP,
  };
}

function validateSchemaVersion(raw: JsonRecord): string | null {
  const declared = readOptionalString(raw, "schemaVersion");
  if (declared !== null && declared !== CURRENT_SCHEMA_VERSION) {
    return `unsupported schemaVersion "${declared}" (supported: "${CURRENT_SCHEMA_VERSION}")`;
  }
  return null;
}

export { parseMeta, parseRevision, validateSchemaVersion };
