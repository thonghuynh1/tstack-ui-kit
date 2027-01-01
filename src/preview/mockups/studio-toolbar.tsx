import { Button } from "../../index.ts";
import type { ButtonVariant } from "../../index.ts";
import type { JSX } from "react";

type ViewportId = "desktop" | "tablet" | "mobile";
type FrameTheme = "inherit" | "light" | "dark";

const VIEWPORTS: readonly { readonly id: ViewportId; readonly label: string; readonly widthClass: string }[] = [
  { id: "desktop", label: "Desktop (100%)", widthClass: "w-full" },
  { id: "tablet", label: "Tablet (768px)", widthClass: "w-full max-w-[768px]" },
  { id: "mobile", label: "Mobile (390px)", widthClass: "w-full max-w-[390px]" },
];
const FRAME_THEMES: readonly FrameTheme[] = ["inherit", "light", "dark"];

function activeButtonVariant(isActive: boolean): ButtonVariant {
  if (isActive) {
    return "default";
  }
  return "outline";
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

function JsonToggleButton({
  isJson,
  onToggleEditor,
  showEditor,
}: {
  readonly isJson: boolean;
  readonly onToggleEditor: () => void;
  readonly showEditor: boolean;
}): JSX.Element | null {
  if (!isJson) {
    return null;
  }
  return (
    <Button onClick={onToggleEditor} size="sm" variant={activeButtonVariant(showEditor)}>
      JSON Spec
    </Button>
  );
}

function ViewportButtons({
  onViewport,
  viewport,
}: {
  readonly onViewport: (next: ViewportId) => void;
  readonly viewport: ViewportId;
}): JSX.Element {
  return (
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
  );
}

function FrameThemeButtons({
  frameTheme,
  onFrameTheme,
}: {
  readonly frameTheme: FrameTheme;
  readonly onFrameTheme: (next: FrameTheme) => void;
}): JSX.Element {
  return (
    <>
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
    </>
  );
}

function MockupToolbar({
  frameTheme,
  isJson,
  onFrameTheme,
  onToggleEditor,
  onViewport,
  showEditor,
  viewport,
}: {
  readonly frameTheme: FrameTheme;
  readonly isJson: boolean;
  readonly onFrameTheme: (next: FrameTheme) => void;
  readonly onToggleEditor: () => void;
  readonly onViewport: (next: ViewportId) => void;
  readonly showEditor: boolean;
  readonly viewport: ViewportId;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ViewportButtons onViewport={onViewport} viewport={viewport} />
      <div className="flex flex-wrap items-center gap-1.5">
        <FrameThemeButtons frameTheme={frameTheme} onFrameTheme={onFrameTheme} />
        <JsonToggleButton isJson={isJson} onToggleEditor={onToggleEditor} showEditor={showEditor} />
      </div>
    </div>
  );
}

export { MockupToolbar, frameThemeProps, viewportWidthClass };
export type { FrameTheme, ViewportId };
