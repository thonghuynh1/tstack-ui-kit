import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DeltaCounters,
  DiffBadge,
  ProjectionCanvas,
  ProjectionEntity,
  ProjectionFrame,
  ProjectionGraph,
  ProjectionLegend,
  ProjectionNode,
  ProjectionToolbar,
  SegmentedControl,
  SegmentedControlItem,
} from "../index.ts";
import type { ProjectionEdgeSpec, ProjectionEdgeStatus } from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const SAMPLE_EDGE_MODES: readonly ProjectionEdgeStatus[] = ["neutral", "added", "modified", "removed", "moved"];
const SINGLE_COUNT = 1;

function buildDemoEdges(mode: ProjectionEdgeStatus): readonly ProjectionEdgeSpec[] {
  if (mode === "neutral") {
    return [
      { from: "gateway", status: "added", to: "queue" },
      { from: "gateway", status: "modified", to: "orders" },
      { from: "orders", status: "removed", to: "legacy" },
      { from: "queue", status: "moved", to: "worker" },
    ];
  }
  return [
    { from: "gateway", status: mode, to: "queue" },
    { from: "gateway", status: mode, to: "orders" },
    { from: "orders", status: mode, to: "legacy" },
    { from: "queue", status: mode, to: "worker" },
  ];
}

function edgeModeLabel(mode: ProjectionEdgeStatus): string {
  if (mode === "neutral") {
    return "Mixed";
  }
  return mode;
}

function DemoServiceRow(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <ProjectionNode nodeKey="queue">
        <ProjectionEntity footer={<DiffBadge status="added" />} status="added" subtitle="added" title="Service">
          <span className="font-mono text-xs text-foreground">@shop/event-queue</span>
        </ProjectionEntity>
      </ProjectionNode>
      <ProjectionNode nodeKey="orders">
        <ProjectionEntity
          footer={<DiffBadge status="modified" />}
          status="modified"
          subtitle="modified"
          title="Service"
        >
          <span className="font-mono text-xs text-foreground">@shop/orders-api</span>
        </ProjectionEntity>
      </ProjectionNode>
    </div>
  );
}

function DemoWorkerRow(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <ProjectionNode nodeKey="worker">
        <ProjectionEntity footer={<DiffBadge status="moved" />} status="moved" subtitle="moved" title="Worker">
          <span className="font-mono text-xs text-foreground">@shop/sync-worker</span>
        </ProjectionEntity>
      </ProjectionNode>
      <ProjectionNode nodeKey="legacy">
        <ProjectionEntity
          footer={<DiffBadge status="removed" />}
          status="removed"
          subtitle="removed"
          title="Deprecated"
        >
          <span className="font-mono text-xs text-foreground">@shop/legacy-sync</span>
        </ProjectionEntity>
      </ProjectionNode>
    </div>
  );
}

function DemoGraphCanvas({ edgeMode }: { readonly edgeMode: ProjectionEdgeStatus }): JSX.Element {
  return (
    <ProjectionCanvas>
      <ProjectionGraph edges={buildDemoEdges(edgeMode)}>
        <div className="flex flex-col gap-10">
          <div className="flex justify-center">
            <ProjectionNode className="w-60" nodeKey="gateway">
              <ProjectionEntity status="neutral" subtitle="neutral" title="Gateway">
                <span className="font-mono text-xs text-foreground">@shop/api-gateway</span>
              </ProjectionEntity>
            </ProjectionNode>
          </div>
          <DemoServiceRow />
          <DemoWorkerRow />
        </div>
      </ProjectionGraph>
    </ProjectionCanvas>
  );
}

function ProjectionPrimitivesSection(): JSX.Element {
  const [edgeMode, setEdgeMode] = useState<ProjectionEdgeStatus>("neutral");

  function handleModeChange(next: string): void {
    const matched = SAMPLE_EDGE_MODES.find((item) => item === next);
    if (matched) {
      setEdgeMode(matched);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ProjectionFrame, ProjectionEntity &amp; ProjectionGraph</CardTitle>
        <CardDescription>
          Building blocks for spatial architecture projections with 4-state entity framing and flush orthogonal arrows.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProjectionFrame>
          <ProjectionToolbar>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Edge tone</span>
              <SegmentedControl aria-label="Edge status tone" onValueChange={handleModeChange} value={edgeMode}>
                {SAMPLE_EDGE_MODES.map((mode) => (
                  <SegmentedControlItem key={mode} value={mode}>
                    {edgeModeLabel(mode)}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
            <Badge variant="outline">orthogonal arrows</Badge>
          </ProjectionToolbar>
          <DemoGraphCanvas edgeMode={edgeMode} />
          <ProjectionLegend>
            <span>5 entities</span>
            <DeltaCounters added={SINGLE_COUNT} modified={SINGLE_COUNT} moved={SINGLE_COUNT} removed={SINGLE_COUNT} />
            <span>·</span>
            <span>4 arrows</span>
          </ProjectionLegend>
        </ProjectionFrame>
      </CardContent>
    </Card>
  );
}

export { ProjectionPrimitivesSection };
