import { useEffect, useState } from "react";

interface FabricMountEntry {
  readonly label: string;
  readonly mount: string;
  readonly visibility: string;
}

const KNOWN_LABELS: Readonly<Record<string, string>> = {
  "/": "Waiter Board",
  "/memory": "Memory",
  "/projections": "Projections",
  "/ui-kit": "UI Kit",
};

const KNOWN_ORDER: Readonly<Record<string, number>> = {
  "/": 0,
  "/memory": 3,
  "/projections": 1,
  "/ui-kit": 2,
};

const DEFAULT_ORDER = 99;
const EMPTY = 0;
const FIRST_CHAR = 1;

function capitalizeWord(word: string): string {
  return word.slice(EMPTY, FIRST_CHAR).toUpperCase() + word.slice(FIRST_CHAR);
}

function formatMountLabel(mount: string): string {
  const known = KNOWN_LABELS[mount];
  if (typeof known === "string") {
    return known;
  }
  const slug = mount.replace(/^\/+/u, "");
  if (slug.length === EMPTY) {
    return "Home";
  }
  return slug
    .split("-")
    .map((part) => capitalizeWord(part))
    .join(" ");
}

function sortOrderFor(mount: string): number {
  const known = KNOWN_ORDER[mount];
  if (typeof known === "number") {
    return known;
  }
  return DEFAULT_ORDER;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readVisibility(raw: Record<string, unknown>): string {
  const { visibility } = raw;
  if (typeof visibility === "string") {
    return visibility;
  }
  return "team";
}

function toMountEntry(raw: unknown): FabricMountEntry | null {
  if (!isRecord(raw) || typeof raw["mount"] !== "string") {
    return null;
  }
  return {
    label: formatMountLabel(raw["mount"]),
    mount: raw["mount"],
    visibility: readVisibility(raw),
  };
}

function parseKernelApps(payload: unknown): readonly FabricMountEntry[] {
  if (!isRecord(payload) || !Array.isArray(payload["apps"])) {
    return [];
  }
  const parsed: FabricMountEntry[] = [];
  for (const item of payload["apps"]) {
    const entry = toMountEntry(item);
    if (entry !== null) {
      parsed.push(entry);
    }
  }
  return parsed.toSorted((left, right) => {
    const orderDiff = sortOrderFor(left.mount) - sortOrderFor(right.mount);
    if (orderDiff !== EMPTY) {
      return orderDiff;
    }
    return left.mount.localeCompare(right.mount);
  });
}

async function fetchKernelApps(): Promise<readonly FabricMountEntry[]> {
  try {
    const res = await globalThis.fetch("/_kernel/apps", { headers: { accept: "application/json" } });
    if (!res.ok) {
      return [];
    }
    const body: unknown = await res.json();
    return parseKernelApps(body);
  } catch {
    return [];
  }
}

function isMountedUiKit(): boolean {
  const { pathname } = globalThis.location;
  return pathname === "/ui-kit" || pathname.startsWith("/ui-kit/");
}

function startAsync(task: () => Promise<void>): void {
  const promise = task();
  if (typeof promise.then !== "function") {
    throw new TypeError("Expected async task");
  }
}

function useFabricApps(): readonly FabricMountEntry[] {
  const [apps, setApps] = useState<readonly FabricMountEntry[]>([]);

  useEffect((): (() => void) => {
    let cancelled = false;
    async function load(): Promise<void> {
      if (!isMountedUiKit() || typeof globalThis.fetch !== "function") {
        return;
      }
      const list = await fetchKernelApps();
      if (!cancelled) {
        setApps(list);
      }
    }
    startAsync(load);
    return (): void => {
      cancelled = true;
    };
  }, []);

  return apps;
}

export { useFabricApps };
