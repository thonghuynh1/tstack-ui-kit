import type { IncomingMessage, ServerResponse } from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import type { Plugin } from "vite";
import path from "node:path";

const SPECS_DIR = path.join(process.cwd(), "src", "preview", "mockups", "specs");
const API_PREFIX = "/api/mockups";
const JSON_EXT = ".json";
const JSON_INDENT = 2;
const FIRST_INDEX = 0;
const STATUS_OK = 200;
const STATUS_BAD_REQUEST = 400;
const STATUS_NOT_FOUND = 404;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,80}$/u;
const PENDING_REQUESTS = new WeakSet<Promise<void>>();

function isObjRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    if (Buffer.isBuffer(chunk)) {
      chunks.push(chunk);
    } else if (typeof chunk === "string") {
      chunks.push(Buffer.from(chunk, "utf8"));
    }
  }
  return Buffer.concat(chunks).toString("utf8");
}

function listSpecFiles(): readonly { readonly slug: string }[] {
  if (!existsSync(SPECS_DIR)) {
    return [];
  }
  return readdirSync(SPECS_DIR)
    .filter((name) => name.endsWith(JSON_EXT))
    .map((name) => ({ slug: name.slice(FIRST_INDEX, -JSON_EXT.length) }));
}

function readHistoryArray(raw: unknown): readonly unknown[] {
  if (Array.isArray(raw)) {
    return raw;
  }
  return [];
}

function readRecordForPut(parsed: unknown): { readonly current: unknown; readonly history: readonly unknown[] } | null {
  if (!isObjRecord(parsed)) {
    return null;
  }
  const current = parsed["current"] ?? parsed["body"];
  if (!isObjRecord(current)) {
    return null;
  }
  return { current, history: readHistoryArray(parsed["history"]) };
}

function handleGetSlug(slug: string, res: ServerResponse): void {
  const filePath = path.join(SPECS_DIR, `${slug}${JSON_EXT}`);
  if (!existsSync(filePath)) {
    sendJson(res, STATUS_NOT_FOUND, { error: "not found" });
    return;
  }
  const data: unknown = JSON.parse(readFileSync(filePath, "utf8"));
  sendJson(res, STATUS_OK, data);
}

async function handlePutSlug(slug: string, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const raw = await readRequestBody(req);
  const parsed: unknown = JSON.parse(raw);
  const record = readRecordForPut(parsed);
  if (record === null) {
    sendJson(res, STATUS_BAD_REQUEST, { error: "missing current or body mockup spec" });
    return;
  }
  mkdirSync(SPECS_DIR, { recursive: true });
  const filePath = path.join(SPECS_DIR, `${slug}${JSON_EXT}`);
  writeFileSync(filePath, `${JSON.stringify(record, null, JSON_INDENT)}\n`, "utf8");
  sendJson(res, STATUS_OK, { ok: true, slug });
}

function handleDeleteSlug(slug: string, res: ServerResponse): void {
  const filePath = path.join(SPECS_DIR, `${slug}${JSON_EXT}`);
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
  sendJson(res, STATUS_OK, { ok: true, slug });
}

async function routeValidSlug(slug: string, req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === "GET") {
    handleGetSlug(slug, res);
    return;
  }
  if (req.method === "PUT") {
    await handlePutSlug(slug, req, res);
    return;
  }
  if (req.method === "DELETE") {
    handleDeleteSlug(slug, res);
    return;
  }
  sendJson(res, STATUS_BAD_REQUEST, { error: "unsupported method" });
}

function runSlugSafely(slug: string, req: IncomingMessage, res: ServerResponse): void {
  async function run(): Promise<void> {
    try {
      if (!SLUG_PATTERN.test(slug)) {
        sendJson(res, STATUS_BAD_REQUEST, { error: "invalid slug" });
        return;
      }
      await routeValidSlug(slug, req, res);
    } catch {
      sendJson(res, STATUS_BAD_REQUEST, { error: "invalid request" });
    }
  }
  PENDING_REQUESTS.add(run());
}

function readUrlPath(rawUrl: string | undefined): string {
  const pathPart = (rawUrl ?? "").split("?")[FIRST_INDEX];
  return pathPart ?? "";
}

function handleMockupsMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void): void {
  const urlPath = readUrlPath(req.url);
  if (urlPath === API_PREFIX && req.method === "GET") {
    sendJson(res, STATUS_OK, { items: listSpecFiles() });
    return;
  }
  if (urlPath.startsWith(`${API_PREFIX}/`)) {
    const slug = decodeURIComponent(urlPath.slice(`${API_PREFIX}/`.length));
    runSlugSafely(slug, req, res);
    return;
  }
  next();
}

function mockupsDevPlugin(): Plugin {
  return {
    configureServer(server): void {
      server.middlewares.use(handleMockupsMiddleware);
    },
    name: "tstack-mockups-dev-api",
  };
}

export { mockupsDevPlugin };
