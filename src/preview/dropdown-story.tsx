import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  DropdownContent,
  DropdownEmpty,
  DropdownItem,
  DropdownLabel,
  DropdownSearch,
  DropdownTrigger,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const DROPDOWN_TARGETS = [
  { app: "tkitchen", label: "Waiter Board", slug: "waiter" },
  { app: "code-viewer", label: "Projections Explorer", slug: "projections" },
  { app: "tstack", label: "Agent PR Triage", slug: "triage" },
  { app: "fabric", label: "Fabric Gateway", slug: "gateway" },
] as const;

const EMPTY_LIST = 0;

function readTargetLabel(selectedSlug: string): string {
  const found = DROPDOWN_TARGETS.find((item) => item.slug === selectedSlug);
  if (found) {
    return found.label;
  }
  return "Choose a surface";
}

function DropdownItemsList({
  filtered,
  onPick,
  selectedSlug,
}: {
  readonly filtered: readonly (typeof DROPDOWN_TARGETS)[number][];
  readonly onPick: (slug: string) => void;
  readonly selectedSlug: string;
}): JSX.Element {
  if (filtered.length === EMPTY_LIST) {
    return <DropdownEmpty>No surfaces found.</DropdownEmpty>;
  }
  return (
    <div className="max-h-60 overflow-y-auto p-1">
      <DropdownLabel>Workspace Surfaces</DropdownLabel>
      {filtered.map((item) => (
        <DropdownItem
          key={item.slug}
          onSelect={() => {
            onPick(item.slug);
          }}
          selected={selectedSlug === item.slug}
        >
          <span className="font-medium text-foreground">{item.label}</span>
          <span className="text-xs text-muted-foreground">{item.app}</span>
        </DropdownItem>
      ))}
    </div>
  );
}

function DropdownSection(): JSX.Element {
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState("triage");
  const trimmed = query.trim().toLowerCase();
  const filtered = DROPDOWN_TARGETS.filter((item) => `${item.label} ${item.app}`.toLowerCase().includes(trimmed));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dropdown (Searchable)</CardTitle>
        <CardDescription>
          Composable React compound menu (&lt;Dropdown&gt;, &lt;DropdownTrigger&gt;, &lt;DropdownContent&gt;,
          &lt;DropdownSearch&gt;, &lt;DropdownItem&gt;).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <Dropdown>
          <DropdownTrigger aria-label="Surface picker" className="min-w-64">
            <span>{readTargetLabel(selectedSlug)}</span>
          </DropdownTrigger>
          <DropdownContent className="w-72">
            <DropdownSearch
              aria-label="Filter surfaces"
              onValueChange={setQuery}
              placeholder="Filter surfaces..."
              value={query}
            />
            <DropdownItemsList filtered={filtered} onPick={setSelectedSlug} selectedSlug={selectedSlug} />
          </DropdownContent>
        </Dropdown>
        <Badge variant="outline">Selected: {selectedSlug}</Badge>
      </CardContent>
    </Card>
  );
}

export { DropdownSection };
