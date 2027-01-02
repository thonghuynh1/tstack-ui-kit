import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  ProjectionChangeList,
  ProjectionEntity,
  ProjectionGraph,
  ProjectionNode,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../index.ts";
import type {
  AccordionNode,
  GraphNodeChangeLine,
  GridCols,
  MockupNode,
  PopoverNode,
  ProjectionGraphNode,
  TableNode,
  TabsNode,
  TooltipNode,
} from "./json-types.ts";
import { COLS_FOUR, COLS_ONE, COLS_THREE, COLS_TWO } from "./json-types.ts";
import {
  JsonDropdownField,
  renderAlert,
  renderCheckbox,
  renderDeltaCounters,
  renderDiffBadge,
  renderEmptyState,
  renderSegmented,
  renderSlider,
  renderToggleGroup,
} from "./json-renderer-extended-a.tsx";
import type { ProjectionChangeItem, ProjectionDiffSpec } from "../../index.ts";
import { interpolateText, readStringState } from "./json-state.ts";
import type { JSX } from "react";
import type { RenderCtx } from "./json-renderer-controls.tsx";
import { renderEvidenceGallery } from "./json-renderer-evidence.tsx";

const FIRST_INDEX = 0;

function readFirstTabValue(node: TabsNode): string {
  if (typeof node.defaultValue === "string") {
    return node.defaultValue;
  }
  const first = node.items[FIRST_INDEX];
  if (first) {
    return first.value;
  }
  return "";
}

