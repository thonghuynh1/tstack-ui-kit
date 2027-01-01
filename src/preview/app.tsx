import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  ThemeToggle,
  cn,
  useTheme,
} from "../index.ts";
import {
  AccordionSection,
  AlertsSection,
  DropdownSection,
  EmptyStateSection,
  OverlaysAndGroupsSection,
} from "./primitives-feedback-story.tsx";
import {
  BadgesSection,
  ButtonsSection,
  CardsSection,
  DialogSection,
  InputsSection,
  SelectionSection,
} from "./stories.tsx";
import {
  DiffDeltaSection,
  FormControlsSection,
  ProjectionPrimitivesSection,
  ResizableSection,
  SegmentedSection,
  TableSection,
  TabsAndToggleSection,
} from "./primitives-data-story.tsx";
import { ThemeSection, TokensStory } from "./tokens-story.tsx";
import type { JSX } from "react";
import { MockupsStudioStory } from "./mockups/studio-story.tsx";
import { PlaygroundStory } from "./playground-story.tsx";
import { PrimitiveUsage } from "./primitive-usage.tsx";
import { ProjectionsGalleryStory } from "./projections-story.tsx";
import { useState } from "react";

type StoryId =
  | "overview"
  | "projections"
  | "tokens"
  | "playground"
  | "mockups"
  | "accordion"
  | "button"
  | "badge"
  | "alert"
  | "card"
  | "controls"
  | "diff-delta"
  | "selection"
  | "dropdown"
  | "empty-state"
  | "inputs"
  | "projection-graph"
  | "resizable"
  | "segmented"
  | "tabs"
  | "table"
  | "overlays"
  | "dialog"
  | "theme";

type StoryGroup = "Workbench" | "Projections" | "Forms & Controls" | "Layout & Data" | "Feedback & Overlays";

interface StoryEntry {
  readonly group: StoryGroup;
  readonly id: StoryId;
  readonly label: string;
}

const STORY_GROUPS: readonly StoryGroup[] = [
  "Workbench",
  "Projections",
  "Forms & Controls",
  "Layout & Data",
  "Feedback & Overlays",
];

const STORIES: readonly StoryEntry[] = [
  { group: "Workbench", id: "overview", label: "Overview" },
  { group: "Workbench", id: "projections", label: "Projection types" },
  { group: "Workbench", id: "mockups", label: "Mockups Studio" },
  { group: "Workbench", id: "tokens", label: "Color tokens" },
  { group: "Workbench", id: "theme", label: "Theme engine" },
  { group: "Workbench", id: "playground", label: "Playground" },
  { group: "Projections", id: "diff-delta", label: "Diff & Delta" },
  { group: "Projections", id: "projection-graph", label: "Projection Graph" },
  { group: "Projections", id: "segmented", label: "Segmented Control" },
  { group: "Forms & Controls", id: "button", label: "Button" },
  { group: "Forms & Controls", id: "controls", label: "Checkbox & Slider" },
  { group: "Forms & Controls", id: "dropdown", label: "Dropdown" },
  { group: "Forms & Controls", id: "inputs", label: "Input & Search" },
  { group: "Forms & Controls", id: "selection", label: "Select & MultiSelect" },
  { group: "Layout & Data", id: "accordion", label: "Accordion" },
  { group: "Layout & Data", id: "card", label: "Card" },
  { group: "Layout & Data", id: "resizable", label: "Resizable" },
  { group: "Layout & Data", id: "table", label: "Table" },
  { group: "Layout & Data", id: "tabs", label: "Tabs & Toggle" },
  { group: "Feedback & Overlays", id: "alert", label: "Alert" },
  { group: "Feedback & Overlays", id: "badge", label: "Badge" },
  { group: "Feedback & Overlays", id: "dialog", label: "Dialog" },
  { group: "Feedback & Overlays", id: "empty-state", label: "Empty State" },
  { group: "Feedback & Overlays", id: "overlays", label: "Popover & Groups" },
];

const STORY_IDS: ReadonlySet<string> = new Set(STORIES.map((story) => story.id));

function isStoryId(value: string): value is StoryId {
  return STORY_IDS.has(value);
}

function initialStoryFromHash(): StoryId {
  const raw = globalThis.location.hash.replace(/^#/u, "");
  if (isStoryId(raw)) {
    return raw;
  }
  return "overview";
}

function PreviewHeader(): JSX.Element {
  const { resolvedMode, theme } = useTheme();
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-xs md:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold tracking-tight text-foreground">tstack-ui-kit</span>
        <Badge variant="info">{theme}</Badge>
        <Badge variant="outline">{resolvedMode}</Badge>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Theme</span>
        <ThemeToggle />
      </div>
    </header>
  );
}

function sidebarItemClass(isActive: boolean): string {
  if (isActive) {
    return "bg-accent font-semibold text-foreground";
  }
  return "font-normal text-muted-foreground hover:bg-accent/55 hover:text-foreground";
}

