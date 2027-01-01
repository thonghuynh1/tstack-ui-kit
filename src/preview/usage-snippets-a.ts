interface UsageSnippet {
  readonly json: string;
  readonly title: string;
  readonly tsx: string;
}

const JSON_INDENT = 2;

const INITIAL_REV = 1;

function toJsonSpec(options: {
  readonly root: Readonly<Record<string, unknown>>;
  readonly slug: string;
  readonly state: Readonly<Record<string, unknown>>;
  readonly title: string;
}): string {
  const { root, slug, state, title } = options;
  return JSON.stringify(
    {
      meta: { app: "docs", description: `${title} usage example`, slug, status: "ready", tags: ["primitive"], title },
      revision: {
        author: "agent",
        note: "Canonical usage example",
        number: INITIAL_REV,
        updatedAt: "2027-01-01T00:00:00.000Z",
      },
      root,
      schemaVersion: "1.0",
      state,
    },
    null,
    JSON_INDENT,
  );
}

const USAGE_PART_A: Readonly<Record<string, UsageSnippet>> = {
  accordion: {
    json: toJsonSpec({
      root: {
        defaultOpen: ["tokens"],
        items: [
          {
            children: [
              { content: "4-tier warm paper surfaces and 4-state semantic diff colors.", tone: "muted", type: "text" },
            ],
            label: "Warm paper tokens",
            value: "tokens",
          },
          {
            children: [
              { content: "Dropdown, Popover, and Tooltip portal into document.body.", tone: "muted", type: "text" },
            ],
            label: "Floating portal layers",
            value: "portal",
          },
        ],
        mode: "multiple",
        type: "accordion",
      },
      slug: "usage-accordion",
      state: {},
      title: "Accordion Usage",
    }),
    title: "Accordion",
    tsx: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "tstack-ui-kit";

<Accordion type="multiple" defaultValue={["tokens"]}>
  <AccordionItem value="tokens">
    <AccordionTrigger>Warm paper tokens</AccordionTrigger>
    <AccordionContent>4-tier warm paper surfaces and 4-state diff colors.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="portal">
    <AccordionTrigger>Floating portal layers</AccordionTrigger>
    <AccordionContent>Dropdown, Popover, and Tooltip portal cleanly.</AccordionContent>
  </AccordionItem>
</Accordion>`,
  },
  alert: {
    json: toJsonSpec({
      root: {
        children: [
          { description: "All 9 checks passed cleanly.", title: "Gates green", type: "alert", variant: "success" },
          {
            description: "isDeclined was removed from payments API.",
            title: "Breaking change",
            type: "alert",
            variant: "destructive",
          },
        ],
        gap: "sm",
        type: "stack",
      },
      slug: "usage-alert",
      state: {},
      title: "Alert Usage",
    }),
    title: "Alert",
    tsx: `import { Alert, AlertAction, AlertDescription, AlertTitle, Badge } from "tstack-ui-kit";

<Alert variant="success">
  <AlertTitle>All 9 gates passed</AlertTitle>
  <AlertDescription>Lint, types, seams, and tests are green.</AlertDescription>
  <AlertAction><Badge variant="success">PASS</Badge></AlertAction>
</Alert>`,
  },
  badge: {
    json: toJsonSpec({
      root: {
        children: [
          { label: "default", type: "badge", variant: "default" },
          { label: "success", type: "badge", variant: "success" },
          { label: "warning", type: "badge", variant: "warning" },
          { label: "moved", type: "badge", variant: "moved" },
        ],
        type: "row",
      },
      slug: "usage-badge",
      state: {},
      title: "Badge Usage",
    }),
    title: "Badge",
    tsx: `import { Badge } from "tstack-ui-kit";

<div className="flex gap-2">
  <Badge variant="success">Added</Badge>
  <Badge variant="warning">Modified</Badge>
  <Badge variant="destructive">Removed</Badge>
  <Badge variant="moved">Moved</Badge>
</div>`,
  },
  button: {
    json: toJsonSpec({
      root: {
        children: [
          { action: { key: "saved", kind: "toggle" }, label: "Save Changes", type: "button", variant: "default" },
          { action: { kind: "reset" }, label: "Reset", size: "sm", type: "button", variant: "outline" },
          { label: "Saved!", type: "badge", variant: "success", when: { equals: true, key: "saved" } },
        ],
        type: "row",
      },
      slug: "usage-button",
      state: { saved: false },
      title: "Button Usage",
    }),
    title: "Button",
    tsx: `import { Button } from "tstack-ui-kit";

<div className="flex gap-2">
  <Button variant="default" onClick={onSave}>Save Changes</Button>
  <Button variant="outline" size="sm">Cancel</Button>
  <Button variant="destructive" size="sm">Delete</Button>
</div>`,
  },
  card: {
    json: toJsonSpec({
      root: {
        badge: { label: "Ready", variant: "success" },
        children: [{ content: "Uses warm-paper card surface and border tokens.", type: "text" }],
        description: "Standard card with header, body, and footer.",
        footer: [{ label: "Open", size: "sm", type: "button", variant: "outline" }],
        title: "Waiter Board",
        type: "card",
      },
      slug: "usage-card",
      state: {},
      title: "Card Usage",
    }),
    title: "Card",
    tsx: `import { Badge, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "tstack-ui-kit";

<Card>
  <CardHeader>
    <CardTitle>Waiter Board</CardTitle>
    <CardDescription>Live collaboration board on tstack-ui-kit.</CardDescription>
  </CardHeader>
  <CardContent>Card body content</CardContent>
  <CardFooter className="justify-between">
    <span>Footer</span>
    <Badge variant="success">Ready</Badge>
  </CardFooter>
</Card>`,
  },
  controls: {
    json: toJsonSpec({
      root: {
        children: [
          { bind: "showAll", label: "Show unchanged entities", type: "checkbox" },
          { bind: "zoom", label: "Canvas zoom (%)", max: 150, min: 50, step: 5, type: "slider" },
        ],
        type: "stack",
      },
      slug: "usage-controls",
      state: { showAll: true, zoom: 100 },
      title: "Checkbox & Slider Usage",
    }),
    title: "Checkbox, Label & Slider",
    tsx: `import { Checkbox, Label, Slider } from "tstack-ui-kit";

<Label>
  <Checkbox checked={showAll} onCheckedChange={setShowAll} />
  <span>Show unchanged entities</span>
</Label>
<Slider min={50} max={150} step={5} value={zoom} onValueChange={setZoom} />`,
  },
  dialog: {
    json: toJsonSpec({
      root: {
        children: [
          { action: { key: "open", kind: "set", value: true }, label: "Open Dialog", type: "button" },
          {
            confirmAction: { key: "open", kind: "set", value: false },
            confirmLabel: "Confirm",
            description: "Confirm publishing this projection.",
            openBind: "open",
            title: "Publish Release",
            type: "dialog",
          },
        ],
        type: "stack",
      },
      slug: "usage-dialog",
      state: { open: false },
      title: "Dialog Usage",
    }),
    title: "Dialog",
    tsx: `import { Button, Dialog } from "tstack-ui-kit";

<Dialog
  open={open}
  onOpenChange={setOpen}
  title="Publish Release"
  description="Confirm publishing this projection."
  footer={<Button onClick={() => setOpen(false)}>Confirm</Button>}
>
  <p>Modal content inherits light and dark popover tokens.</p>
</Dialog>`,
  },
  table: {
    json: toJsonSpec({
      root: {
        caption: "Workspace surfaces and recent diff counts",
        columns: ["Surface", "Type", "Status"],
        rows: [
          ["@shop/worker", "Workspace", "Added (+2)"],
          ["OrderStatus", "Enum", "Modified (~3)"],
          ["RetryPolicies", "Registration", "Removed (-1)"],
        ],
        type: "table",
      },
      slug: "usage-table",
      state: {},
      title: "Table Usage",
    }),
    title: "Table",
    tsx: `import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "tstack-ui-kit";

<Table>
  <TableCaption>Active workspace surfaces</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Surface</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>@shop/worker</TableCell>
      <TableCell>Added</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
  },
};

export { USAGE_PART_A, toJsonSpec };
export type { UsageSnippet };
