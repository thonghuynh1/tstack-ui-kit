import { Badge, Button, Textarea } from "../../index.ts";
import type { ChangeEvent, JSX } from "react";
import type { MockupRecord, MockupSpec } from "./json-types.ts";
import { buildAgentCurlSnippet, buildReviewPrompt, formatRecordJson } from "./json-handoff.ts";
import { useRef, useState } from "react";
import { VersionHistoryBar } from "./studio-version-bar.tsx";
import { compileMockupToTsx } from "./json-to-tsx.ts";

interface JsonEditorPanelProps {
  readonly canDelete: boolean;
  readonly draftText: string;
  readonly fabricMessage: string;
  readonly frameTheme: string;
  readonly onChangeDraft: (next: string) => void;
  readonly onDelete: () => void;
  readonly onFormat: () => void;
  readonly onImportJson: (rawText: string) => void;
  readonly onPushFabric: () => void;
  readonly onRestoreVersion: (revisionNumber: number) => void;
  readonly onSaveVersion: (note: string) => void;
  readonly onToggleStatus: () => void;
  readonly parseError: string | null;
  readonly record: MockupRecord;
  readonly viewport: string;
}

const EDITOR_ROWS = 14;
const FEEDBACK_ROWS = 2;
const EMPTY_LEN = 0;
const FIRST_FILE = 0;
const COPY_TASKS = new WeakSet<Promise<void>>();

