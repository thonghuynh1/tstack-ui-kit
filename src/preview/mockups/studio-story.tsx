import { Badge, Button, Resizable, ResizableHandle, ResizablePanel, cn } from "../../index.ts";
import type { FrameTheme, ViewportId } from "./studio-toolbar.tsx";
import { MockupToolbar, frameThemeProps, viewportWidthClass } from "./studio-toolbar.tsx";
import type { JSX } from "react";
import { JsonEditorPanel } from "./studio-panel.tsx";
import { JsonMockupRenderer } from "./json-renderer.tsx";
import type { MockupRecord } from "./json-types.ts";
import { MockupSelector } from "./studio-search.tsx";
import { VersionSelector } from "./studio-version-bar.tsx";
import { formatSpecJson } from "./json-handoff.ts";
import { useState } from "react";
import { useStudioController } from "./studio-state.ts";

const MIN_DELETE_RECORDS = 1;
const STUDIO_DEFAULT_SPLIT = 64;
const STUDIO_MIN_SPLIT = 30;
const STUDIO_MAX_SPLIT = 85;

function readActiveSlug(active: MockupRecord | null): string {
  if (active === null) {
    return "";
  }
  return active.current.meta.slug;
}

function readActiveTitle(active: MockupRecord | null): string {
  if (active === null) {
    return "No mockup selected";
  }
  return active.current.meta.title;
}

function renderActiveCanvas(active: MockupRecord | null, specRevision: number): JSX.Element | null {
  if (active === null) {
    return null;
  }
  const { current } = active;
  return <JsonMockupRenderer key={`${current.meta.slug}-${String(specRevision)}`} spec={current} />;
}

function PreviewCanvasPane({
  active,
  frameTheme,
  specRevision,
  viewport,
}: {
  readonly active: MockupRecord | null;
  readonly frameTheme: FrameTheme;
  readonly specRevision: number;
  readonly viewport: ViewportId;
}): JSX.Element {
  const scope = frameThemeProps(frameTheme);
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-muted/40">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card/80 px-3 py-2">
        <span className="truncate text-xs font-semibold text-foreground">{readActiveTitle(active)}</span>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline">{viewport}</Badge>
          <Badge variant="secondary">{frameTheme}</Badge>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-auto p-4">
        <div
          className={cn(
            "@container h-fit rounded-lg border border-border bg-background p-4 text-foreground shadow-sm transition-all",
            viewportWidthClass(viewport),
            scope.className,
          )}
          data-theme={scope["data-theme"]}
        >
          {renderActiveCanvas(active, specRevision)}
        </div>
      </div>
    </section>
  );
}

function EditorPaneContent({
  controller,
  frameTheme,
  record,
  viewport,
}: {
  readonly controller: ReturnType<typeof useStudioController>;
  readonly frameTheme: FrameTheme;
  readonly record: MockupRecord;
  readonly viewport: ViewportId;
}): JSX.Element {
  const { current: spec } = record;
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <JsonEditorPanel
        canDelete={controller.core.records.length > MIN_DELETE_RECORDS}
        draftText={controller.core.draftText || formatSpecJson(spec)}
        fabricMessage={controller.core.fabricMessage}
        frameTheme={frameTheme}
        onChangeDraft={controller.editDraft}
        onDelete={() => {
          controller.deleteJson(spec.meta.slug);
        }}
        onFormat={() => {
          controller.formatDraft(spec);
        }}
        onImportJson={controller.importJson}
        onPushFabric={() => {
          controller.pushFabric(record);
        }}
        onRestoreVersion={(revNumber) => {
          controller.restoreVersion(spec.meta.slug, revNumber);
        }}
        onSaveVersion={(note) => {
          controller.saveVersion(spec.meta.slug, note);
        }}
        onToggleStatus={() => {
          controller.toggleStatus(spec);
        }}
        parseError={controller.core.parseError}
        record={record}
        viewport={viewport}
      />
    </section>
  );
}

function StudioWorkspaceSplit({
  controller,
  frameTheme,
  viewport,
}: {
  readonly controller: ReturnType<typeof useStudioController>;
  readonly frameTheme: FrameTheme;
  readonly viewport: ViewportId;
}): JSX.Element {
  const record = controller.activeRecord;
  const showRightPane = record !== null && controller.core.showEditor;
  if (!showRightPane) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <PreviewCanvasPane
          active={record}
          frameTheme={frameTheme}
          specRevision={controller.core.specRevision}
          viewport={viewport}
        />
      </div>
    );
  }
  return (
    <Resizable
      className="min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-0"
      defaultSize={STUDIO_DEFAULT_SPLIT}
      maxSize={STUDIO_MAX_SPLIT}
      minSize={STUDIO_MIN_SPLIT}
      orientation="horizontal"
    >
      <ResizablePanel className="basis-auto lg:basis-[var(--resizable-size)]" panel="primary">
        <PreviewCanvasPane
          active={record}
          frameTheme={frameTheme}
          specRevision={controller.core.specRevision}
          viewport={viewport}
        />
      </ResizablePanel>
      <ResizableHandle aria-label="Resize mockup and JSON editor" className="hidden lg:flex" />
      <ResizablePanel panel="secondary">
        <EditorPaneContent controller={controller} frameTheme={frameTheme} record={record} viewport={viewport} />
      </ResizablePanel>
    </Resizable>
  );
}

function MockupsStudioStory(): JSX.Element {
  const controller = useStudioController();
  const [viewport, setViewport] = useState<ViewportId>("desktop");
  const [frameTheme, setFrameTheme] = useState<FrameTheme>("inherit");

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <MockupSelector
            activeSlug={readActiveSlug(controller.activeRecord)}
            items={controller.items}
            onSelect={controller.selectItem}
          />
          <VersionSelector
            onSelectVersion={(revNumber) => {
              if (controller.activeRecord !== null) {
                controller.restoreVersion(controller.activeRecord.current.meta.slug, revNumber);
              }
            }}
            record={controller.activeRecord}
          />
          <Button onClick={controller.createJson} size="sm" variant="secondary">
            + New JSON
          </Button>
        </div>
        <MockupToolbar
          frameTheme={frameTheme}
          isJson={controller.activeRecord !== null}
          onFrameTheme={setFrameTheme}
          onToggleEditor={controller.toggleEditor}
          onViewport={setViewport}
          showEditor={controller.core.showEditor}
          viewport={viewport}
        />
      </div>
      <StudioWorkspaceSplit controller={controller} frameTheme={frameTheme} viewport={viewport} />
    </div>
  );
}

export { MockupsStudioStory };
