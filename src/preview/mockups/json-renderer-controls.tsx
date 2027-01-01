import { Badge, Button, Dialog, Input, MultiSelect, SearchInput, Select, Textarea, cn } from "../../index.ts";
import type {
  BadgeNode,
  ButtonNode,
  DialogNode,
  InputNode,
  MockupAction,
  MockupNode,
  MockupState,
  MultiSelectNode,
  SearchInputNode,
  SelectNode,
  StatNode,
  StateValue,
  TextNode,
  TextareaNode,
} from "./json-types.ts";
import { interpolateText, readBooleanState, readStringListState, readStringState } from "./json-state.ts";
import type { JSX } from "react";

interface RenderCtx {
  readonly dispatch: (action: MockupAction) => void;
  readonly renderNodes: (nodes: readonly MockupNode[]) => readonly (JSX.Element | null)[];
  readonly setField: (key: string, value: StateValue) => void;
  readonly state: MockupState;
}

const TONE_CLASSES: Readonly<Record<"default" | "muted" | "heading" | "mono", string>> = {
  default: "text-sm text-foreground",
  heading: "text-base font-semibold text-foreground",
  mono: "font-mono text-xs text-muted-foreground",
  muted: "text-xs text-muted-foreground",
};

function renderFieldLabel(label: string | null): JSX.Element | null {
  if (label === null) {
    return null;
  }
  return <span className="text-xs font-medium text-muted-foreground">{label}</span>;
}

function renderStatBadge(node: StatNode, ctx: RenderCtx): JSX.Element | null {
  if (!node.badge) {
    return null;
  }
  return <Badge variant={node.badge.variant ?? "outline"}>{interpolateText(node.badge.label, ctx.state)}</Badge>;
}

function renderStatHint(node: StatNode, ctx: RenderCtx): JSX.Element | null {
  if (typeof node.hint !== "string") {
    return null;
  }
  return <span className="text-xs text-muted-foreground">{interpolateText(node.hint, ctx.state)}</span>;
}

function renderStat(node: StatNode, ctx: RenderCtx): JSX.Element {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card p-3", node.className)}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="truncate text-xs font-medium text-muted-foreground">
          {interpolateText(node.label, ctx.state)}
        </span>
        {renderStatBadge(node, ctx)}
      </div>
      <span className="truncate text-xl font-semibold tracking-tight text-foreground">
        {interpolateText(node.value, ctx.state)}
      </span>
      {renderStatHint(node, ctx)}
    </div>
  );
}

function renderText(node: TextNode, ctx: RenderCtx): JSX.Element {
  return (
    <p className={cn(TONE_CLASSES[node.tone ?? "default"], node.className)}>
      {interpolateText(node.content, ctx.state)}
    </p>
  );
}

function renderBadge(node: BadgeNode, ctx: RenderCtx): JSX.Element {
  return (
    <Badge className={node.className ?? ""} variant={node.variant ?? "secondary"}>
      {interpolateText(node.label, ctx.state)}
    </Badge>
  );
}

function renderButton(node: ButtonNode, ctx: RenderCtx): JSX.Element {
  return (
    <Button
      className={node.className ?? ""}
      onClick={() => {
        if (node.action) {
          ctx.dispatch(node.action);
        }
      }}
      size={node.size ?? "default"}
      variant={node.variant ?? "default"}
    >
      {interpolateText(node.label, ctx.state)}
    </Button>
  );
}

function buildPlaceholderProp(placeholder: string | null, state: MockupState): { readonly placeholder?: string } {
  if (placeholder === null) {
    return {};
  }
  return { placeholder: interpolateText(placeholder, state) };
}

function renderInput(node: InputNode, ctx: RenderCtx): JSX.Element {
  const placeholderProps = buildPlaceholderProp(node.placeholder ?? null, ctx.state);
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      {renderFieldLabel(node.label ?? null)}
      <Input
        {...placeholderProps}
        className={node.className ?? ""}
        onChange={(event) => {
          ctx.setField(node.bind, event.target.value);
        }}
        value={readStringState(ctx.state, node.bind)}
      />
    </label>
  );
}

