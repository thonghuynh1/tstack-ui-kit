import {
  Badge,
  Button,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownTrigger,
  Input,
} from "../../index.ts";
import type { MockupRecord, MockupSpec } from "./json-types.ts";
import type { JSX } from "react";
import { useState } from "react";

const REV_STEP = 1;

function sortRevisionsDescending(record: MockupRecord): readonly MockupSpec[] {
  return [record.current, ...record.history].toSorted((left, right) => right.revision.number - left.revision.number);
}

function VersionSelector({
  onSelectVersion,
  record,
}: {
  readonly onSelectVersion: (revisionNumber: number) => void;
  readonly record: MockupRecord | null;
}): JSX.Element | null {
  if (record === null) {
    return null;
  }
  const activeRev = record.current.revision.number;
  const versions = sortRevisionsDescending(record);

  return (
    <Dropdown>
      <DropdownTrigger aria-label="Select mockup version" className="h-8 gap-1.5 px-2.5 text-xs">
        <span className="font-mono font-semibold">v{String(activeRev)}</span>
        <Badge className="text-[10px]" variant="outline">
          {String(versions.length)} rev
        </Badge>
      </DropdownTrigger>
      <DropdownContent className="w-72 p-1">
        <DropdownLabel>Mockup Revisions</DropdownLabel>
        {versions.map((entry) => {
          const isCurrent = entry.revision.number === activeRev;
          return (
            <DropdownItem
              key={entry.revision.number}
              onSelect={() => {
                if (!isCurrent) {
                  onSelectVersion(entry.revision.number);
                }
              }}
              selected={isCurrent}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-semibold">v{String(entry.revision.number)}</span>
                <Badge className="text-[10px]" variant="secondary">
                  {entry.revision.author}
                </Badge>
              </div>
              <span className="truncate text-[11px] text-muted-foreground">{entry.revision.note}</span>
            </DropdownItem>
          );
        })}
      </DropdownContent>
    </Dropdown>
  );
}

function VersionRestoreList({
  history,
  onRestoreVersion,
}: {
  readonly history: readonly MockupSpec[];
  readonly onRestoreVersion: (revisionNumber: number) => void;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {history.map((entry) => (
        <Button
          key={entry.revision.number}
          onClick={() => {
            onRestoreVersion(entry.revision.number);
          }}
          size="sm"
          variant="outline"
        >
          Restore v{String(entry.revision.number)}
        </Button>
      ))}
    </div>
  );
}

function SnapshotControls({
  nextRev,
  onSaveVersion,
}: {
  readonly nextRev: number;
  readonly onSaveVersion: (note: string) => void;
}): JSX.Element {
  const [note, setNote] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="min-w-[200px] flex-1">
        <Input
          aria-label="Version snapshot note"
          onChange={(event) => {
            setNote(event.target.value);
          }}
          placeholder="Snapshot note (e.g. tightened mobile card padding)..."
          value={note}
        />
      </div>
      <Button
        onClick={() => {
          onSaveVersion(note);
          setNote("");
        }}
        size="sm"
        variant="secondary"
      >
        Save v{String(nextRev)}
      </Button>
    </div>
  );
}

function VersionHistoryBar({
  onRestoreVersion,
  onSaveVersion,
  record,
}: {
  readonly onRestoreVersion: (revisionNumber: number) => void;
  readonly onSaveVersion: (note: string) => void;
  readonly record: MockupRecord;
}): JSX.Element {
  const { current, history } = record;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">Version</span>
          <Badge variant="info">schema v{current.schemaVersion}</Badge>
          <Badge variant="default">rev v{String(current.revision.number)}</Badge>
          <span className="text-xs text-muted-foreground">
            ({current.revision.author}: {current.revision.note})
          </span>
        </div>
        <VersionRestoreList history={history} onRestoreVersion={onRestoreVersion} />
      </div>
      <SnapshotControls nextRev={current.revision.number + REV_STEP} onSaveVersion={onSaveVersion} />
    </div>
  );
}

export { VersionHistoryBar, VersionSelector };
