# `tstack-ui-kit` API report

The public surface of `src/index.ts`, bundled into one declaration file: every type a caller sees, wherever it is defined. `pnpm check` fails when it and the code disagree; after a deliberate change to the surface, run `pnpm api:write` and commit the result.

```ts
import { ComponentProps, JSX, ReactNode } from "react";
type BadgeVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info";
interface BadgeProps extends ComponentProps<"span"> {
  readonly variant?: BadgeVariant;
}
declare function Badge({ className, variant, ...props }: BadgeProps): JSX.Element;
type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "default" | "sm" | "icon";
interface ButtonProps extends ComponentProps<"button"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}
declare function Button({ className, size, type, variant, ...props }: ButtonProps): JSX.Element;
interface CardProps extends ComponentProps<"div"> {
  readonly size?: "default" | "sm";
}
declare function Card({ className, size, ...props }: CardProps): JSX.Element;
declare function CardHeader({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardTitle({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardDescription({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardContent({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardFooter({ className, ...props }: ComponentProps<"div">): JSX.Element;
interface DialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly className?: string;
}
declare function Dialog({ children, className, description, footer, onOpenChange, open, title }: DialogProps): JSX.Element;
type InputProps = ComponentProps<"input">;
declare function Input({ className, type, ...props }: InputProps): JSX.Element;
interface SelectItemOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}
interface SelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}
declare function Select({ "aria-label": ariaLabel, className, disabled, items, onValueChange, placeholder, value }: SelectProps): JSX.Element;
interface MultiSelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  readonly placeholder?: string;
  readonly emptyText?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}
declare function MultiSelect({ "aria-label": ariaLabel, className, disabled, emptyText, items, onValueChange, placeholder, value }: MultiSelectProps): JSX.Element;
type TextareaProps = ComponentProps<"textarea">;
declare function Textarea({ className, ...props }: TextareaProps): JSX.Element;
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
type ClassDictionary = Readonly<Record<string, unknown>>;
type ClassValue = ClassArray | ClassDictionary | string | number | bigint | boolean | null | undefined;
type ClassArray = readonly ClassValue[];
declare function cn(...inputs: readonly ClassValue[]): string;
export { Badge, type BadgeProps, type BadgeVariant, Button, type ButtonProps, type ButtonSize, type ButtonVariant, Card, CardContent, CardDescription, CardFooter, CardHeader, type CardProps, CardTitle, type ClassValue, Dialog, type DialogProps, Input, type InputProps, MultiSelect, type MultiSelectProps, type ResolvedThemeMode, Select, type SelectItemOption, type SelectProps, type StoredThemeState, TSTACK_THEME_STORAGE_KEY, Textarea, type TextareaProps, type ThemeContextValue, type ThemeId, type ThemeMode, ThemeProvider, type ThemeProviderProps, ThemeToggle, type ThemeToggleProps, applyStoredTheme, cn, parseStoredTheme, resolveDarkMode, themes, useTheme };
```
