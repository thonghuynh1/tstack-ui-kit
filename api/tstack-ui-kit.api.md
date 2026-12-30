# `tstack-ui-kit` API report

The public surface of `src/index.ts`, bundled into one declaration file: every type a caller sees, wherever it is defined. `pnpm check` fails when it and the code disagree; after a deliberate change to the surface, run `pnpm api:write` and commit the result.

```ts
import { ComponentProps, JSX, ReactNode } from "react";
import { ClassValue } from "clsx";
declare const TSTACK_THEME_STORAGE_KEY = "tstack-ui:theme";
declare const themes: readonly [{
  readonly id: "projections";
  readonly label: "Projections";
}];
type ThemeId = (typeof themes)[number]["id"];
type ThemeMode = "light" | "dark" | "system";
type ResolvedThemeMode = "light" | "dark";
interface StoredThemeState {
  readonly theme: ThemeId;
  readonly mode: ThemeMode;
}
declare function parseStoredTheme(raw: string | null): StoredThemeState;
declare function resolveDarkMode(mode: ThemeMode, prefersDark: boolean): boolean;
declare function applyStoredTheme(doc?: Document, storage?: Storage): StoredThemeState;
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
declare function ThemeProvider({ children, defaultMode, defaultTheme }: ThemeProviderProps): JSX.Element;
declare function useTheme(): ThemeContextValue;
interface ThemeToggleProps extends Omit<ComponentProps<"button">, "children"> {
  readonly label?: string;
}
declare function ThemeToggle({ "aria-label": ariaLabel, className, label, onClick, type, ...props }: ThemeToggleProps): JSX.Element;
declare function cn(...inputs: ClassValue[]): string;
export { type ResolvedThemeMode, type StoredThemeState, TSTACK_THEME_STORAGE_KEY, type ThemeContextValue, type ThemeId, type ThemeMode, ThemeProvider, type ThemeProviderProps, ThemeToggle, type ThemeToggleProps, applyStoredTheme, cn, parseStoredTheme, resolveDarkMode, themes, useTheme };
```
