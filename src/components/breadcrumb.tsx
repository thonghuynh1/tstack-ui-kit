import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

type BreadcrumbProps = ComponentProps<"nav">;
type BreadcrumbListProps = ComponentProps<"ol">;
type BreadcrumbItemProps = ComponentProps<"li">;
type BreadcrumbLinkProps = ComponentProps<"a">;
type BreadcrumbButtonProps = ComponentProps<"button">;
type BreadcrumbPageProps = ComponentProps<"span">;
type BreadcrumbSeparatorProps = ComponentProps<"li">;
type BreadcrumbEllipsisProps = ComponentProps<"span">;

const CRUMB_INTERACTIVE_BASE =
  "inline-flex cursor-pointer items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

function Breadcrumb({ className, ...props }: BreadcrumbProps): JSX.Element {
  return <nav aria-label="breadcrumb" className={cn("min-w-0", className)} data-slot="breadcrumb" {...props} />;
}

function BreadcrumbList({ className, ...props }: BreadcrumbListProps): JSX.Element {
  return (
    <ol
      className={cn("flex flex-wrap items-center gap-1 text-xs text-muted-foreground", className)}
      data-slot="breadcrumb-list"
      {...props}
    />
  );
}

function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps): JSX.Element {
  return <li className={cn("inline-flex items-center gap-1", className)} data-slot="breadcrumb-item" {...props} />;
}

function BreadcrumbLink({ className, ...props }: BreadcrumbLinkProps): JSX.Element {
  return <a className={cn(CRUMB_INTERACTIVE_BASE, className)} data-slot="breadcrumb-link" {...props} />;
}

function BreadcrumbButton({ className, type = "button", ...props }: BreadcrumbButtonProps): JSX.Element {
  return (
    <button className={cn(CRUMB_INTERACTIVE_BASE, className)} data-slot="breadcrumb-button" type={type} {...props} />
  );
}

function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps): JSX.Element {
  return (
    <span
      aria-current="page"
      aria-disabled="true"
      className={cn("inline-flex items-center px-1.5 py-0.5 text-xs font-semibold text-foreground", className)}
      data-slot="breadcrumb-page"
      role="link"
      {...props}
    />
  );
}

function BreadcrumbSeparator({ children, className, ...props }: BreadcrumbSeparatorProps): JSX.Element {
  return (
    <li
      aria-hidden="true"
      className={cn("inline-flex select-none items-center text-xs text-[color:var(--ink-3)]", className)}
      data-slot="breadcrumb-separator"
      role="presentation"
      {...props}
    >
      {children ?? "/"}
    </li>
  );
}

function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 select-none items-center justify-center rounded-sm text-xs text-muted-foreground",
        className,
      )}
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      {...props}
    >
      …
    </span>
  );
}

export {
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
};
export type {
  BreadcrumbButtonProps,
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
};