function SidebarAccordionGroup({
  active,
  group,
  onSelect,
}: {
  readonly active: StoryId;
  readonly group: StoryEntry["group"];
  readonly onSelect: (id: StoryId) => void;
}): JSX.Element {
  const entries = STORIES.filter((story) => story.group === group);
  return (
    <AccordionItem className="rounded-xl" value={group}>
      <AccordionTrigger className="bg-[var(--surface-header)]/50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-foreground">
        <span className="truncate">{group}</span>
        <Badge className="ml-auto shrink-0 text-[10px]" variant="outline">
          {String(entries.length)}
        </Badge>
      </AccordionTrigger>
      <AccordionContent className="p-1.5">
        <div className="flex flex-row flex-wrap gap-0.5 md:flex-col">
          {entries.map((story) => (
            <button
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors md:w-full",
                sidebarItemClass(active === story.id),
              )}
              data-active={String(active === story.id)}
              key={story.id}
              onClick={() => {
                onSelect(story.id);
              }}
              type="button"
            >
              {story.label}
            </button>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

function OverviewStory(): JSX.Element {
  return (
    <div className="flex flex-col gap-6">
      <ProjectionsGalleryStory />
      <PlaygroundStory />
      <AccordionSection />
      <ButtonsSection />
      <BadgesSection />
      <DiffDeltaSection />
      <SegmentedSection />
      <ProjectionPrimitivesSection />
      <AlertsSection />
      <EmptyStateSection />
      <CardsSection />
      <ResizableSection />
      <InputsSection />
      <FormControlsSection />
      <SelectionSection />
      <DropdownSection />
      <TabsAndToggleSection />
      <TableSection />
      <OverlaysAndGroupsSection />
      <DialogSection />
      <ThemeSection />
    </div>
  );
}

const STORY_RENDERERS: Readonly<Record<StoryId, () => JSX.Element>> = {
  accordion: () => <AccordionSection />,
  alert: () => <AlertsSection />,
  badge: () => <BadgesSection />,
  button: () => <ButtonsSection />,
  card: () => <CardsSection />,
  controls: () => <FormControlsSection />,
  dialog: () => <DialogSection />,
  "diff-delta": () => <DiffDeltaSection />,
  dropdown: () => <DropdownSection />,
  "empty-state": () => <EmptyStateSection />,
  inputs: () => <InputsSection />,
  mockups: () => <MockupsStudioStory />,
  overlays: () => <OverlaysAndGroupsSection />,
  overview: () => <OverviewStory />,
  playground: () => <PlaygroundStory />,
  "projection-graph": () => <ProjectionPrimitivesSection />,
  projections: () => <ProjectionsGalleryStory />,
  resizable: () => <ResizableSection />,
  segmented: () => <SegmentedSection />,
  selection: () => <SelectionSection />,
  table: () => <TableSection />,
  tabs: () => <TabsAndToggleSection />,
  theme: () => <ThemeSection />,
  tokens: () => <TokensStory />,
};

const STORIES_WITHOUT_USAGE: ReadonlySet<StoryId> = new Set(["mockups", "overview", "playground", "theme", "tokens"]);

function renderActiveStory(active: StoryId): JSX.Element {
  const storyElement = STORY_RENDERERS[active]();
  if (STORIES_WITHOUT_USAGE.has(active)) {
    return storyElement;
  }
  return (
    <div className="flex flex-col gap-4">
      {storyElement}
      <PrimitiveUsage key={active} storyKey={active} />
    </div>
  );
}

function mainPaneClass(active: StoryId): string {
  if (active === "mockups") {
    return "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[var(--surface-canvas)] p-3 md:p-4";
  }
  return "min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-gutter:stable] bg-[var(--surface-canvas)] p-4 md:p-6";
}

function PreviewApp(): JSX.Element {
  const [active, setActive] = useState<StoryId>(initialStoryFromHash);

  function selectStory(id: StoryId): void {
    setActive(id);
    if (globalThis.location.hash !== `#${id}`) {
      globalThis.history.replaceState(null, "", `#${id}`);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground md:h-screen md:overflow-hidden">
      <PreviewHeader />
      <div className="flex min-h-0 w-full flex-1 flex-col md:flex-row">
        <aside
          aria-label="Component navigation"
          className="flex w-full shrink-0 flex-col gap-3 border-b border-border bg-background p-3 md:w-64 md:overflow-y-auto md:[scrollbar-gutter:stable] md:[scrollbar-width:thin] md:border-r md:border-b-0 md:p-3"
        >
          <Accordion className="gap-2.5" defaultValue={STORY_GROUPS} type="multiple">
            {STORY_GROUPS.map((group) => (
              <SidebarAccordionGroup active={active} group={group} key={group} onSelect={selectStory} />
            ))}
          </Accordion>
        </aside>
        <main className={mainPaneClass(active)}>{renderActiveStory(active)}</main>
      </div>
    </div>
  );
}

export { PreviewApp };
