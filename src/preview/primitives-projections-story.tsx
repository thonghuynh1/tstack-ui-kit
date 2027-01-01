import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DeltaCounters,
  DiffBadge,
  SegmentedControl,
  SegmentedControlItem,
} from "../index.ts";
import type { DiffStatus } from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const DIFF_STATUSES: readonly DiffStatus[] = ["added", "modified", "removed", "moved"];

const CUSTOM_DIFF_LABELS: readonly { readonly label: string; readonly status: DiffStatus }[] = [
  { label: "+2 exports", status: "added" },
  { label: "~1 signature", status: "modified" },
  { label: "−1 deprecated", status: "removed" },
  { label: "↪ relocated", status: "moved" },
];

const INITIAL_DELTAS = { added: 3, modified: 2, moved: 1, removed: 1 };
const ZERO_DELTA = 0;
const DELTA_STEP = 1;
const PRESET_ADDED = 4;
const PRESET_REMOVED = 2;

const LAYOUT_DESCRIPTIONS: Readonly<Record<string, string>> = {
  graph: "Spatial node-and-arrow dependency canvas with diff edges.",
  list: "Compact single-column list for quick triage.",
  table: "Structured tabular matrix with per-row delta counters.",
};

function SegmentedSection(): JSX.Element {
  const [scope, setScope] = useState("changes");
  const [layout, setLayout] = useState("graph");
  const [density, setDensity] = useState("default");

  return (
    <Card>
      <CardHeader>
        <CardTitle>SegmentedControl</CardTitle>
        <CardDescription>
          Warm-paper pill switcher used across Projections toolbars for mutually exclusive scopes and modes.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Diff scope</span>
            <SegmentedControl aria-label="Diff scope demo" onValueChange={setScope} value={scope}>
              <SegmentedControlItem value="changes">Changes</SegmentedControlItem>
              <SegmentedControlItem value="all">All</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <Badge variant="outline">scope: {scope}</Badge>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">View layout</span>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl aria-label="View layout demo" onValueChange={setLayout} value={layout}>
              <SegmentedControlItem value="graph">Graph</SegmentedControlItem>
              <SegmentedControlItem value="list">List</SegmentedControlItem>
              <SegmentedControlItem value="table">Table</SegmentedControlItem>
            </SegmentedControl>
            <span className="text-xs text-muted-foreground">{LAYOUT_DESCRIPTIONS[layout]}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Density</span>
            <SegmentedControl aria-label="Density demo" onValueChange={setDensity} value={density}>
              <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
              <SegmentedControlItem value="default">Default</SegmentedControlItem>
              <SegmentedControlItem value="comfortable">Comfortable</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <Badge variant="info">{density}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function DiffBadgeCard(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>DiffBadge</CardTitle>
        <CardDescription>Four semantic diff states with built-in prefixes and optional custom labels.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Default labels</span>
          <div className="flex flex-wrap items-center gap-2">
            {DIFF_STATUSES.map((status) => (
              <DiffBadge key={status} status={status} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Custom labels</span>
          <div className="flex flex-wrap items-center gap-2">
            {CUSTOM_DIFF_LABELS.map((item) => (
              <DiffBadge key={item.status} status={item.status}>
                {item.label}
              </DiffBadge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DeltaCounterControls({
  onBump,
  onClear,
  onReset,
}: {
  readonly onBump: (channel: DiffStatus) => void;
  readonly onClear: () => void;
  readonly onReset: () => void;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {DIFF_STATUSES.map((channel) => (
        <Button
          key={channel}
          onClick={() => {
            onBump(channel);
          }}
          size="sm"
          variant="outline"
        >
          + {channel}
        </Button>
      ))}
      <Button onClick={onClear} size="sm" variant="ghost">
        Clear
      </Button>
      <Button onClick={onReset} size="sm" variant="ghost">
        Reset
      </Button>
    </div>
  );
}

function DeltaCountersCard(): JSX.Element {
  const [counts, setCounts] = useState(INITIAL_DELTAS);

  function bump(channel: DiffStatus): void {
    setCounts((current) => ({ ...current, [channel]: current[channel] + DELTA_STEP }));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>DeltaCounters</CardTitle>
        <CardDescription>
          Compact tabular summary pills (+, ~, −, ↪) that omit zero channels automatically.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-[var(--surface-canvas)] px-3 py-2.5">
          <span className="text-xs font-medium text-muted-foreground">Live legend</span>
          <DeltaCounters
            added={counts.added}
            modified={counts.modified}
            moved={counts.moved}
            removed={counts.removed}
          />
        </div>
        <DeltaCounterControls
          onBump={bump}
          onClear={() => {
            setCounts({ added: ZERO_DELTA, modified: ZERO_DELTA, moved: ZERO_DELTA, removed: ZERO_DELTA });
          }}
          onReset={() => {
            setCounts(INITIAL_DELTAS);
          }}
        />
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Dependencies</span>
          <DeltaCounters added={PRESET_ADDED} removed={PRESET_REMOVED} />
        </div>
      </CardContent>
    </Card>
  );
}

function DiffDeltaSection(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <DiffBadgeCard />
      <DeltaCountersCard />
    </div>
  );
}

export { ProjectionPrimitivesSection } from "./projection-graph-story.tsx";
export { DiffDeltaSection, SegmentedSection };