function renderSearchInput(node: SearchInputNode, ctx: RenderCtx): JSX.Element {
  const placeholderProps = buildPlaceholderProp(node.placeholder ?? null, ctx.state);
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      {renderFieldLabel(node.label ?? null)}
      <SearchInput
        {...placeholderProps}
        className={node.className ?? ""}
        onValueChange={(next) => {
          ctx.setField(node.bind, next);
        }}
        value={readStringState(ctx.state, node.bind)}
      />
    </label>
  );
}

function renderTextarea(node: TextareaNode, ctx: RenderCtx): JSX.Element {
  const placeholderProps = buildPlaceholderProp(node.placeholder ?? null, ctx.state);
  const rowsProps: { rows?: number } = {};
  if (typeof node.rows === "number") {
    rowsProps.rows = node.rows;
  }
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      {renderFieldLabel(node.label ?? null)}
      <Textarea
        {...placeholderProps}
        {...rowsProps}
        className={node.className ?? ""}
        onChange={(event) => {
          ctx.setField(node.bind, event.target.value);
        }}
        value={readStringState(ctx.state, node.bind)}
      />
    </label>
  );
}

function renderSelect(node: SelectNode, ctx: RenderCtx): JSX.Element {
  const placeholderProps = buildPlaceholderProp(node.placeholder ?? null, ctx.state);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {renderFieldLabel(node.label ?? null)}
      <Select
        {...placeholderProps}
        className={node.className ?? ""}
        items={node.options}
        onValueChange={(next) => {
          ctx.setField(node.bind, next);
        }}
        value={readStringState(ctx.state, node.bind)}
      />
    </div>
  );
}

function renderMultiSelect(node: MultiSelectNode, ctx: RenderCtx): JSX.Element {
  const placeholderProps = buildPlaceholderProp(node.placeholder ?? null, ctx.state);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {renderFieldLabel(node.label ?? null)}
      <MultiSelect
        {...placeholderProps}
        className={node.className ?? ""}
        items={node.options}
        onValueChange={(next) => {
          ctx.setField(node.bind, next);
        }}
        value={readStringListState(ctx.state, node.bind)}
      />
    </div>
  );
}

function renderDialogBody(node: DialogNode, ctx: RenderCtx): JSX.Element | null {
  if (!node.children) {
    return null;
  }
  return <div className="flex flex-col gap-3">{ctx.renderNodes(node.children)}</div>;
}

function renderDialog(node: DialogNode, ctx: RenderCtx): JSX.Element {
  const isOpen = readBooleanState(ctx.state, node.openBind);
  const descProps: { description?: string } = {};
  if (typeof node.description === "string") {
    descProps.description = interpolateText(node.description, ctx.state);
  }
  return (
    <Dialog
      {...descProps}
      className={node.className ?? ""}
      footer={
        <>
          <Button
            onClick={() => {
              ctx.setField(node.openBind, false);
            }}
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (node.confirmAction) {
                ctx.dispatch(node.confirmAction);
              } else {
                ctx.setField(node.openBind, false);
              }
            }}
          >
            {node.confirmLabel ?? "Confirm"}
          </Button>
        </>
      }
      onOpenChange={(next) => {
        ctx.setField(node.openBind, next);
      }}
      open={isOpen}
      size={node.size ?? "default"}
      title={interpolateText(node.title, ctx.state)}
    >
      {renderDialogBody(node, ctx)}
    </Dialog>
  );
}

export {
  renderBadge,
  renderButton,
  renderDialog,
  renderInput,
  renderMultiSelect,
  renderSearchInput,
  renderSelect,
  renderStat,
  renderText,
  renderTextarea,
};
export type { RenderCtx };
