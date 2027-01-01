import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  DeltaCounters,
  DiffBadge,
  Label,
  Slider,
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
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const INITIAL_ZOOM = 75;
const MIN_ZOOM = 25;
const MAX_ZOOM = 150;
const ZOOM_STEP = 5;
const ADDED_API = 2;
const REMOVED_API = 1;
const MODIFIED_DB = 3;

function FormControlsSection(): JSX.Element {
  const [showUnchanged, setShowUnchanged] = useState(true);
  const [pinSidebar, setPinSidebar] = useState(false);
  const [zoom, setZoom] = useState(INITIAL_ZOOM);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Checkbox, Label &amp; Slider</CardTitle>
        <CardDescription>Accessible form toggles and range slider built on Projections tokens.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Label className="cursor-pointer">
            <Checkbox checked={showUnchanged} onCheckedChange={setShowUnchanged} />
            <span>Show unchanged entities</span>
          </Label>
          <Label className="cursor-pointer">
            <Checkbox checked={pinSidebar} onCheckedChange={setPinSidebar} />
            <span>Pin inspector sidebar</span>
          </Label>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <Label htmlFor="zoom-slider">Canvas zoom</Label>
            <Badge variant="outline">{String(zoom)}%</Badge>
          </div>
          <Slider
            aria-label="Canvas zoom"
            id="zoom-slider"
            max={MAX_ZOOM}
            min={MIN_ZOOM}
            onValueChange={setZoom}
            step={ZOOM_STEP}
            value={zoom}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function pinLabel(pinned: boolean): string {
  if (pinned) {
    return "Pinned";
  }
  return "Unpinned";
}

function TabsAndToggleSection(): JSX.Element {
  const [viewMode, setViewMode] = useState("diff");
  const [pinned, setPinned] = useState(true);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tabs, Toggle &amp; ToggleGroup</CardTitle>
        <CardDescription>Composable navigation tabs and pressed-state toolbar buttons.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Tabs defaultValue="changes">
          <TabsList>
            <TabsTrigger value="changes">Changes</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="checks">Checks</TabsTrigger>
          </TabsList>
          <TabsContent value="changes">
            <p className="text-sm text-muted-foreground">Shows added, modified, removed, and moved entities.</p>
          </TabsContent>
          <TabsContent value="files">
            <p className="text-sm text-muted-foreground">Lists touched source files with line-level diffs.</p>
          </TabsContent>
          <TabsContent value="checks">
            <p className="text-sm text-muted-foreground">Displays build, lint, type, and test verification status.</p>
          </TabsContent>
        </Tabs>
        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup aria-label="View mode" onValueChange={setViewMode} value={viewMode}>
            <ToggleGroupItem value="diff">Diff</ToggleGroupItem>
            <ToggleGroupItem value="split">Side by side</ToggleGroupItem>
            <ToggleGroupItem value="raw">JSON</ToggleGroupItem>
          </ToggleGroup>
          <Toggle onPressedChange={setPinned} pressed={pinned} variant="outline">
            {pinLabel(pinned)}
          </Toggle>
        </div>
      </CardContent>
    </Card>
  );
}

const TABLE_ROWS = [
  { count: ADDED_API, kind: "Workspace", name: "@shop/worker", status: "added" as const },
  { count: MODIFIED_DB, kind: "Enum", name: "OrderStatus", status: "modified" as const },
  { count: REMOVED_API, kind: "Registration", name: "RetryPolicies", status: "removed" as const },
];

function renderRowDelta(status: "added" | "modified" | "removed", count: number): JSX.Element {
  if (status === "added") {
    return <DeltaCounters added={count} />;
  }
  if (status === "modified") {
    return <DeltaCounters modified={count} />;
  }
  return <DeltaCounters removed={count} />;
}

function TableSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Table</CardTitle>
        <CardDescription>Structured data table with header band, subtle hover rows, and diff deltas.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableCaption>Active workspace surfaces and recent diff activity.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Surface</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Delta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TABLE_ROWS.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-mono text-xs">{row.name}</TableCell>
                <TableCell>{row.kind}</TableCell>
                <TableCell>
                  <DiffBadge status={row.status} />
                </TableCell>
                <TableCell>{renderRowDelta(row.status, row.count)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export { DiffDeltaSection, ProjectionPrimitivesSection, SegmentedSection } from "./primitives-projections-story.tsx";
export { ResizableSection } from "./resizable-story.tsx";
export { FormControlsSection, TableSection, TabsAndToggleSection };
