const TSTACK_THEME_STORAGE_KEY = "tstack-ui:theme";
const themes = [{ id: "projections", label: "Projections" }] as const;

type ThemeId = (typeof themes)[number]["id"];
type ThemeMode = "light" | "dark" | "system";
type ResolvedThemeMode = "light" | "dark";

interface StoredThemeState {
  readonly theme: ThemeId;
  readonly mode: ThemeMode;
}

const DEFAULT_THEME_ID: ThemeId = "projections";
const DEFAULT_THEME_MODE: ThemeMode = "light";
const DEFAULT_STATE: StoredThemeState = { mode: DEFAULT_THEME_MODE, theme: DEFAULT_THEME_ID };
const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidThemeId(value: unknown): value is ThemeId {
  return themes.some((entry) => entry.id === value);
}

function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

function parseJsonObject(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function extractStoredState(record: Record<string, unknown>): StoredThemeState {
  const rawTheme = record["theme"];
  const rawMode = record["mode"];
  if (!isValidThemeId(rawTheme) || !isValidThemeMode(rawMode)) {
    return DEFAULT_STATE;
  }
  return { mode: rawMode, theme: rawTheme };
}

function parseStoredTheme(raw: string | null): StoredThemeState {
  if (raw === null) {
    return DEFAULT_STATE;
  }
  const trimmed = raw.trim();
  if (trimmed === "") {
    return DEFAULT_STATE;
  }
  const record = parseJsonObject(trimmed);
  if (record === null) {
    return DEFAULT_STATE;
  }
  return extractStoredState(record);
}

function resolveDarkMode(mode: ThemeMode, prefersDark: boolean): boolean {
  if (mode === "dark") {
    return true;
  }
  if (mode === "light") {
    return false;
  }
  return prefersDark;
}

function readPrefersDark(): boolean {
  if (typeof globalThis.matchMedia !== "function") {
    return false;
  }
  return globalThis.matchMedia(DARK_MEDIA_QUERY).matches;
}

function safeLocalStorage(): Storage | null {
  try {
    if ("localStorage" in globalThis) {
      return globalThis.localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

function safeDocument(): Document | null {
  if ("document" in globalThis) {
    return globalThis.document;
  }
  return null;
}

function readStorageRaw(storage: Storage | null): string | null {
  if (storage === null) {
    return null;
  }
  try {
    return storage.getItem(TSTACK_THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStorageState(storage: Storage | null, state: StoredThemeState): void {
  if (storage === null) {
    return;
  }
  try {
    storage.setItem(TSTACK_THEME_STORAGE_KEY, JSON.stringify(state));
  } catch (error: unknown) {
    if (!(error instanceof Error)) {
      throw error;
    }
  }
}

function applyDomTheme(doc: Document | null, state: StoredThemeState, isDark: boolean): void {
  if (doc === null) {
    return;
  }
  const root = doc.documentElement;
  root.classList.toggle("dark", isDark);
  if (isDark) {
    root.dataset["theme"] = "dark";
  } else {
    delete root.dataset["theme"];
  }
  root.dataset["uiTheme"] = state.theme;
}

function applyStoredTheme(doc?: Document, storage?: Storage): StoredThemeState {
  const targetDoc = doc ?? safeDocument();
  const targetStorage = storage ?? safeLocalStorage();
  const state = parseStoredTheme(readStorageRaw(targetStorage));
  const isDark = resolveDarkMode(state.mode, readPrefersDark());
  applyDomTheme(targetDoc, state, isDark);
  return state;
}

export {
  DARK_MEDIA_QUERY,
  DEFAULT_THEME_ID,
  DEFAULT_THEME_MODE,
  TSTACK_THEME_STORAGE_KEY,
  applyDomTheme,
  applyStoredTheme,
  parseStoredTheme,
  readPrefersDark,
  readStorageRaw,
  resolveDarkMode,
  safeDocument,
  safeLocalStorage,
  themes,
  writeStorageState,
};
export type { ResolvedThemeMode, StoredThemeState, ThemeId, ThemeMode };
