import {
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Dialog as UiSdkDialog,
} from "@ui-sdk/react/dialog";
import type { JSX, ReactNode } from "react";
import { CloseIcon } from "./icons.tsx";
import { cn } from "../lib/cn.ts";
import { definedProps } from "../lib/props.ts";

type DialogSize = "sm" | "default" | "lg" | "xl";

interface DialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly size?: DialogSize;
  readonly className?: string;
}

const DIALOG_BACKDROP_BASE =
  "fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";

const DIALOG_CONTENT_BASE =
  "fixed top-1/2 left-1/2 z-50 flex max-h-[86vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";

const DIALOG_SIZE_CLASSES: Readonly<Record<DialogSize, string>> = {
  default: "max-w-lg",
  lg: "max-w-2xl",
  sm: "max-w-sm",
  xl: "max-w-4xl",
};

function DialogFooter({ footer = null }: { readonly footer?: ReactNode }): JSX.Element | null {
  if (footer === null || footer === false) {
    return null;
  }
  return (
    <div
      className="mt-5 flex shrink-0 items-center justify-end gap-2 border-t border-border pt-4"
      data-slot="dialog-footer"
    >
      {footer}
    </div>
  );
}

function DialogBodyDescription({ description = null }: { readonly description?: ReactNode }): JSX.Element | null {
  if (description === null || description === false || description === "") {
    return null;
  }
  return <DialogDescription className="text-sm text-muted-foreground">{description}</DialogDescription>;
}

function Dialog({
  children,
  className,
  description,
  footer,
  onOpenChange,
  open,
  size = "default",
  title,
}: DialogProps): JSX.Element {
  return (
    <UiSdkDialog onOpenChange={onOpenChange} open={open}>
      <DialogBackdrop className={DIALOG_BACKDROP_BASE} />
      <DialogContent className={cn(DIALOG_CONTENT_BASE, DIALOG_SIZE_CLASSES[size], className)}>
        <div className="flex shrink-0 items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="text-base font-semibold text-foreground">{title}</DialogTitle>
            <DialogBodyDescription {...definedProps({ description })} />
          </div>
          <DialogClose
            aria-label="Close"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CloseIcon aria-hidden="true" className="size-4" />
          </DialogClose>
        </div>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">{children}</div>
        <DialogFooter {...definedProps({ footer })} />
      </DialogContent>
    </UiSdkDialog>
  );
}

export { Dialog };
export type { DialogProps, DialogSize };
