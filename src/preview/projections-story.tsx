import {
  ArchitectureView,
  CliAndStatsView,
  DataModelView,
  PackageApiView,
  ServiceRegistrationsView,
} from "./projections-views.tsx";
import {
  Badge,
  DeltaCounters,
  ProjectionCanvas,
  ProjectionFrame,
  ProjectionLegend,
  ProjectionToolbar,
  SegmentedControl,
  SegmentedControlItem,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

type ProjectionArchetype = "architecture" | "api" | "data-model" | "services" | "cli-stats";

const ADDED_ENTITIES = 2;
const SINGLE_DELTA = 1;
const ADDED_DEPS = 4;

const ARCHETYPES: readonly { readonly id: ProjectionArchetype; readonly label: string }[] = [
  { id: "architecture", label: "Codebase architecture" },
  { id: "api", label: "Package API" },
  { id: "data-model", label: "Data model" },
  { id: "services", label: "Service registrations" },
  { id: "cli-stats", label: "CLI & Stats" },
];

const ARCHETYPE_VIEWS: Readonly<Record<ProjectionArchetype, (changesOnly: boolean) => JSX.Element>> = {
  api: () => <PackageApiView />,
  architecture: (changesOnly) => <ArchitectureView changesOnly={changesOnly} />,
  "cli-stats": () => <CliAndStatsView />,
  "data-model": () => <DataModelView />,
  services: () => <ServiceRegistrationsView />,
};

function ProjectionsHeader(): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">Projections UI Patterns</h2>
        <p className="text-xs text-muted-foreground">
          Authentic GitHub Next Projections archetypes built from SegmentedControl, ProjectionFrame, ProjectionEntity,
          DiffBadge, and DeltaCounters.
        </p>
      </div>
      <Badge variant="moved">moved + 4-state diff</Badge>
    </div>
  );
}

function ProjectionsGalleryStory(): JSX.Element {
  const [archetype, setArchetype] = useState<ProjectionArchetype>("architecture");
  const [scope, setScope] = useState("all");

  function handleArchetypeChange(next: string): void {
    const found = ARCHETYPES.find((item) => item.id === next);
    if (found) {
      setArchetype(found.id);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ProjectionsHeader />
      <ProjectionFrame className="min-h-[460px]">
        <ProjectionToolbar>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl aria-label="Projection archetype" onValueChange={handleArchetypeChange} value={archetype}>
              {ARCHETYPES.map((item) => (
                <SegmentedControlItem key={item.id} value={item.id}>
                  {item.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            <SegmentedControl aria-label="Diff scope" onValueChange={setScope} value={scope}>
              <SegmentedControlItem value="changes">Changes</SegmentedControlItem>
              <SegmentedControlItem value="all">All</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <Badge variant="outline">warm-paper canvas</Badge>
        </ProjectionToolbar>
        <ProjectionCanvas>{ARCHETYPE_VIEWS[archetype](scope === "changes")}</ProjectionCanvas>
        <ProjectionLegend>
          <span>6 entities</span>
          <DeltaCounters added={ADDED_ENTITIES} modified={SINGLE_DELTA} moved={SINGLE_DELTA} removed={SINGLE_DELTA} />
          <span>·</span>
          <span>9 dependencies</span>
          <DeltaCounters added={ADDED_DEPS} removed={SINGLE_DELTA} />
        </ProjectionLegend>
      </ProjectionFrame>
    </div>
  );
}

export { ProjectionsGalleryStory };
