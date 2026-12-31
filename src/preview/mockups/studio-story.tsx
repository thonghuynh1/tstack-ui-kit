import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, cn } from "../../index.ts";
import type { BadgeVariant, ButtonVariant } from "../../index.ts";
import type { MockupEntry, MockupId } from "./registry.ts";
import type { JSX } from "react";
import { MOCKUPS } from "./registry.ts";
import { useState } from "react";

type ViewportId = "desktop" | "tablet" | "mobile";
type FrameTheme = "inherit" | "light" | "dark";

const VIEWPORTS: readonly { readonly id: ViewportId; readonly label: string; readonly widthClass: string }[] = [
  { id: "desktop", label: "Desktop (100%)", widthClass: "w-full" },
  { id: "tablet", label: "Tablet (768px)", widthClass: "w-full max-w-[768px]" },
  { id: "mobile", label: "Mobile (390px)", widthClass: "w-full max-w-[390px]" },
];

const FIRST_INDEX = 0;
const FRAME_THEMES: readonly FrameTheme[] = ["inherit", "light", "dark"];

function selectorCardClass(isActive: boolean): string {
  if (isActive) {
    return "border-primary bg-accent/60";
  }
  return "border-border bg-card hover:bg-accent/40";
}

function renderActiveMockup(mockup: MockupEntry | undefined): JSX.Element | null {
  if (mockup) {
    const ActiveComponent = mockup.component;
    return <ActiveComponent key={mockup.id} />;
  }
  return null;
}

function activeButtonVariant(isActive: boolean): ButtonVariant {
  if (isActive) {
    return "default";
  }
  return "outline";
}

function statusBadgeVariant(status: MockupEntry["status"]): BadgeVariant {
  if (status === "ready") {
    return "success";
  }
  return "warning";
}

function frameThemeProps(theme: FrameTheme): { readonly className: string; readonly "data-theme"?: string } {
  if (theme === "dark") {
    return { className: "dark", "data-theme": "dark" };
  }
  if (theme === "light") {
    return { className: "", "data-theme": "light" };
  }
  return { className: "" };
}

function viewportWidthClass(viewport: ViewportId): string {
  const found = VIEWPORTS.find((item) => item.id === viewport);
  if (found) {
    return found.widthClass;
  }
  return "w-full";
}

function defaultMockupId(): MockupId {
  const first = MOCKUPS[FIRST_INDEX];
  if (first) {
    return first.id;
  }
  return "waiter-card-detail";
}

function MockupSelector({
  activeId,
  onSelect,
}: {
  readonly activeId: MockupId;
  readonly onSelect: (id: MockupId) => void;
}): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {MOCKUPS.map((entry) => (
        <button
          className={cn(
            "flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors",
            selectorCardClass(activeId === entry.id),
          )}
          key={entry.id}
          onClick={() => {
            onSelect(entry.id);
          }}
          type="button"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">{entry.title}</span>
            <div className="flex items-center gap-1.5">
              <Badge variant="outline">{entry.app}</Badge>
              <Badge variant={statusBadgeVariant(entry.status)}>{entry.status}</Badge>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">{entry.description}</span>
        </button>
      ))}
    </div>
  );
}

function MockupToolbar({
  frameTheme,
  onFrameTheme,
  onViewport,
  viewport,
}: {
  readonly frameTheme: FrameTheme;
  readonly onFrameTheme: (next: FrameTheme) => void;
  readonly onViewport: (next: ViewportId) => void;
  readonly viewport: ViewportId;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/60 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {VIEWPORTS.map((item) => (
          <Button
            key={item.id}
            onClick={() => {
              onViewport(item.id);
            }}
            size="sm"
            variant={activeButtonVariant(viewport === item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Frame:</span>
        {FRAME_THEMES.map((candidate) => (
          <Button
            key={candidate}
            onClick={() => {
              onFrameTheme(candidate);
            }}
            size="sm"
            variant={activeButtonVariant(frameTheme === candidate)}
          >
            {candidate}
          </Button>
        ))}
      </div>
    </div>
  );
}

function MockupsStudioStory(): JSX.Element {
  const [activeId, setActiveId] = useState<MockupId>(defaultMockupId);
  const [viewport, setViewport] = useState<ViewportId>("desktop");
  const [frameTheme, setFrameTheme] = useState<FrameTheme>("inherit");

  const activeMockup = MOCKUPS.find((entry) => entry.id === activeId) ?? MOCKUPS[FIRST_INDEX];
  const scope = frameThemeProps(frameTheme);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Mockups &amp; Prototype Studio</CardTitle>
          <CardDescription>
            Drop interactive Figma-style prototypes in src/preview/mockups/&lt;slug&gt;.tsx and register them in
            registry.ts so humans and agents can test layouts across viewports and themes.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <MockupSelector activeId={activeId} onSelect={setActiveId} />
          <MockupToolbar
            frameTheme={frameTheme}
            onFrameTheme={setFrameTheme}
            onViewport={setViewport}
            viewport={viewport}
          />
          <div className="flex justify-center overflow-x-auto rounded-lg border border-dashed border-border bg-muted/40 p-4">
            <div
              className={cn(
                "rounded-lg border border-border bg-background p-4 text-foreground shadow-sm transition-all",
                viewportWidthClass(viewport),
                scope.className,
              )}
              data-theme={scope["data-theme"]}
            >
              {renderActiveMockup(activeMockup)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export { MockupsStudioStory };
