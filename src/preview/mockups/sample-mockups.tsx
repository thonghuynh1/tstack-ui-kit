import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  MultiSelect,
  Select,
  Textarea,
} from "../../index.ts";
import type { JSX } from "react";
import type { SelectItemOption } from "../../index.ts";
import { useState } from "react";

const COLUMN_OPTIONS: readonly SelectItemOption[] = [
  { label: "Todo", value: "todo" },
  { label: "Doing", value: "doing" },
  { label: "Done", value: "done" },
];

const LABEL_OPTIONS: readonly SelectItemOption[] = [
  { label: "UI Kit", value: "ui-kit" },
  { label: "Fabric", value: "fabric" },
  { label: "Responsive", value: "responsive" },
  { label: "Needs Review", value: "review" },
];

const ENV_OPTIONS: readonly SelectItemOption[] = [
  { label: "Local Dev", value: "local" },
  { label: "Dynamic Fabric", value: "fabric" },
  { label: "Production", value: "prod" },
];

function WaiterShipDialog({
  column,
  onOpenChange,
  open,
}: {
  readonly column: string;
  readonly onOpenChange: (next: boolean) => void;
  readonly open: boolean;
}): JSX.Element {
  return (
    <Dialog
      description="This prototype demonstrates how an agent or human can test a modal confirmation flow."
      footer={
        <>
          <Button
            onClick={() => {
              onOpenChange(false);
            }}
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Confirm Ship
          </Button>
        </>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="Ship Order #418?"
    >
      <p className="text-sm text-foreground">Current stage: {column}. Ready to publish to main.</p>
    </Dialog>
  );
}

function WaiterCardMockup(): JSX.Element {
  const [column, setColumn] = useState("doing");
  const [labels, setLabels] = useState<string[]>(["ui-kit", "responsive"]);
  const [notes, setNotes] = useState("Verify token contrast and mobile card wrapping before merge.");
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-foreground">Order #418 — Shared UI Workbench</h3>
          <Badge variant="info">Plan linked</Badge>
          <Badge variant="success">Gates green</Badge>
        </div>
        <Button
          onClick={() => {
            setConfirmOpen(true);
          }}
          size="sm"
        >
          Ship Slice
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Stage</span>
          <Select aria-label="Mockup stage" items={COLUMN_OPTIONS} onValueChange={setColumn} value={column} />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Tags</span>
          <MultiSelect aria-label="Mockup tags" items={LABEL_OPTIONS} onValueChange={setLabels} value={labels} />
        </div>
      </div>
      <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
        <span>Handoff Note</span>
        <Textarea
          aria-label="Mockup handoff note"
          onChange={(event) => {
            setNotes(event.target.value);
          }}
          value={notes}
        />
      </label>
      <WaiterShipDialog column={column} onOpenChange={setConfirmOpen} open={confirmOpen} />
    </div>
  );
}

function AppShellMockup(): JSX.Element {
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState("fabric");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            aria-label="Filter items"
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="Filter services or routes..."
            value={query}
          />
        </div>
        <Select aria-label="Target environment" items={ENV_OPTIONS} onValueChange={setTarget} value={target} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Waiter Board (/)</CardTitle>
            <CardDescription>Live collaboration board on tstack-ui-kit.</CardDescription>
          </CardHeader>
          <CardFooter className="justify-between">
            <Badge variant="success">Healthy</Badge>
            <Button size="sm" variant="outline">
              Open
            </Button>
          </CardFooter>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>UI Workbench (/ui-kit)</CardTitle>
            <CardDescription>Tokens, components, and prototype mockups.</CardDescription>
          </CardHeader>
          <CardFooter className="justify-between">
            <Badge variant="info">{target}</Badge>
            <Button size="sm" variant="secondary">
              Inspect
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export { AppShellMockup, WaiterCardMockup };
