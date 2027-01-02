import { argv, env } from "node:process";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

interface EncodedAsset {
  readonly bodyBase64: string;
  readonly contentType: string;
}

interface PublishOptions {
  readonly mount: string;
  readonly note: string;
  readonly oidc: boolean;
  readonly url: string;
}

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const ARGV_START = 2;
const NEXT_OFFSET = 1;
const ZERO = 0;

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function readEnv(key: string): string {
  return env[key] ?? "";
}

function contentTypeFor(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return CONTENT_TYPES[ext] ?? "application/octet-stream";
}

async function listFilesRecursive(dirPath: string): Promise<readonly string[]> {
  const entries = await readdir(dirPath, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        return listFilesRecursive(fullPath);
      }
      if (entry.isFile()) {
        return [fullPath];
      }
      return [];
    }),
  );
  return nested.flat();
}

async function collectAssets(rootDir: string): Promise<Readonly<Record<string, EncodedAsset>>> {
  const files = await listFilesRecursive(rootDir);
  const pairs = await Promise.all(
    files.map(async (fullPath): Promise<readonly [string, EncodedAsset]> => {
      const rel = path.relative(rootDir, fullPath).replaceAll("\\", "/");
      const bytes = await readFile(fullPath);
      return [rel, { bodyBase64: bytes.toString("base64"), contentType: contentTypeFor(fullPath) }];
    }),
  );
  return Object.fromEntries(pairs);
}

function readFlagValue(args: readonly string[], flag: string): string | null {
  const idx = args.indexOf(flag);
  if (idx < ZERO) {
    return null;
  }
  const value = args[idx + NEXT_OFFSET];
  if (typeof value === "string" && value !== "") {
    return value;
  }
  return null;
}

function hasOidcEnv(): boolean {
  return readEnv("ACTIONS_ID_TOKEN_REQUEST_URL") !== "" && readEnv("ACTIONS_ID_TOKEN_REQUEST_TOKEN") !== "";
}

function resolveTargetUrl(rawArgs: readonly string[]): string {
  const explicit = readFlagValue(rawArgs, "--url");
  if (explicit !== null) {
    return explicit.replace(/\/+$/u, "");
  }
  const fromEnv = readEnv("FABRIC_URL");
  if (fromEnv !== "") {
    return fromEnv.replace(/\/+$/u, "");
  }
  return "http://127.0.0.1:8790";
}

function parseOptions(rawArgs: readonly string[]): PublishOptions {
  return {
    mount: readFlagValue(rawArgs, "--mount") ?? "/ui-kit",
    note: readFlagValue(rawArgs, "--note") ?? "Publish tstack-ui-kit workbench (UI + API)",
    oidc: rawArgs.includes("--oidc") || hasOidcEnv(),
    url: resolveTargetUrl(rawArgs),
  };
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}

function buildOidcRequestUrl(reqUrl: string, audience: string): string {
  let joiner = "?";
  if (reqUrl.includes("?")) {
    joiner = "&";
  }
  return `${reqUrl}${joiner}audience=${encodeURIComponent(audience)}`;
}

function extractOidcValue(body: unknown): string {
  if (!isRecord(body)) {
    throw new Error("OIDC token response invalid");
  }
  const { value } = body;
  if (typeof value !== "string" || value === "") {
    throw new Error("OIDC token response missing value");
  }
  return value;
}

async function mintOidcToken(audience: string): Promise<string> {
  const reqUrl = readEnv("ACTIONS_ID_TOKEN_REQUEST_URL");
  const reqToken = readEnv("ACTIONS_ID_TOKEN_REQUEST_TOKEN");
  if (reqUrl === "" || reqToken === "") {
    throw new Error("--oidc requires GitHub Actions id-token: write");
  }
  const res = await fetch(buildOidcRequestUrl(reqUrl, audience), {
    headers: { authorization: `Bearer ${reqToken}` },
  });
  if (!res.ok) {
    throw new Error(`OIDC token mint failed (${String(res.status)})`);
  }
  return extractOidcValue(await res.json());
}

function buildStandardHeaders(): Readonly<Record<string, string>> {
  const clientId = readEnv("CF_ACCESS_CLIENT_ID");
  const clientSecret = readEnv("CF_ACCESS_CLIENT_SECRET");
  if (clientId !== "" && clientSecret !== "") {
    return {
      "CF-Access-Client-Id": clientId,
      "CF-Access-Client-Secret": clientSecret,
      "content-type": "application/json",
    };
  }
  return { "content-type": "application/json" };
}

async function buildRequestTarget(opts: Readonly<PublishOptions>): Promise<{
  readonly endpoint: string;
  readonly headers: Readonly<Record<string, string>>;
}> {
  if (opts.oidc) {
    const endpoint = `${opts.url}/_kernel/oidc/publish`;
    const token = await mintOidcToken(endpoint);
    return {
      endpoint,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    };
  }
  return {
    endpoint: `${opts.url}/_kernel/publish`,
    headers: buildStandardHeaders(),
  };
}

function readResponseMetric(body: unknown, key: string): string {
  if (isRecord(body) && typeof body[key] === "number") {
    return String(body[key]);
  }
  return "?";
}

async function main(): Promise<void> {
  const opts = parseOptions(argv.slice(ARGV_START));
  const [indexJs, assets] = await Promise.all([
    readFile(path.join(REPO_ROOT, "fabric", "ui-kit.mjs"), "utf8"),
    collectAssets(path.join(REPO_ROOT, "dist-preview")),
  ]);
  const target = await buildRequestTarget(opts);
  const res = await fetch(target.endpoint, {
    body: JSON.stringify({
      assets,
      author: "tstack-ui-kit-publish",
      files: { "index.js": indexJs },
      mount: opts.mount,
      note: opts.note,
      spaFallback: true,
    }),
    headers: target.headers,
    method: "POST",
  });
  const body: unknown = await res.json().catch(() => ({ rawStatus: res.status }));
  if (!res.ok) {
    throw new Error(`Publish to ${opts.url} failed (${String(res.status)}): ${JSON.stringify(body)}`);
  }
  const count = Object.keys(assets).length;
  console.log(
    `Published ${opts.mount} v${readResponseMetric(body, "version")} (${String(count)} assets) in ${readResponseMetric(body, "deployMs")}ms -> ${opts.url}${opts.mount}`,
  );
}

await main();
