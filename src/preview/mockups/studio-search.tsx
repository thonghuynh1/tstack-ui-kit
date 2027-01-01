import {
  Badge,
  Button,
  Dropdown,
  DropdownContent,
  DropdownEmpty,
  DropdownItem,
  DropdownLabel,
  DropdownSearch,
  DropdownTrigger,
} from "../../index.ts";
import type { BadgeVariant, ButtonVariant } from "../../index.ts";
import type { JSX } from "react";
import type { MockupRecord } from "./json-types.ts";
import { useState } from "react";

type StatusFilter = "all" | "draft" | "ready";

const EMPTY_COUNT = 0;
const STATUS_FILTERS: readonly StatusFilter[] = ["all", "draft", "ready"];

function activeButtonVariant(isActive: boolean): ButtonVariant {
  if (isActive) {
    return "default";
  }
  return "outline";
}

function statusBadgeVariant(status: "draft" | "ready"): BadgeVariant {
  if (status === "ready") {
    return "success";
  }
  return "warning";
}

function matchesSearch(record: MockupRecord, query: string, statusFilter: StatusFilter): boolean {
  const { meta } = record.current;
  if (statusFilter !== "all" && meta.status !== statusFilter) {
    return false;
  }
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length === EMPTY_COUNT) {
    return true;
  }
  const haystack = [meta.slug, meta.title, meta.app, meta.description, meta.status, ...meta.tags]
    .join(" ")
    .toLowerCase();
  return haystack.includes(trimmed);
}

function TriggerSummary({ active }: { readonly active: MockupRecord | null }): JSX.Element {
  if (active === null) {
    return <span className="text-muted-foreground">Select mockup...</span>;
  }
  const { meta, revision } = active.current;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <span className="truncate font-medium text-foreground">{meta.title}</span>
      <Badge variant="outline">v{String(revision.number)}</Badge>
      <Badge variant={statusBadgeVariant(meta.status)}>{meta.status}</Badge>
    </span>
  );
}

function DropdownFilterBar({
  filteredCount,
  onStatusFilter,
  statusFilter,
  totalCount,
}: {
  readonly filteredCount: number;
  readonly onStatusFilter: (next: StatusFilter) => void;
  readonly statusFilter: StatusFilter;
  readonly totalCount: number;
}): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-border bg-muted/40 px-2 py-1.5">
      <div className="flex items-center gap-1">
        {STATUS_FILTERS.map((status) => (
          <Button
            key={status}
            onClick={() => {
              onStatusFilter(status);
            }}
            size="sm"
            variant={activeButtonVariant(statusFilter === status)}
          >
            {status}
          </Button>
        ))}
      </div>
      <Badge variant="outline">
        {String(filteredCount)}/{String(totalCount)}
      </Badge>
    </div>
  );
}

function DropdownResultList({
  activeSlug,
  filtered,
  onSelect,
}: {
  readonly activeSlug: string;
  readonly filtered: readonly MockupRecord[];
  readonly onSelect: (record: MockupRecord) => void;
}): JSX.Element {
  if (filtered.length === EMPTY_COUNT) {
    return <DropdownEmpty>No mockups match your search.</DropdownEmpty>;
  }
  return (
    <div className="max-h-80 overflow-y-auto p-1">
      <DropdownLabel>JSON Mockups</DropdownLabel>
      {filtered.map((record) => {
        const { meta, revision } = record.current;
        return (
          <DropdownItem
            key={meta.slug}
            onSelect={() => {
              onSelect(record);
            }}
            selected={activeSlug === meta.slug}
          >
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-foreground">{meta.title}</span>
              <Badge variant="outline">v{String(revision.number)}</Badge>
              <Badge variant="outline">{meta.app}</Badge>
              <Badge variant={statusBadgeVariant(meta.status)}>{meta.status}</Badge>
            </span>
            <span className="text-xs text-muted-foreground">{meta.description}</span>
          </DropdownItem>
        );
      })}
    </div>
  );
}

function MockupSelector({
  activeSlug,
  items,
  onSelect,
}: {
  readonly activeSlug: string;
  readonly items: readonly MockupRecord[];
  readonly onSelect: (record: MockupRecord) => void;
}): JSX.Element {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const active = items.find((item) => item.current.meta.slug === activeSlug) ?? null;
  const filtered = items.filter((item) => matchesSearch(item, query, statusFilter));

  return (
    <Dropdown className="w-full sm:w-auto">
      <DropdownTrigger aria-label="Select mockup" className="w-full min-w-[260px] sm:max-w-md">
        <TriggerSummary active={active} />
      </DropdownTrigger>
      <DropdownContent className="w-[min(28rem,calc(100vw-2rem))]">
        <DropdownSearch
          aria-label="Search mockups"
          onValueChange={setQuery}
          placeholder="Search mockups by title, slug, app, or tag..."
          value={query}
        />
        <DropdownFilterBar
          filteredCount={filtered.length}
          onStatusFilter={setStatusFilter}
          statusFilter={statusFilter}
          totalCount={items.length}
        />
        <DropdownResultList activeSlug={activeSlug} filtered={filtered} onSelect={onSelect} />
      </DropdownContent>
    </Dropdown>
  );
}

export { MockupSelector };
