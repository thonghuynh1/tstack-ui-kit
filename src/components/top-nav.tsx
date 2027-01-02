import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type TopNavProps = ComponentProps<"header">;
type TopNavBarProps = ComponentProps<"div">;
type TopNavBrandProps = ComponentProps<"div">;
type TopNavLinksProps = ComponentProps<"nav">;
type TopNavActionsProps = ComponentProps<"div">;
type TopNavSubBarProps = ComponentProps<"div">;

interface TopNavItemProps extends ComponentProps<"a"> {
  readonly active?: boolean;
}

const NAV_ITEM_BASE =
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";

function navItemStateClass(active: boolean): string {
  if (active) {
    return "bg-secondary font-semibold text-foreground";
  }
  return "text-muted-foreground hover:bg-accent hover:text-foreground";
}

function navItemCurrentAttr(active: boolean): { readonly "aria-current"?: "page" } {
  if (active) {
    return { "aria-current": "page" };
  }
  return {};
}

function TopNav({ className, ...props }: TopNavProps): JSX.Element {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex w-full shrink-0 flex-col border-b border-border bg-background/95 backdrop-blur-xs",
        className,
      )}
      data-slot="top-nav"
      {...props}
    />
  );
}

function TopNavBar({ className, ...props }: TopNavBarProps): JSX.Element {
  return (
    <div
      className={cn("flex min-h-12 flex-wrap items-center justify-between gap-3 px-4 py-2 md:px-5", className)}
      data-slot="top-nav-bar"
      {...props}
    />
  );
}

function TopNavBrand({ className, ...props }: TopNavBrandProps): JSX.Element {
  return (
    <div
      className={cn("inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground", className)}
      data-slot="top-nav-brand"
      {...props}
    />
  );
}

function TopNavLinks({ className, ...props }: TopNavLinksProps): JSX.Element {
  return (
    <nav
      aria-label="Primary"
      className={cn("flex flex-wrap items-center gap-1", className)}
      data-slot="top-nav-links"
      {...props}
    />
  );
}

function TopNavItem({ active = false, className, ...props }: TopNavItemProps): JSX.Element {
  return (
    <a
      className={cn(NAV_ITEM_BASE, navItemStateClass(active), className)}
      data-active={String(active)}
      data-slot="top-nav-item"
      {...navItemCurrentAttr(active)}
      {...props}
    />
  );
}

function TopNavActions({ className, ...props }: TopNavActionsProps): JSX.Element {
  return <div className={cn("flex flex-wrap items-center gap-2", className)} data-slot="top-nav-actions" {...props} />;
}

function TopNavSubBar({ className, ...props }: TopNavSubBarProps): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[var(--surface-subtle)] px-4 py-1.5 md:px-5",
        className,
      )}
      data-slot="top-nav-sub-bar"
      {...props}
    />
  );
}

export { TopNav, TopNavActions, TopNavBar, TopNavBrand, TopNavItem, TopNavLinks, TopNavSubBar };
export type {
  TopNavActionsProps,
  TopNavBarProps,
  TopNavBrandProps,
  TopNavItemProps,
  TopNavLinksProps,
  TopNavProps,
  TopNavSubBarProps,
};
