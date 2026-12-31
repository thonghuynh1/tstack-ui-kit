import { Badge, ThemeToggle, cn, useTheme } from "../index.ts";
import {
  BadgesSection,
  ButtonsSection,
  CardsSection,
  DialogSection,
  InputsSection,
  SelectionSection,
} from "./stories.tsx";
import { ThemeSection, TokensStory } from "./tokens-story.tsx";
import type { JSX } from "react";
import { MockupsStudioStory } from "./mockups/studio-story.tsx";
import { PlaygroundStory } from "./playground-story.tsx";
import { useState } from "react";

type StoryId =
  | "overview"
  | "tokens"
  | "playground"
  | "mockups"
  | "button"
  | "badge"
  | "card"
  | "inputs"
  | "selection"
  | "dialog"
  | "theme";

interface StoryEntry {
  readonly group: "Foundation" | "Primitives";
  readonly id: StoryId;
  readonly label: string;
}

const STORIES: readonly StoryEntry[] = [
  { group: "Foundation", id: "overview", label: "Overview (All)" },
  { group: "Foundation", id: "tokens", label: "Color Tokens" },
  { group: "Foundation", id: "theme", label: "Theme Engine" },
  { group: "Foundation", id: "playground", label: "Playground" },
  { group: "Foundation", id: "mockups", label: "Mockups Studio" },
  { group: "Primitives", id: "button", label: "Button" },
  { group: "Primitives", id: "badge", label: "Badge" },
  { group: "Primitives", id: "card", label: "Card" },
  { group: "Primitives", id: "inputs", label: "Input & Textarea" },
  { group: "Primitives", id: "selection", label: "Select & MultiSelect" },
  { group: "Primitives", id: "dialog", label: "Dialog" },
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
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur-xs md:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-base font-semibold tracking-tight text-foreground">tstack-ui-kit</h1>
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
    return "bg-accent font-medium text-accent-foreground";
  }
  return "text-muted-foreground hover:bg-accent/60 hover:text-foreground";
}

function sidebarAriaCurrent(isActive: boolean): { readonly "aria-current"?: "page" } {
  if (isActive) {
    return { "aria-current": "page" };
  }
  return {};
}

function SidebarGroup({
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
    <div className="flex flex-col gap-1.5">
      <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{group}</span>
      <div className="flex flex-row flex-wrap gap-1 md:flex-col">
        {entries.map((story) => (
          <button
            className={cn(
              "cursor-pointer rounded-md px-2.5 py-1.5 text-left text-sm transition-colors md:w-full",
              sidebarItemClass(active === story.id),
            )}
            key={story.id}
            onClick={() => {
              onSelect(story.id);
            }}
            type="button"
            {...sidebarAriaCurrent(active === story.id)}
          >
            {story.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function OverviewStory(): JSX.Element {
  return (
    <div className="flex flex-col gap-6">
      <PlaygroundStory />
      <ButtonsSection />
      <BadgesSection />
      <CardsSection />
      <InputsSection />
      <SelectionSection />
      <DialogSection />
      <ThemeSection />
    </div>
  );
}

const STORY_RENDERERS: Readonly<Record<StoryId, () => JSX.Element>> = {
  badge: () => <BadgesSection />,
  button: () => <ButtonsSection />,
  card: () => <CardsSection />,
  dialog: () => <DialogSection />,
  inputs: () => <InputsSection />,
  mockups: () => <MockupsStudioStory />,
  overview: () => <OverviewStory />,
  playground: () => <PlaygroundStory />,
  selection: () => <SelectionSection />,
  theme: () => <ThemeSection />,
  tokens: () => <TokensStory />,
};

function PreviewApp(): JSX.Element {
  const [active, setActive] = useState<StoryId>(initialStoryFromHash);

  function selectStory(id: StoryId): void {
    setActive(id);
    if (globalThis.location.hash !== `#${id}`) {
      globalThis.history.replaceState(null, "", `#${id}`);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PreviewHeader />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:px-6">
        <aside aria-label="Component navigation" className="flex w-full shrink-0 flex-col gap-4 md:w-56">
          <SidebarGroup active={active} group="Foundation" onSelect={selectStory} />
          <SidebarGroup active={active} group="Primitives" onSelect={selectStory} />
        </aside>
        <main className="min-w-0 flex-1">{STORY_RENDERERS[active]()}</main>
      </div>
    </div>
  );
}

export { PreviewApp };
