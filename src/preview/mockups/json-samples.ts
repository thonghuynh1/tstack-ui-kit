import type { MockupRecord, MockupSpec } from "./json-types.ts";
import { CURRENT_SCHEMA_VERSION } from "./json-types.ts";
import type { ViteGlobMap } from "./vite-glob.d.ts";
import { parseMockupSpec } from "./json-parser.ts";

const INITIAL_REVISION = 1;

const RAW_SPEC_MODULES: ViteGlobMap = import.meta.glob("./specs/*.json", {
  eager: true,
  import: "default",
});

function isRecordObj(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseHistoryEntries(rawHistory: unknown): readonly MockupSpec[] {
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

function parseSpecModule(raw: unknown): MockupRecord | null {
  if (isRecordObj(raw) && Object.hasOwn(raw, "current")) {
    const parsed = parseMockupSpec(raw["current"]);
    if (parsed.ok) {
      return { current: parsed.spec, history: parseHistoryEntries(raw["history"]) };
    }
    return null;
  }
  const parsed = parseMockupSpec(raw);
  if (parsed.ok) {
    return { current: parsed.spec, history: [] };
  }
  return null;
}

function loadBuiltInRecords(): readonly MockupRecord[] {
  const paths = Object.keys(RAW_SPEC_MODULES).toSorted();
  const records: MockupRecord[] = [];
  for (const path of paths) {
    const parsed = parseSpecModule(RAW_SPEC_MODULES[path]);
    if (parsed !== null) {
      records.push(parsed);
    }
  }
  return records;
}

const DEFAULT_MOCKUP_RECORDS: readonly MockupRecord[] = loadBuiltInRecords();

function createStarterSpec(slug: string): MockupSpec {
  return {
    meta: {
      app: "prototype",
      description: "New versioned dynamic JSON mockup.",
      slug,
      status: "draft",
      tags: ["draft"],
      title: `Draft — ${slug}`,
    },
    revision: {
      author: "human",
      note: "Created in Mockups Studio",
      number: INITIAL_REVISION,
      updatedAt: new Date().toISOString(),
    },
    root: {
      badge: { label: "v1.0 draft", variant: "warning" },
      children: [
        { bind: "headline", label: "Headline", placeholder: "Enter title...", type: "input" },
        { content: "Live preview: {{headline}}", tone: "muted", type: "text" },
      ],
      description: "Edit the JSON spec to compose any responsive tstack-ui-kit layout with className overrides.",
      footer: [
        {
          action: { key: "approved", kind: "toggle" },
          label: "Toggle Ready Banner",
          size: "sm",
          type: "button",
          variant: "outline",
        },
        { label: "Approved!", type: "badge", variant: "success", when: { equals: true, key: "approved" } },
      ],
      title: "Untitled Prototype ({{headline}})",
      type: "card",
    },
    schemaVersion: CURRENT_SCHEMA_VERSION,
    state: {
      approved: false,
      headline: "Hello from JSON",
    },
  };
}

export { DEFAULT_MOCKUP_RECORDS, createStarterSpec, parseSpecModule };
