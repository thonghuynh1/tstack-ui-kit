import type { ComponentProps, JSX } from "react";
import { cn } from "../lib/cn.ts";

interface TableProps extends ComponentProps<"table"> {
  readonly containerClassName?: string;
}

function Table({ className, containerClassName, ...props }: TableProps): JSX.Element {
  return (
    <div
      className={cn("relative w-full overflow-x-auto rounded-lg border border-border bg-card", containerClassName)}
      data-slot="table-container"
    >
      <table className={cn("w-full caption-bottom text-sm", className)} data-slot="table" {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }: ComponentProps<"thead">): JSX.Element {
  return (
    <thead
      className={cn("bg-[var(--surface-header)]/50 [&_tr]:border-b", className)}
      data-slot="table-header"
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">): JSX.Element {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} data-slot="table-body" {...props} />;
}

function TableFooter({ className, ...props }: ComponentProps<"tfoot">): JSX.Element {
  return (
    <tfoot
      className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
      data-slot="table-footer"
      {...props}
    />
  );
}

function TableRow({ className, ...props }: ComponentProps<"tr">): JSX.Element {
  return (
    <tr
      className={cn(
        "border-b border-border transition-colors hover:bg-muted/50 data-[state=selected]:bg-accent/60",
        className,
      )}
      data-slot="table-row"
      {...props}
    />
  );
}

function TableHead({ className, ...props }: ComponentProps<"th">): JSX.Element {
  return (
    <th
      className={cn(
        "h-9 px-3 text-left align-middle text-xs font-semibold whitespace-nowrap text-muted-foreground",
        className,
      )}
      data-slot="table-head"
      {...props}
    />
  );
}

function TableCell({ className, ...props }: ComponentProps<"td">): JSX.Element {
  return (
    <td className={cn("px-3 py-2 align-middle text-sm text-foreground", className)} data-slot="table-cell" {...props} />
  );
}

function TableCaption({ className, ...props }: ComponentProps<"caption">): JSX.Element {
  return (
    <caption className={cn("py-2 text-xs text-muted-foreground", className)} data-slot="table-caption" {...props} />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
export type { TableProps };
