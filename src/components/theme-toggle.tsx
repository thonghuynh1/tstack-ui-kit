import type { ComponentProps, JSX, MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "../lib/cn.ts";
import { useTheme } from "../lib/theme.ts";

interface ThemeToggleProps extends Omit<ComponentProps<"button">, "children"> {
  readonly label?: string;
}

function defaultToggleLabel(isDark: boolean): string {
  if (isDark) {
    return "Switch to light mode";
  }
  return "Switch to dark mode";
}

function ToggleIcon({ isDark }: { readonly isDark: boolean }): JSX.Element {
  if (isDark) {
    return <Sun aria-hidden="true" className="size-4" />;
  }
  return <Moon aria-hidden="true" className="size-4" />;
}

function ThemeToggle({
  "aria-label": ariaLabel,
  className,
  label,
  onClick,
  type = "button",
  ...props
}: ThemeToggleProps): JSX.Element {
  const { resolvedMode, toggleMode } = useTheme();
  const isDark = resolvedMode === "dark";
  const resolvedLabel = ariaLabel ?? label ?? defaultToggleLabel(isDark);

  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    toggleMode();
    if (onClick) {
      onClick(event);
    }
  }

  return (
    <button
      aria-label={resolvedLabel}
      aria-pressed={isDark}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-mode={resolvedMode}
      data-slot="theme-toggle"
      onClick={handleClick}
      type={type}
      {...props}
    >
      <ToggleIcon isDark={isDark} />
    </button>
  );
}

export { ThemeToggle };
export type { ThemeToggleProps };
