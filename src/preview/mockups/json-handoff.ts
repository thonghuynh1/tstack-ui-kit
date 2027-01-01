import type { MockupRecord, MockupSpec } from "./json-types.ts";

const JSON_INDENT = 2;

function formatSpecJson(spec: MockupSpec): string {
  return JSON.stringify(spec, null, JSON_INDENT);
}

function formatRecordJson(record: MockupRecord): string {
  return JSON.stringify(record, null, JSON_INDENT);
}

function buildAgentCurlSnippet(record: MockupRecord): string {
  const { current: spec, history } = record;
  const payload = JSON.stringify({
    app: spec.meta.app,
    body: spec,
    current: spec,
    history,
    revision: spec.revision.number,
    status: spec.meta.status,
    title: spec.meta.title,
  });
  return `curl -X PUT http://localhost:8787/ui-kit/api/mockups/${spec.meta.slug} -H "content-type: application/json" -d '${payload}'`;
}

function buildReviewPrompt(options: {
  readonly feedback: string;
  readonly frameTheme: string;
  readonly spec: MockupSpec;
  readonly viewport: string;
}): string {
  return [
    `Update mockup "${options.spec.meta.slug}" (${options.spec.meta.title}) [schema v${options.spec.schemaVersion}, rev v${String(options.spec.revision.number)}, status: ${options.spec.meta.status}].`,
    `Reviewed at viewport=${options.viewport}, theme=${options.frameTheme}.`,
    `Feedback: ${options.feedback.trim() || "(no comment)"}`,
    "Current JSON spec:",
    formatSpecJson(options.spec),
  ].join("\n\n");
}

export { buildAgentCurlSnippet, buildReviewPrompt, formatRecordJson, formatSpecJson };