async function writeClipboard(value: string): Promise<boolean> {
  try {
    const { clipboard } = globalThis.navigator;
    await clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function triggerCopy(value: string, onCopied: (label: string) => void, label: string): void {
  async function run(): Promise<void> {
    const ok = await writeClipboard(value);
    if (ok) {
      onCopied(label);
    } else {
      onCopied("Copy blocked");
    }
  }
  COPY_TASKS.add(run());
}

function downloadRecordFile(record: MockupRecord): void {
  const blob = new Blob([`${formatRecordJson(record)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${record.current.meta.slug}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function readImportedFile(file: File, onImportJson: (rawText: string) => void): void {
  async function run(): Promise<void> {
    const text = await file.text();
    onImportJson(text);
  }
  COPY_TASKS.add(run());
}

function handleFileSelection(event: ChangeEvent<HTMLInputElement>, onImportJson: (rawText: string) => void): void {
  const { files } = event.target;
  if (files !== null) {
    const file = files[FIRST_FILE];
    if (file) {
      readImportedFile(file, onImportJson);
    }
  }
  event.target.value = "";
}

function JsonStatusBadge({ parseError }: { readonly parseError: string | null }): JSX.Element {
  if (parseError === null) {
    return <Badge variant="success">Live JSON valid</Badge>;
  }
  return <Badge variant="destructive">{parseError}</Badge>;
}

function OptionalBadge({
  label,
  variant,
}: {
  readonly label: string;
  readonly variant: "info" | "outline";
}): JSX.Element | null {
  if (label.length === EMPTY_LEN) {
    return null;
  }
  return <Badge variant={variant}>{label}</Badge>;
}

function nextStatusLabel(status: MockupSpec["meta"]["status"]): string {
  if (status === "ready") {
    return "Mark draft";
  }
  return "Mark ready";
}

function DeleteButton({
  canDelete,
  onDelete,
}: {
  readonly canDelete: boolean;
  readonly onDelete: () => void;
}): JSX.Element | null {
  if (!canDelete) {
    return null;
  }
  return (
    <Button onClick={onDelete} size="sm" variant="destructive">
      Delete
    </Button>
  );
}

function HandoffActions({
  curlCommand,
  onCopyCurl,
  onCopyPrompt,
  onCopyTsx,
}: {
  readonly curlCommand: string;
  readonly onCopyCurl: () => void;
  readonly onCopyPrompt: () => void;
  readonly onCopyTsx: () => void;
}): JSX.Element {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onCopyTsx} size="sm" variant="default">
          Copy React TSX
        </Button>
        <Button onClick={onCopyPrompt} size="sm" variant="outline">
          Copy Feedback for Agent
        </Button>
        <Button onClick={onCopyCurl} size="sm" variant="ghost">
          Copy Fabric PUT cURL
        </Button>
      </div>
      <pre className="overflow-x-auto rounded border border-border bg-background p-2 font-mono text-[11px] text-muted-foreground">
        {curlCommand}
      </pre>
    </>
  );
}

function AgentHandoffBox({
  frameTheme,
  record,
  viewport,
}: {
  readonly frameTheme: string;
  readonly record: MockupRecord;
  readonly viewport: string;
}): JSX.Element {
  const { current: spec } = record;
  const [feedback, setFeedback] = useState("");
  const [copiedNote, setCopiedNote] = useState("");
  const curlCommand = buildAgentCurlSnippet(record);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">Transfer &amp; Human ↔ Agent Loop</span>
        <OptionalBadge label={copiedNote} variant="info" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Review note for agent</span>
        <Textarea
          onChange={(event) => {
            setFeedback(event.target.value);
          }}
          placeholder="e.g. Make stat cards 2-col on tablet and add a cancel action..."
          rows={FEEDBACK_ROWS}
          value={feedback}
        />
        <HandoffActions
          curlCommand={curlCommand}
          onCopyCurl={() => {
            triggerCopy(curlCommand, setCopiedNote, "Copied Fabric PUT cURL");
          }}
          onCopyPrompt={() => {
            const prompt = buildReviewPrompt({ feedback, frameTheme, spec, viewport });
            triggerCopy(prompt, setCopiedNote, "Copied review prompt");
          }}
          onCopyTsx={() => {
            triggerCopy(compileMockupToTsx(spec), setCopiedNote, "Copied React TSX");
          }}
        />
      </div>
    </div>
  );
}

interface EditorHeaderProps {
  readonly canDelete: boolean;
  readonly fabricMessage: string;
  readonly onDelete: () => void;
  readonly onExportJson: () => void;
  readonly onFormat: () => void;
  readonly onImportClick: () => void;
  readonly onPushFabric: () => void;
  readonly onToggleStatus: () => void;
  readonly parseError: string | null;
  readonly status: MockupSpec["meta"]["status"];
}

function EditorHeaderActions(props: EditorHeaderProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button onClick={props.onToggleStatus} size="sm" variant="outline">
        {nextStatusLabel(props.status)}
      </Button>
      <Button onClick={props.onFormat} size="sm" variant="ghost">
        Format
      </Button>
      <Button onClick={props.onImportClick} size="sm" variant="ghost">
        Import .json
      </Button>
      <Button onClick={props.onExportJson} size="sm" variant="ghost">
        Export .json
      </Button>
      <Button onClick={props.onPushFabric} size="sm" variant="secondary">
        Save / Push
      </Button>
      <DeleteButton canDelete={props.canDelete} onDelete={props.onDelete} />
    </div>
  );
}

function EditorHeaderBar(props: EditorHeaderProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">Live JSON Spec</span>
        <JsonStatusBadge parseError={props.parseError} />
        <OptionalBadge label={props.fabricMessage} variant="outline" />
      </div>
      <EditorHeaderActions {...props} />
    </div>
  );
}

function clickFileInput(inputRef: { readonly current: HTMLInputElement | null }): void {
  if (inputRef.current !== null) {
    inputRef.current.click();
  }
}

function JsonEditorPanel(props: JsonEditorPanelProps): JSX.Element {
  const { current: spec } = props.record;
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
      <input
        accept=".json,application/json"
        className="hidden"
        onChange={(event) => {
          handleFileSelection(event, props.onImportJson);
        }}
        ref={fileInputRef}
        type="file"
      />
      <EditorHeaderBar
        canDelete={props.canDelete}
        fabricMessage={props.fabricMessage}
        onDelete={props.onDelete}
        onExportJson={() => {
          downloadRecordFile(props.record);
        }}
        onFormat={props.onFormat}
        onImportClick={() => {
          clickFileInput(fileInputRef);
        }}
        onPushFabric={props.onPushFabric}
        onToggleStatus={props.onToggleStatus}
        parseError={props.parseError}
        status={spec.meta.status}
      />
      <VersionHistoryBar
        onRestoreVersion={props.onRestoreVersion}
        onSaveVersion={props.onSaveVersion}
        record={props.record}
      />
      <Textarea
        aria-label="Mockup JSON Spec"
        className="font-mono text-xs"
        onChange={(event) => {
          props.onChangeDraft(event.target.value);
        }}
        rows={EDITOR_ROWS}
        value={props.draftText}
      />
      <AgentHandoffBox frameTheme={props.frameTheme} record={props.record} viewport={props.viewport} />
    </div>
  );
}

export { JsonEditorPanel };
