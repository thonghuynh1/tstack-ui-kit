import {
  DARK_MEDIA_QUERY,
  DEFAULT_THEME_ID,
  DEFAULT_THEME_MODE,
  TSTACK_THEME_STORAGE_KEY,
  applyDomTheme,
  parseStoredTheme,
  readPrefersDark,
  readStorageRaw,
  resolveDarkMode,
  safeDocument,
  safeLocalStorage,
  writeStorageState,
} from "./theme-storage.ts";
import type { Dispatch, JSX, ReactNode, SetStateAction } from "react";
import type { ResolvedThemeMode, StoredThemeState, ThemeId, ThemeMode } from "./theme-storage.ts";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";

interface ThemeContextValue {
  readonly theme: ThemeId;
  readonly mode: ThemeMode;
  readonly resolvedMode: ResolvedThemeMode;
  readonly setTheme: (theme: ThemeId) => void;
  readonly setMode: (mode: ThemeMode) => void;
  readonly toggleMode: () => void;
}

interface ThemeProviderProps {
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeId;
  readonly defaultMode?: ThemeMode;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function initialThemeState(defaultTheme: ThemeId, defaultMode: ThemeMode): StoredThemeState {
  const raw = readStorageRaw(safeLocalStorage());
  if (raw === null || raw.trim() === "") {
    return { mode: defaultMode, theme: defaultTheme };
  }
  return parseStoredTheme(raw);
}

function skipDetach(): boolean {
  return false;
}

function usePrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState<boolean>(readPrefersDark);

  useEffect(() => {
    if (typeof globalThis.matchMedia !== "function") {
      return skipDetach;
    }
    const media = globalThis.matchMedia(DARK_MEDIA_QUERY);
    function onChange(event: MediaQueryListEvent): void {
      setPrefersDark(event.matches);
    }
    media.addEventListener("change", onChange);
    return (): void => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  return prefersDark;
}

function useCrossTabThemeListener(setState: Dispatch<SetStateAction<StoredThemeState>>): void {
  useEffect(() => {
    function onStorage(event: StorageEvent): void {
      if (event.key !== TSTACK_THEME_STORAGE_KEY) {
        return;
      }
      setState(parseStoredTheme(event.newValue));
    }
    globalThis.addEventListener("storage", onStorage);
    return (): void => {
      globalThis.removeEventListener("storage", onStorage);
    };
  }, [setState]);
}

function resolvedModeFromDark(isDark: boolean): ResolvedThemeMode {
  if (isDark) {
    return "dark";
  }
  return "light";
}

function nextToggledMode(prevMode: ThemeMode): ThemeMode {
  if (resolveDarkMode(prevMode, readPrefersDark())) {
    return "light";
  }
  return "dark";
}

function useThemeActions(setState: Dispatch<SetStateAction<StoredThemeState>>): {
  readonly setMode: (mode: ThemeMode) => void;
  readonly setTheme: (theme: ThemeId) => void;
  readonly toggleMode: () => void;
} {
  const updateState = useCallback(
    (updater: (prev: StoredThemeState) => StoredThemeState): void => {
      setState((prev) => {
        const next = updater(prev);
        writeStorageState(safeLocalStorage(), next);
        return next;
      });
    },
    [setState],
  );

  const setTheme = useCallback(
    (theme: ThemeId): void => {
      updateState((prev) => ({ mode: prev.mode, theme }));
    },
    [updateState],
  );

  const setMode = useCallback(
    (mode: ThemeMode): void => {
      updateState((prev) => ({ mode, theme: prev.theme }));
    },
    [updateState],
  );

  const toggleMode = useCallback((): void => {
    updateState((prev) => ({ mode: nextToggledMode(prev.mode), theme: prev.theme }));
  }, [updateState]);

  return { setMode, setTheme, toggleMode };
}

function ThemeProvider({
  children,
  defaultMode = DEFAULT_THEME_MODE,
  defaultTheme = DEFAULT_THEME_ID,
}: ThemeProviderProps): JSX.Element {
  const [state, setState] = useState<StoredThemeState>(() => initialThemeState(defaultTheme, defaultMode));
  const prefersDark = usePrefersDark();
  const isDark = resolveDarkMode(state.mode, prefersDark);
  const resolvedMode = resolvedModeFromDark(isDark);
  const { setMode, setTheme, toggleMode } = useThemeActions(setState);

  useEffect(() => {
    applyDomTheme(safeDocument(), state, isDark);
  }, [isDark, state]);

  useCrossTabThemeListener(setState);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode: state.mode, resolvedMode, setMode, setTheme, theme: state.theme, toggleMode }),
    [resolvedMode, setMode, setTheme, state.mode, state.theme, toggleMode],
  );

  return createElement(ThemeContext.Provider, { value }, children);
}

function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}

export { ThemeProvider, useTheme };
export type { ThemeContextValue, ThemeProviderProps };
