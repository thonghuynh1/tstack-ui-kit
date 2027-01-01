import { Badge, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, cn } from "../../index.ts";
import { COLS_FOUR, COLS_ONE, COLS_THREE, COLS_TWO } from "./json-types.ts";
import type {
  CardNode,
  GridCols,
  GridNode,
  MockupNode,
  MockupSpec,
  MockupState,
  RowNode,
  StackNode,
} from "./json-types.ts";
import { applyAction, interpolateText, matchesCondition } from "./json-state.ts";
import {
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
} from "./json-renderer-controls.tsx";
import type { JSX } from "react";
import type { RenderCtx } from "./json-renderer-controls.tsx";
import { renderExtendedNode } from "./json-renderer-extended.tsx";
import { useState } from "react";

const GAP_CLASSES: Readonly<Record<"sm" | "md" | "lg", string>> = {
  lg: "gap-5",
  md: "gap-3.5",
  sm: "gap-2",
};

const JUSTIFY_CLASSES: Readonly<Record<"start" | "between" | "end", string>> = {
  between: "justify-between",
  end: "justify-end",
  start: "justify-start",
};

const GRID_CLASSES: Readonly<Record<GridCols, string>> = {
  [COLS_FOUR]: "grid-cols-1 @[480px]:grid-cols-2 @[760px]:grid-cols-4",
  [COLS_ONE]: "grid-cols-1",
  [COLS_THREE]: "grid-cols-1 @[500px]:grid-cols-2 @[700px]:grid-cols-3",
  [COLS_TWO]: "grid-cols-1 @[500px]:grid-cols-2",
};

function renderCardTitle(node: CardNode, ctx: RenderCtx): JSX.Element | null {
  if (typeof node.title !== "string") {
    return null;
  }
  return <CardTitle>{interpolateText(node.title, ctx.state)}</CardTitle>;
}

function renderCardDescription(node: CardNode, ctx: RenderCtx): JSX.Element | null {
  if (typeof node.description !== "string") {
    return null;
  }
  return <CardDescription>{interpolateText(node.description, ctx.state)}</CardDescription>;
}

function renderCardBadge(node: CardNode, ctx: RenderCtx): JSX.Element | null {
  if (!node.badge) {
    return null;
  }
  return <Badge variant={node.badge.variant ?? "secondary"}>{interpolateText(node.badge.label, ctx.state)}</Badge>;
}

function renderCardHeader(node: CardNode, ctx: RenderCtx): JSX.Element | null {
  const titleEl = renderCardTitle(node, ctx);
  const descEl = renderCardDescription(node, ctx);
  const badgeEl = renderCardBadge(node, ctx);
  if (titleEl === null && descEl === null && badgeEl === null) {
    return null;
  }
  return (
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          {titleEl}
          {descEl}
        </div>
        {badgeEl}
      </div>
    </CardHeader>
  );
}

function renderCardFooter(node: CardNode, ctx: RenderCtx): JSX.Element | null {
  if (!node.footer) {
    return null;
  }
  return (
    <CardFooter className="flex flex-wrap items-center justify-between gap-2">
      {ctx.renderNodes(node.footer)}
    </CardFooter>
  );
}

function renderCard(node: CardNode, ctx: RenderCtx): JSX.Element {
  return (
    <Card className={node.className ?? ""} size={node.size ?? "default"}>
      {renderCardHeader(node, ctx)}
      <CardContent className="flex flex-col gap-3.5">{ctx.renderNodes(node.children)}</CardContent>
      {renderCardFooter(node, ctx)}
    </Card>
  );
}

function renderStack(node: StackNode, ctx: RenderCtx): JSX.Element {
  return (
    <div className={cn("flex flex-col", GAP_CLASSES[node.gap ?? "md"], node.className)}>
      {ctx.renderNodes(node.children)}
    </div>
  );
}

function renderRow(node: RowNode, ctx: RenderCtx): JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center",
        GAP_CLASSES[node.gap ?? "sm"],
        JUSTIFY_CLASSES[node.justify ?? "start"],
        node.className,
      )}
    >
      {ctx.renderNodes(node.children)}
    </div>
  );
}

function renderGrid(node: GridNode, ctx: RenderCtx): JSX.Element {
  return (
    <div className={cn("grid gap-3", GRID_CLASSES[node.cols ?? COLS_TWO], node.className)}>
      {ctx.renderNodes(node.children)}
    </div>
  );
}

function renderLayoutNode(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "stack") {
    return renderStack(node, ctx);
  }
  if (node.type === "row") {
    return renderRow(node, ctx);
  }
  if (node.type === "grid") {
    return renderGrid(node, ctx);
  }
  if (node.type === "card") {
    return renderCard(node, ctx);
  }
  return null;
}

function renderDisplayNode(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "divider") {
    return <hr className={cn("border-border", node.className)} />;
  }
  if (node.type === "stat") {
    return renderStat(node, ctx);
  }
  if (node.type === "text") {
    return renderText(node, ctx);
  }
  if (node.type === "badge") {
    return renderBadge(node, ctx);
  }
  return null;
}

function renderControlA(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "button") {
    return renderButton(node, ctx);
  }
  if (node.type === "input") {
    return renderInput(node, ctx);
  }
  if (node.type === "search-input") {
    return renderSearchInput(node, ctx);
  }
  if (node.type === "textarea") {
    return renderTextarea(node, ctx);
  }
  return null;
}

function renderControlB(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "select") {
    return renderSelect(node, ctx);
  }
  if (node.type === "multi-select") {
    return renderMultiSelect(node, ctx);
  }
  if (node.type === "dialog") {
    return renderDialog(node, ctx);
  }
  return null;
}

function renderNodeBody(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  const primary = renderLayoutNode(node, ctx) ?? renderDisplayNode(node, ctx);
  if (primary !== null) {
    return primary;
  }
  const controls = renderControlA(node, ctx) ?? renderControlB(node, ctx);
  if (controls !== null) {
    return controls;
  }
  return renderExtendedNode(node, ctx);
}

function renderSingleNode(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (!matchesCondition(node.when ?? null, ctx.state)) {
    return null;
  }
  return renderNodeBody(node, ctx);
}

function readNodeKey(node: MockupNode, index: number): string {
  return node.nodeKey ?? `${node.type}-${String(index)}`;
}

function JsonMockupRenderer({ spec }: { readonly spec: MockupSpec }): JSX.Element | null {
  const [state, setState] = useState<MockupState>(spec.state);

  const ctx: RenderCtx = {
    dispatch(action) {
      setState((current) => applyAction(current, action, spec.state));
    },
    renderNodes(nodes) {
      return nodes.map((child, index) => (
        <span className="contents" key={readNodeKey(child, index)}>
          {renderSingleNode(child, ctx)}
        </span>
      ));
    },
    setField(key, value) {
      setState((current) => ({ ...current, [key]: value }));
    },
    state,
  };

  return renderSingleNode(spec.root, ctx);
}

export { JsonMockupRenderer };
