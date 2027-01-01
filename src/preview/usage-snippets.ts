import { USAGE_PART_A, toJsonSpec } from "./usage-snippets-a.ts";
import { USAGE_PART_C } from "./usage-snippets-c.ts";
import type { UsageSnippet } from "./usage-snippets-a.ts";

const USAGE_PART_B: Readonly<Record<string, UsageSnippet>> = {
  dropdown: {
    json: toJsonSpec({
      root: {
        bind: "surface",
        label: "Workspace Surface",
        options: [
          { label: "Waiter Board", value: "waiter" },
          { label: "Agent PR Triage", value: "triage" },
          { label: "Fabric Gateway", value: "gateway" },
        ],
        placeholder: "Choose a surface...",
        type: "dropdown",
      },
      slug: "usage-dropdown",
      state: { surface: "triage" },
      title: "Dropdown Usage",
    }),
    title: "Dropdown (Searchable)",
    tsx: `import {
  Dropdown, DropdownContent, DropdownEmpty, DropdownItem,
  DropdownLabel, DropdownSearch, DropdownTrigger,
} from "tstack-ui-kit";

<Dropdown>
  <DropdownTrigger>{selectedLabel}</DropdownTrigger>
  <DropdownContent>
    <DropdownSearch value={query} onValueChange={setQuery} placeholder="Filter..." />
    <DropdownLabel>Workspace Surfaces</DropdownLabel>
    {items.map((item) => (
      <DropdownItem key={item.id} selected={id === item.id} onSelect={() => setId(item.id)}>
        {item.label}
      </DropdownItem>
    ))}
    {items.length === 0 && <DropdownEmpty>No matches</DropdownEmpty>}
  </DropdownContent>
</Dropdown>`,
  },
  inputs: {
    json: toJsonSpec({
      root: {
        children: [
          { bind: "title", label: "Title", placeholder: "Enter title", type: "input" },
          { bind: "query", label: "Search", placeholder: "Filter items...", type: "search-input" },
          { bind: "note", label: "Notes", placeholder: "Write review notes...", rows: 3, type: "textarea" },
        ],
        type: "stack",
      },
      slug: "usage-inputs",
      state: { note: "", query: "", title: "Order #402" },
      title: "Input & Search Usage",
    }),
    title: "Input, SearchInput & Textarea",
    tsx: `import { Input, SearchInput, Textarea } from "tstack-ui-kit";

<Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
<SearchInput value={query} onValueChange={setQuery} placeholder="Search..." />
<Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />`,
  },
  overlays: {
    json: toJsonSpec({
      root: {
        children: [
          {
            children: [{ content: "Warm paper canvas enabled.", tone: "muted", type: "text" }],
            description: "Configure node density and theme.",
            title: "Projection Display",
            triggerLabel: "Filter settings",
            type: "popover",
          },
          { content: "Press Esc to close floating layers", label: "Hover for tip", type: "tooltip" },
        ],
        type: "row",
      },
      slug: "usage-overlays",
      state: {},
      title: "Popover & Tooltip Usage",
    }),
    title: "Popover, Tooltip, ButtonGroup & Separator",
    tsx: `import { Button, Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger, Separator, Tooltip, TooltipContent, TooltipTrigger } from "tstack-ui-kit";

<Popover>
  <PopoverTrigger>Filter settings</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader><PopoverTitle>Display</PopoverTitle></PopoverHeader>
    <Separator />
    <span>Warm paper surface</span>
  </PopoverContent>
</Popover>
<Tooltip>
  <TooltipTrigger><Button size="sm" variant="outline">Hover</Button></TooltipTrigger>
  <TooltipContent>Press Esc to close</TooltipContent>
</Tooltip>`,
  },
  projections: {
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
            edges: [
              { from: "api", status: "added", to: "queue" },
              { from: "checkout", status: "removed", to: "payments" },
            ],
            nodes: [
              { key: "api", status: "neutral", subtitle: "4.2.0", title: "@shop/api" },
              { key: "queue", status: "added", subtitle: "1.0.0", title: "@shop/queue" },
              { key: "checkout", status: "neutral", subtitle: "1.9.0", title: "@shop/checkout" },
              { key: "payments", status: "modified", subtitle: "2.1.0", title: "@shop/payments" },
            ],
            type: "projection-graph",
          },
          {
            children: [
              { status: "added", type: "diff-badge" },
              { status: "modified", type: "diff-badge" },
              { status: "removed", type: "diff-badge" },
              { status: "moved", type: "diff-badge" },
              { added: 2, modified: 1, moved: 1, removed: 1, type: "delta-counters" },
            ],
            type: "row",
          },
        ],
        type: "stack",
      },
      slug: "usage-projections",
      state: { scope: "all" },
      title: "Projections Primitives Usage",
    }),
    title: "Projections Primitives & Arrows",
    tsx: `import {
  DeltaCounters, DiffBadge, ProjectionCanvas, ProjectionEntity,
  ProjectionFrame, ProjectionGraph, ProjectionLegend,
  ProjectionNode, ProjectionToolbar, SegmentedControl, SegmentedControlItem,
} from "tstack-ui-kit";

<ProjectionFrame>
  <ProjectionToolbar>
    <SegmentedControl value={scope} onValueChange={setScope}>
      <SegmentedControlItem value="changes">Changes</SegmentedControlItem>
      <SegmentedControlItem value="all">All</SegmentedControlItem>
    </SegmentedControl>
  </ProjectionToolbar>
  <ProjectionCanvas>
    <ProjectionGraph
      edges={[
        { from: "api", to: "queue", status: "added" },
        { from: "checkout", to: "payments", status: "removed" },
      ]}
    >
      <div className="grid grid-cols-2 gap-10">
        <ProjectionNode nodeKey="api">
          <ProjectionEntity title="Workspace" subtitle="4.2.0">@shop/api</ProjectionEntity>
        </ProjectionNode>
        <ProjectionNode nodeKey="queue">
          <ProjectionEntity title="Workspace" subtitle="1.0.0" status="added" footer={<DiffBadge status="added" />}>
            @shop/queue
          </ProjectionEntity>
        </ProjectionNode>
      </div>
    </ProjectionGraph>
  </ProjectionCanvas>
  <ProjectionLegend>
    <span>6 entities</span>
    <DeltaCounters added={2} modified={1} removed={1} moved={1} />
  </ProjectionLegend>
</ProjectionFrame>`,
  },
  selection: {
    json: toJsonSpec({
      root: {
        children: [
          {
            bind: "surface",
            label: "Target Surface",
            options: [
              { label: "Waiter Board", value: "tkitchen" },
              { label: "Projections", value: "projections" },
            ],
            type: "select",
          },
          {
            bind: "tags",
            label: "Capabilities",
            options: [
              { label: "Tailwind v4", value: "tailwind" },
              { label: "Tokens", value: "tokens" },
            ],
            type: "multi-select",
          },
        ],
        cols: 2,
        type: "grid",
      },
      slug: "usage-selection",
      state: { surface: "projections", tags: ["tokens"] },
      title: "Select & MultiSelect Usage",
    }),
    title: "Select & MultiSelect",
    tsx: `import { MultiSelect, Select } from "tstack-ui-kit";

<Select items={surfaceOptions} value={surface} onValueChange={setSurface} />
<MultiSelect items={tagOptions} value={tags} onValueChange={setTags} />`,
  },
  tabs: {
    json: toJsonSpec({
      root: {
        children: [
          {
            bind: "tab",
            items: [
              {
                children: [{ content: "Shows added, modified, and removed entities.", type: "text" }],
                label: "Changes",
                value: "changes",
              },
              { children: [{ content: "Lists touched source files.", type: "text" }], label: "Files", value: "files" },
            ],
            type: "tabs",
          },
          {
            bind: "view",
            options: [
              { label: "Diff", value: "diff" },
              { label: "Split", value: "split" },
              { label: "JSON", value: "raw" },
            ],
            type: "toggle-group",
          },
        ],
        type: "stack",
      },
      slug: "usage-tabs",
      state: { tab: "changes", view: "diff" },
      title: "Tabs & ToggleGroup Usage",
    }),
    title: "Tabs, Toggle & ToggleGroup",
    tsx: `import { Tabs, TabsContent, TabsList, TabsTrigger, ToggleGroup, ToggleGroupItem } from "tstack-ui-kit";

<Tabs defaultValue="changes">
  <TabsList>
    <TabsTrigger value="changes">Changes</TabsTrigger>
    <TabsTrigger value="files">Files</TabsTrigger>
  </TabsList>
  <TabsContent value="changes">Changed entities</TabsContent>
  <TabsContent value="files">Touched files</TabsContent>
</Tabs>

<ToggleGroup value={view} onValueChange={setView}>
  <ToggleGroupItem value="diff">Diff</ToggleGroupItem>
  <ToggleGroupItem value="split">Split</ToggleGroupItem>
</ToggleGroup>`,
  },
};

const PRIMITIVE_USAGE: Readonly<Record<string, UsageSnippet>> = {
  ...USAGE_PART_A,
  ...USAGE_PART_B,
  ...USAGE_PART_C,
};

export { PRIMITIVE_USAGE };