function renderTabs(node: TabsNode, ctx: RenderCtx): JSX.Element {
  const fallback = readFirstTabValue(node);
  const tabsProps: { defaultValue?: string; onValueChange?: (val: string) => void; value?: string } = {};
  if (typeof node.bind === "string") {
    const bindKey = node.bind;
    tabsProps.value = readStringState(ctx.state, bindKey) || fallback;
    tabsProps.onValueChange = (next: string): void => {
      ctx.setField(bindKey, next);
    };
  } else {
    tabsProps.defaultValue = fallback;
  }
  return (
    <Tabs className={node.className ?? ""} {...tabsProps}>
      <TabsList variant={node.variant ?? "default"}>
        {node.items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {interpolateText(item.label, ctx.state)}
          </TabsTrigger>
        ))}
      </TabsList>
      {node.items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          <div className="flex flex-col gap-3">{ctx.renderNodes(item.children)}</div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function renderTableCaption(caption: string | null, ctx: RenderCtx): JSX.Element | null {
  if (caption === null) {
    return null;
  }
  return <TableCaption>{interpolateText(caption, ctx.state)}</TableCaption>;
}

function renderTableCellValue(cell: string | MockupNode, ctx: RenderCtx): JSX.Element | string {
  if (typeof cell === "string") {
    return interpolateText(cell, ctx.state);
  }
  return <span className="inline-flex items-center gap-1">{ctx.renderNodes([cell])}</span>;
}

function renderTable(node: TableNode, ctx: RenderCtx): JSX.Element {
  return (
    <Table className={node.className ?? ""}>
      {renderTableCaption(node.caption ?? null, ctx)}
      <TableHeader>
        <TableRow>
          {node.columns.map((col, index) => (
            <TableHead key={`col-${String(index)}`}>{interpolateText(col, ctx.state)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {node.rows.map((row, rowIdx) => (
          <TableRow key={`row-${String(rowIdx)}`}>
            {row.map((cell, cellIdx) => (
              <TableCell key={`cell-${String(rowIdx)}-${String(cellIdx)}`}>{renderTableCellValue(cell, ctx)}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function renderPopoverDesc(description: string | null, ctx: RenderCtx): JSX.Element | null {
  if (description === null) {
    return null;
  }
  return <PopoverDescription>{interpolateText(description, ctx.state)}</PopoverDescription>;
}

function renderPopoverBody(children: readonly MockupNode[] | null, ctx: RenderCtx): JSX.Element | null {
  if (children === null) {
    return null;
  }
  return <div className="flex flex-col gap-2">{ctx.renderNodes(children)}</div>;
}

function renderPopover(node: PopoverNode, ctx: RenderCtx): JSX.Element {
  return (
    <Popover>
      <PopoverTrigger>{interpolateText(node.triggerLabel, ctx.state)}</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{interpolateText(node.title, ctx.state)}</PopoverTitle>
          {renderPopoverDesc(node.description ?? null, ctx)}
        </PopoverHeader>
        {renderPopoverBody(node.children ?? null, ctx)}
      </PopoverContent>
    </Popover>
  );
}

function renderTooltip(node: TooltipNode, ctx: RenderCtx): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger>
        <Button size="sm" variant="outline">
          {interpolateText(node.label, ctx.state)}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{interpolateText(node.content, ctx.state)}</TooltipContent>
    </Tooltip>
  );
}

function renderExtendedGroupA(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "alert") {
    return renderAlert(node, ctx);
  }
  if (node.type === "checkbox") {
    return renderCheckbox(node, ctx);
  }
  if (node.type === "slider") {
    return renderSlider(node, ctx);
  }
  if (node.type === "dropdown") {
    return <JsonDropdownField ctx={ctx} node={node} />;
  }
  return null;
}

function renderExtendedGroupB(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "toggle-group") {
    return renderToggleGroup(node, ctx);
  }
  if (node.type === "segmented-control") {
    return renderSegmented(node, ctx);
  }
  if (node.type === "tabs") {
    return renderTabs(node, ctx);
  }
  if (node.type === "table") {
    return renderTable(node, ctx);
  }
  return null;
}

function renderAccordion(node: AccordionNode, ctx: RenderCtx): JSX.Element {
  return (
    <Accordion className={node.className ?? ""} defaultValue={node.defaultOpen ?? []} type={node.mode ?? "multiple"}>
      {node.items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{interpolateText(item.label, ctx.state)}</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">{ctx.renderNodes(item.children)}</div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function renderExtendedGroupC(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "accordion") {
    return renderAccordion(node, ctx);
  }
  if (node.type === "popover") {
    return renderPopover(node, ctx);
  }
  if (node.type === "tooltip") {
    return renderTooltip(node, ctx);
  }
  if (node.type === "diff-badge") {
    return renderDiffBadge(node, ctx);
  }
  return null;
}

function subtitleProp(subtitle: string | undefined, ctx: RenderCtx): { readonly subtitle?: string } {
  if (typeof subtitle === "string") {
    return { subtitle: interpolateText(subtitle, ctx.state) };
  }
  return {};
}

const GRAPH_COLS_CLASSES: Readonly<Record<GridCols, string>> = {
  [COLS_FOUR]: "grid-cols-1 @[500px]:grid-cols-2 @[760px]:grid-cols-4",
  [COLS_ONE]: "grid-cols-1",
  [COLS_THREE]: "grid-cols-1 @[460px]:grid-cols-2 @[600px]:grid-cols-3",
  [COLS_TWO]: "grid-cols-1 @[520px]:grid-cols-2",
};

function toProjectionChangeItem(line: GraphNodeChangeLine, ctx: RenderCtx): ProjectionChangeItem {
  const base: {
    diff?: ProjectionDiffSpec;
    kind: ProjectionChangeItem["kind"];
    onClick?: () => void;
    tag?: string;
    text: string;
  } = {
    kind: line.kind,
    text: interpolateText(line.text, ctx.state),
  };
  if (typeof line.tag === "string") {
    base.tag = line.tag;
  }
  if (line.diff) {
    base.diff = line.diff;
  }
  if (line.action) {
    const { action } = line;
    base.onClick = (): void => {
      ctx.dispatch(action);
    };
  }
  return base;
}

function renderNodeChanges(changes: readonly GraphNodeChangeLine[] | undefined, ctx: RenderCtx): JSX.Element | null {
  if (!changes || changes.length === FIRST_INDEX) {
    return null;
  }
  return <ProjectionChangeList items={changes.map((line) => toProjectionChangeItem(line, ctx))} />;
}

function footerProp(footer: string | undefined, ctx: RenderCtx): { readonly footer?: string } {
  if (typeof footer === "string") {
    return { footer: interpolateText(footer, ctx.state) };
  }
  return {};
}

function renderProjectionGraph(node: ProjectionGraphNode, ctx: RenderCtx): JSX.Element {
  const colsClass = GRAPH_COLS_CLASSES[node.cols ?? COLS_THREE];
  return (
    <ProjectionGraph className="py-2" edges={node.edges}>
      <div className={`grid items-start gap-x-24 gap-y-14 ${colsClass}`}>
        {node.nodes.map((item) => (
          <ProjectionNode key={item.key} nodeKey={item.key}>
            <ProjectionEntity
              status={item.status ?? "neutral"}
              {...subtitleProp(item.subtitle, ctx)}
              {...footerProp(item.footer, ctx)}
              title={interpolateText(item.title, ctx.state)}
            >
              {renderNodeChanges(item.changes, ctx)}
            </ProjectionEntity>
          </ProjectionNode>
        ))}
      </div>
    </ProjectionGraph>
  );
}

function renderExtendedGroupD(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  if (node.type === "empty-state") {
    return renderEmptyState(node, ctx);
  }
  if (node.type === "evidence-gallery") {
    return renderEvidenceGallery(node, ctx);
  }
  if (node.type === "delta-counters") {
    return renderDeltaCounters(node);
  }
  if (node.type === "projection-graph") {
    return renderProjectionGraph(node, ctx);
  }
  return null;
}

function renderExtendedNode(node: MockupNode, ctx: RenderCtx): JSX.Element | null {
  return (
    renderExtendedGroupD(node, ctx) ??
    renderExtendedGroupA(node, ctx) ??
    renderExtendedGroupB(node, ctx) ??
    renderExtendedGroupC(node, ctx)
  );
}

export { renderExtendedNode };
