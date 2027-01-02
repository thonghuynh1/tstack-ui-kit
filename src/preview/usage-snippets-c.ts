import type { UsageSnippet } from "./usage-snippets-a.ts";
import { toJsonSpec } from "./usage-snippets-a.ts";

const USAGE_PART_C: Readonly<Record<string, UsageSnippet>> = {
  "diff-delta": {
    json: toJsonSpec({
      root: {
        children: [
          {
            children: [
              { status: "added", type: "diff-badge" },
              { status: "modified", type: "diff-badge" },
              { status: "removed", type: "diff-badge" },
              { status: "moved", type: "diff-badge" },
            ],
            type: "row",
          },
          {
            children: [
              { content: "6 entities", tone: "muted", type: "text" },
              { added: 3, modified: 2, moved: 1, removed: 1, type: "delta-counters" },
            ],
            type: "row",
          },
        ],
        type: "stack",
      },
      slug: "usage-diff-delta",
      state: {},
      title: "DiffBadge & DeltaCounters Usage",
    }),
    title: "DiffBadge & DeltaCounters",
    tsx: `import { DeltaCounters, DiffBadge } from "tstack-ui-kit";

<div className="flex flex-wrap items-center gap-2">
  <DiffBadge status="added" />
  <DiffBadge status="modified" />
  <DiffBadge status="removed" />
  <DiffBadge status="moved" />
</div>

<DeltaCounters added={3} modified={2} removed={1} moved={1} />`,
  },
  "empty-state": {
    json: toJsonSpec({
      root: {
        children: [{ label: "Reset Filters", size: "sm", type: "button", variant: "outline" }],
        className: "border-dashed",
        description: "No items matched your filter. Try widening the date window.",
        size: "default",
        title: "No records found",
        type: "empty-state",
      },
      slug: "usage-empty-state",
      state: {},
      title: "EmptyState Usage",
    }),
    title: "EmptyState",
    tsx: `import { Button, EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateTitle } from "tstack-ui-kit";

<EmptyState className="border-dashed" size="default">
  <EmptyStateTitle>No records found</EmptyStateTitle>
  <EmptyStateDescription>No items matched your filter.</EmptyStateDescription>
  <EmptyStateAction>
    <Button size="sm" variant="outline">Reset Filters</Button>
  </EmptyStateAction>
</EmptyState>`,
  },
  navigation: {
    json: toJsonSpec({
      root: {
        children: [
          {
            children: [
              { content: "Fabric", tone: "heading", type: "text" },
              { label: "Waiter Board", size: "sm", type: "button", variant: "secondary" },
              { label: "Projections (3)", size: "sm", type: "button", variant: "ghost" },
              { label: "UI Kit", size: "sm", type: "button", variant: "ghost" },
            ],
            className: "border-b border-border pb-2",
            type: "row",
          },
          {
            children: [{ content: "Fabric / Waiter Board / Order #418", tone: "muted", type: "text" }],
            type: "row",
          },
        ],
        gap: "sm",
        type: "stack",
      },
      slug: "usage-navigation",
      state: {},
      title: "TopNav & Breadcrumb Usage",
    }),
    title: "TopNav & Breadcrumb",
    tsx: `import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator, Separator, TopNav,
  TopNavActions, TopNavBar, TopNavBrand, TopNavItem, TopNavLinks, TopNavSubBar,
} from "tstack-ui-kit";

<TopNav>
  <TopNavBar>
    <div className="flex items-center gap-2.5">
      <TopNavBrand>Fabric</TopNavBrand>
      <Separator className="h-4" orientation="vertical" />
      <TopNavLinks>
        <TopNavItem active href="/">Waiter Board</TopNavItem>
        <TopNavItem href="/projections">Projections</TopNavItem>
        <TopNavItem href="/ui-kit">UI Kit</TopNavItem>
      </TopNavLinks>
    </div>
    <TopNavActions>{/* theme toggle, user */}</TopNavActions>
  </TopNavBar>
  <TopNavSubBar>
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">Fabric</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Waiter Board</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </TopNavSubBar>
</TopNav>`,
  },
  "projection-graph": {
    json: toJsonSpec({
      root: {
        cols: 2,
        edges: [
          { from: "gateway", status: "added", to: "queue" },
          { from: "gateway", status: "modified", to: "orders" },
          { from: "orders", status: "removed", to: "legacy" },
        ],
        nodes: [
          { key: "gateway", status: "neutral", subtitle: "Gateway", title: "@shop/api-gateway" },
          { key: "queue", status: "added", subtitle: "Service", title: "@shop/event-queue" },
          { key: "orders", status: "modified", subtitle: "Service", title: "@shop/orders-api" },
          { key: "legacy", status: "removed", subtitle: "Deprecated", title: "@shop/legacy-sync" },
        ],
        type: "projection-graph",
      },
      slug: "usage-projection-graph",
      state: {},
      title: "ProjectionGraph Usage",
    }),
    title: "ProjectionFrame, ProjectionEntity & ProjectionGraph",
    tsx: `import {
  DeltaCounters, DiffBadge, ProjectionCanvas, ProjectionEntity,
  ProjectionFrame, ProjectionGraph, ProjectionLegend, ProjectionNode, ProjectionToolbar,
} from "tstack-ui-kit";

<ProjectionFrame>
  <ProjectionToolbar>
    <span>Architecture</span>
  </ProjectionToolbar>
  <ProjectionCanvas>
    <ProjectionGraph
      edges={[
        { from: "gateway", to: "queue", status: "added" },
        { from: "gateway", to: "orders", status: "modified" },
      ]}
    >
      <div className="grid grid-cols-2 gap-10">
        <ProjectionNode nodeKey="gateway">
          <ProjectionEntity title="Gateway">@shop/api-gateway</ProjectionEntity>
        </ProjectionNode>
        <ProjectionNode nodeKey="queue">
          <ProjectionEntity title="Service" status="added" footer={<DiffBadge status="added" />}>
            @shop/event-queue
          </ProjectionEntity>
        </ProjectionNode>
      </div>
    </ProjectionGraph>
  </ProjectionCanvas>
  <ProjectionLegend>
    <span>2 entities</span>
    <DeltaCounters added={1} />
  </ProjectionLegend>
</ProjectionFrame>`,
  },
  resizable: {
    json: toJsonSpec({
      root: {
        children: [
          {
            children: [{ content: "Primary pane (default 62%)", tone: "muted", type: "text" }],
            size: "sm",
            title: "Preview Canvas",
            type: "card",
          },
          {
            children: [{ content: "Secondary pane (38%)", tone: "muted", type: "text" }],
            size: "sm",
            title: "Inspector / JSON",
            type: "card",
          },
        ],
        cols: 2,
        type: "grid",
      },
      slug: "usage-resizable",
      state: {},
      title: "Resizable Split Layout",
    }),
    title: "Resizable, ResizablePanel & ResizableHandle",
    tsx: `import { Resizable, ResizableHandle, ResizablePanel } from "tstack-ui-kit";

<Resizable className="h-96" defaultSize={64} minSize={30} maxSize={85}>
  <ResizablePanel panel="primary">
    <div>Mockup Preview</div>
  </ResizablePanel>
  <ResizableHandle />
  <ResizablePanel panel="secondary">
    <div>Live JSON Spec</div>
  </ResizablePanel>
</Resizable>`,
  },
  segmented: {
    json: toJsonSpec({
      root: {
        children: [
          {
            bind: "scope",
            options: [
              { label: "Changes", value: "changes" },
              { label: "All", value: "all" },
            ],
            type: "segmented-control",
          },
          {
            bind: "layout",
            options: [
              { label: "Graph", value: "graph" },
              { label: "List", value: "list" },
              { label: "Table", value: "table" },
            ],
            type: "segmented-control",
          },
        ],
        type: "stack",
      },
      slug: "usage-segmented",
      state: { layout: "graph", scope: "changes" },
      title: "SegmentedControl Usage",
    }),
    title: "SegmentedControl",
    tsx: `import { SegmentedControl, SegmentedControlItem } from "tstack-ui-kit";

<SegmentedControl aria-label="Diff scope" value={scope} onValueChange={setScope}>
  <SegmentedControlItem value="changes">Changes</SegmentedControlItem>
  <SegmentedControlItem value="all">All</SegmentedControlItem>
</SegmentedControl>`,
  },
};

export { USAGE_PART_C };
