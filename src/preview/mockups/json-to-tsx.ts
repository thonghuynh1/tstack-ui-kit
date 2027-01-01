import type {
  AccordionNode,
  AlertNode,
  BadgeNode,
  ButtonNode,
  CardNode,
  DeltaCountersNode,
  DialogNode,
  EmptyStateNode,
  GridCols,
  GridNode,
  MockupCondition,
  MockupNode,
  MockupSpec,
  RowNode,
  SegmentedNode,
  StackNode,
  StateValue,
  TableNode,
  TabsNode,
  TextNode,
} from "./json-types.ts";
import { COLS_FOUR, COLS_ONE, COLS_THREE, COLS_TWO } from "./json-types.ts";

interface EmitContext {
  readonly emitChild: (child: MockupNode, depth: number) => string;
  readonly imports: Set<string>;
}

const INDENT_STEP = 2;
const INITIAL_DEPTH = 2;
const EMPTY_COUNT = 0;
const DEPTH_ONE = 1;
const DEPTH_TWO = 2;
const DEPTH_THREE = 3;
const TPL_OPEN = "$";

const GAP_MAP: Readonly<Record<"sm" | "md" | "lg", string>> = {
  lg: "gap-5",
  md: "gap-3.5",
  sm: "gap-2",
};

const JUSTIFY_MAP: Readonly<Record<"start" | "between" | "end", string>> = {
  between: "justify-between",
  end: "justify-end",
  start: "justify-start",
};

const GRID_MAP: Readonly<Record<GridCols, string>> = {
  [COLS_FOUR]: "grid-cols-1 md:grid-cols-2 xl:grid-cols-4",
  [COLS_ONE]: "grid-cols-1",
  [COLS_THREE]: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
  [COLS_TWO]: "grid-cols-1 md:grid-cols-2",
};

const TONE_MAP: Readonly<Record<"default" | "muted" | "heading" | "mono", string>> = {
  default: "text-sm text-foreground",
  heading: "text-base font-semibold text-foreground",
  mono: "font-mono text-xs text-muted-foreground",
  muted: "text-xs text-muted-foreground",
};

function pad(depth: number): string {
  return " ".repeat(depth * INDENT_STEP);
}

function toPascalName(slug: string): string {
  const parts = slug.split(/[^a-zA-Z0-9]+/u).filter((part) => part.length > EMPTY_COUNT);
  if (parts.length === EMPTY_COUNT) {
    return "GeneratedMockup";
  }
  return parts.map((part) => `${part.charAt(EMPTY_COUNT).toUpperCase()}${part.slice(DEPTH_ONE)}`).join("");
}

function toSetterName(key: string): string {
  return `set${key.charAt(EMPTY_COUNT).toUpperCase()}${key.slice(DEPTH_ONE)}`;
}

function optionalAttr(name: string, value: string | undefined): string {
  if (typeof value === "string" && value.length > EMPTY_COUNT) {
    return ` ${name}=${JSON.stringify(value)}`;
  }
  return "";
}

function formatClassAttr(base: string, extra?: string): string {
  const joined = [base, extra ?? ""].filter((item) => item.trim().length > EMPTY_COUNT).join(" ");
  if (joined.length === EMPTY_COUNT) {
    return "";
  }
  return ` className=${JSON.stringify(joined)}`;
}

function formatTextExpr(raw: string): string {
  if (!raw.includes("{{")) {
    return raw;
  }
  const tpl = raw.replaceAll(/\{\{(?<varKey>[a-zA-Z0-9_]+)\}\}/gu, `${TPL_OPEN}{String($<varKey>)}`);
  return `{\`${tpl}\`}`;
}

function wrapCondition(when: MockupCondition | undefined, jsx: string, depth: number): string {
  if (!when) {
    return jsx;
  }
  const indent = pad(depth);
  return `${indent}{${when.key} === ${JSON.stringify(when.equals)} && (\n${jsx}\n${indent})}`;
}

function emitStack(node: StackNode, ctx: EmitContext, depth: number): string {
  const indent = pad(depth);
  const cls = formatClassAttr(`flex flex-col ${GAP_MAP[node.gap ?? "md"]}`, node.className);
  const inner = node.children.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)).join("\n");
  return `${indent}<div${cls}>\n${inner}\n${indent}</div>`;
}

function emitRow(node: RowNode, ctx: EmitContext, depth: number): string {
  const indent = pad(depth);
  const base = `flex flex-wrap items-center ${GAP_MAP[node.gap ?? "sm"]} ${JUSTIFY_MAP[node.justify ?? "start"]}`;
  const cls = formatClassAttr(base, node.className);
  const inner = node.children.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)).join("\n");
  return `${indent}<div${cls}>\n${inner}\n${indent}</div>`;
}

function emitGrid(node: GridNode, ctx: EmitContext, depth: number): string {
  const indent = pad(depth);
  const cls = formatClassAttr(`grid gap-3 ${GRID_MAP[node.cols ?? COLS_TWO]}`, node.className);
  const inner = node.children.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)).join("\n");
  return `${indent}<div${cls}>\n${inner}\n${indent}</div>`;
}

function emitCardBadgeLine(node: CardNode, imports: Set<string>, depth: number): readonly string[] {
  if (!node.badge) {
    return [];
  }
  imports.add("Badge");
  const variant = JSON.stringify(node.badge.variant ?? "secondary");
  return [`${pad(depth)}<Badge variant=${variant}>${formatTextExpr(node.badge.label)}</Badge>`];
}

function emitCardTitleLines(node: CardNode, imports: Set<string>, depth: number): readonly string[] {
  const parts: string[] = [];
  if (typeof node.title === "string") {
    imports.add("CardTitle");
    parts.push(`${pad(depth)}<CardTitle>${formatTextExpr(node.title)}</CardTitle>`);
  }
  if (typeof node.description === "string") {
    imports.add("CardDescription");
    parts.push(`${pad(depth)}<CardDescription>${formatTextExpr(node.description)}</CardDescription>`);
  }
  return [...parts, ...emitCardBadgeLine(node, imports, depth)];
}

function emitCardHeaderLines(node: CardNode, imports: Set<string>, depth: number): readonly string[] {
  const parts = emitCardTitleLines(node, imports, depth + DEPTH_ONE);
  if (parts.length === EMPTY_COUNT) {
    return [];
  }
  imports.add("CardHeader");
  const indent = pad(depth);
  return [`${indent}<CardHeader>`, ...parts, `${indent}</CardHeader>`];
}

function emitCardBodyLines(node: CardNode, ctx: EmitContext, depth: number): readonly string[] {
  if (node.children.length === EMPTY_COUNT) {
    return [];
  }
  ctx.imports.add("CardContent");
  const indent = pad(depth);
  return [
    `${indent}<CardContent className="flex flex-col gap-3">`,
    ...node.children.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)),
    `${indent}</CardContent>`,
  ];
}

function emitCardFooterLines(node: CardNode, ctx: EmitContext, depth: number): readonly string[] {
  if (!node.footer || node.footer.length === EMPTY_COUNT) {
    return [];
  }
  ctx.imports.add("CardFooter");
  const indent = pad(depth);
  return [
    `${indent}<CardFooter className="justify-between gap-2">`,
    ...node.footer.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)),
    `${indent}</CardFooter>`,
  ];
}

function emitCard(node: CardNode, ctx: EmitContext, depth: number): string {
  ctx.imports.add("Card");
  const indent = pad(depth);
  return [
    `${indent}<Card${optionalAttr("size", node.size)}${formatClassAttr("", node.className)}>`,
    ...emitCardHeaderLines(node, ctx.imports, depth + DEPTH_ONE),
    ...emitCardBodyLines(node, ctx, depth + DEPTH_ONE),
    ...emitCardFooterLines(node, ctx, depth + DEPTH_ONE),
    `${indent}</Card>`,
  ].join("\n");
}

function emitText(node: TextNode, depth: number): string {
  const cls = formatClassAttr(TONE_MAP[node.tone ?? "default"], node.className);
  return `${pad(depth)}<p${cls}>${formatTextExpr(node.content)}</p>`;
}

function emitBadge(node: BadgeNode, imports: Set<string>, depth: number): string {
  imports.add("Badge");
  const variant = JSON.stringify(node.variant ?? "secondary");
  return `${pad(depth)}<Badge variant=${variant}${formatClassAttr("", node.className)}>${formatTextExpr(node.label)}</Badge>`;
}

function emitButton(node: ButtonNode, imports: Set<string>, depth: number): string {
  imports.add("Button");
  const variant = JSON.stringify(node.variant ?? "default");
  const size = JSON.stringify(node.size ?? "default");
  return `${pad(depth)}<Button size=${size} variant=${variant}${formatClassAttr("", node.className)}>${formatTextExpr(node.label)}</Button>`;
}

function emitAlert(node: AlertNode, imports: Set<string>, depth: number): string {
  imports.add("Alert");
  imports.add("AlertTitle");
  const indent = pad(depth);
  const descLines: string[] = [];
  if (typeof node.description === "string") {
    imports.add("AlertDescription");
    descLines.push(`${pad(depth + DEPTH_ONE)}<AlertDescription>${formatTextExpr(node.description)}</AlertDescription>`);
  }
  return [
    `${indent}<Alert variant=${JSON.stringify(node.variant ?? "default")}${formatClassAttr("", node.className)}>`,
    `${pad(depth + DEPTH_ONE)}<AlertTitle>${formatTextExpr(node.title)}</AlertTitle>`,
    ...descLines,
    `${indent}</Alert>`,
  ].join("\n");
}

function emitEmptyActionLines(node: EmptyStateNode, ctx: EmitContext, depth: number): readonly string[] {
  if (!node.children || node.children.length === EMPTY_COUNT) {
    return [];
  }
  ctx.imports.add("EmptyStateAction");
  const indent = pad(depth);
  return [
    `${indent}<EmptyStateAction>`,
    ...node.children.map((child) => ctx.emitChild(child, depth + DEPTH_ONE)),
    `${indent}</EmptyStateAction>`,
  ];
}

function emitEmptyState(node: EmptyStateNode, ctx: EmitContext, depth: number): string {
  ctx.imports.add("EmptyState");
  ctx.imports.add("EmptyStateTitle");
  const indent = pad(depth);
  const descLines: string[] = [];
  if (typeof node.description === "string") {
    ctx.imports.add("EmptyStateDescription");
    descLines.push(
      `${pad(depth + DEPTH_ONE)}<EmptyStateDescription>${formatTextExpr(node.description)}</EmptyStateDescription>`,
    );
  }
  return [
    `${indent}<EmptyState${optionalAttr("size", node.size)}${formatClassAttr("", node.className)}>`,
    `${pad(depth + DEPTH_ONE)}<EmptyStateTitle>${formatTextExpr(node.title)}</EmptyStateTitle>`,
    ...descLines,
    ...emitEmptyActionLines(node, ctx, depth + DEPTH_ONE),
    `${indent}</EmptyState>`,
  ].join("\n");
}

function emitTableCell(cell: string | MockupNode, ctx: EmitContext, depth: number): string {
  if (typeof cell === "string") {
    return `${pad(depth)}<TableCell>${formatTextExpr(cell)}</TableCell>`;
  }
  return `${pad(depth)}<TableCell>\n${ctx.emitChild(cell, depth + DEPTH_ONE)}\n${pad(depth)}</TableCell>`;
}

function emitTable(node: TableNode, ctx: EmitContext, depth: number): string {
  for (const name of ["Table", "TableHeader", "TableBody", "TableRow", "TableHead", "TableCell"]) {
    ctx.imports.add(name);
  }
  const indent = pad(depth);
  const heads = node.columns
    .map((col) => `${pad(depth + DEPTH_THREE)}<TableHead>${formatTextExpr(col)}</TableHead>`)
    .join("\n");
  const rows = node.rows
    .map((row) => {
      const cells = row.map((cell) => emitTableCell(cell, ctx, depth + DEPTH_THREE)).join("\n");
      return `${pad(depth + DEPTH_TWO)}<TableRow>\n${cells}\n${pad(depth + DEPTH_TWO)}</TableRow>`;
    })
    .join("\n");
  return `${indent}<Table${formatClassAttr("", node.className)}>\n${pad(depth + DEPTH_ONE)}<TableHeader>\n${pad(depth + DEPTH_TWO)}<TableRow>\n${heads}\n${pad(depth + DEPTH_TWO)}</TableRow>\n${pad(depth + DEPTH_ONE)}</TableHeader>\n${pad(depth + DEPTH_ONE)}<TableBody>\n${rows}\n${pad(depth + DEPTH_ONE)}</TableBody>\n${indent}</Table>`;
}

function formatBindAttr(bind: string | undefined): string {
  if (typeof bind === "string" && bind.length > EMPTY_COUNT) {
    return ` value={${bind}} onValueChange={${toSetterName(bind)}}`;
  }
  return "";
}

function emitTabs(node: TabsNode, ctx: EmitContext, depth: number): string {
  for (const name of ["Tabs", "TabsList", "TabsTrigger", "TabsContent"]) {
    ctx.imports.add(name);
  }
  const indent = pad(depth);
  const triggers = node.items
    .map(
      (item) => `${pad(depth + DEPTH_TWO)}<TabsTrigger value=${JSON.stringify(item.value)}>${item.label}</TabsTrigger>`,
    )
    .join("\n");
  const panels = node.items
    .map(
      (item) =>
        `${pad(depth + DEPTH_ONE)}<TabsContent value=${JSON.stringify(item.value)}>\n${item.children.map((ch) => ctx.emitChild(ch, depth + DEPTH_TWO)).join("\n")}\n${pad(depth + DEPTH_ONE)}</TabsContent>`,
    )
    .join("\n");
  return `${indent}<Tabs${formatBindAttr(node.bind)}${formatClassAttr("", node.className)}>\n${pad(depth + DEPTH_ONE)}<TabsList${optionalAttr("variant", node.variant)}>\n${triggers}\n${pad(depth + DEPTH_ONE)}</TabsList>\n${panels}\n${indent}</Tabs>`;
}

function emitAccordion(node: AccordionNode, ctx: EmitContext, depth: number): string {
  for (const name of ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"]) {
    ctx.imports.add(name);
  }
  const indent = pad(depth);
  const items = node.items
    .map(
      (item) =>
        `${pad(depth + DEPTH_ONE)}<AccordionItem value=${JSON.stringify(item.value)}>\n${pad(depth + DEPTH_TWO)}<AccordionTrigger>${formatTextExpr(item.label)}</AccordionTrigger>\n${pad(depth + DEPTH_TWO)}<AccordionContent>\n${item.children.map((ch) => ctx.emitChild(ch, depth + DEPTH_THREE)).join("\n")}\n${pad(depth + DEPTH_TWO)}</AccordionContent>\n${pad(depth + DEPTH_ONE)}</AccordionItem>`,
    )
    .join("\n");
  return `${indent}<Accordion type=${JSON.stringify(node.mode ?? "multiple")}${formatClassAttr("", node.className)}>\n${items}\n${indent}</Accordion>`;
}

function emitDialog(node: DialogNode, ctx: EmitContext, depth: number): string {
  ctx.imports.add("Dialog");
  const indent = pad(depth);
  const body = (node.children ?? []).map((child) => ctx.emitChild(child, depth + DEPTH_ONE)).join("\n");
  return `${indent}<Dialog open={${node.openBind}} onOpenChange={${toSetterName(node.openBind)}} title=${JSON.stringify(node.title)}${optionalAttr("description", node.description)}${optionalAttr("size", node.size)}${formatClassAttr("", node.className)}>\n${body}\n${indent}</Dialog>`;
}

function emitSegmented(node: SegmentedNode, imports: Set<string>, depth: number): string {
  imports.add("SegmentedControl");
  imports.add("SegmentedControlItem");
  const indent = pad(depth);
  const opts = node.options
    .map(
      (opt) =>
        `${pad(depth + DEPTH_ONE)}<SegmentedControlItem value=${JSON.stringify(opt.value)}>${opt.label}</SegmentedControlItem>`,
    )
    .join("\n");
  return `${indent}<SegmentedControl value={${node.bind}} onValueChange={${toSetterName(node.bind)}}${formatClassAttr("", node.className)}>\n${opts}\n${indent}</SegmentedControl>`;
}

function pushNumericAttr(parts: string[], name: string, value: number | undefined): void {
  if (typeof value === "number") {
    parts.push(`${name}={${String(value)}}`);
  }
}

function emitDeltaCounters(node: DeltaCountersNode, imports: Set<string>, depth: number): string {
  imports.add("DeltaCounters");
  const attrs: string[] = [];
  pushNumericAttr(attrs, "added", node.added);
  pushNumericAttr(attrs, "removed", node.removed);
  pushNumericAttr(attrs, "modified", node.modified);
  pushNumericAttr(attrs, "moved", node.moved);
  return `${pad(depth)}<DeltaCounters ${attrs.join(" ")}${formatClassAttr("", node.className)} />`;
}

function emitTextControl(
  tag: "Input" | "Textarea",
  node: { readonly bind: string; readonly className?: string },
  depth: number,
): string {
  return `${pad(depth)}<${tag} value={${node.bind}} onChange={(event) => ${toSetterName(node.bind)}(event.target.value)}${formatClassAttr("", node.className)} />`;
}

function emitInputLeaf(node: MockupNode, imports: Set<string>, depth: number): string | null {
  if (node.type === "search-input") {
    imports.add("SearchInput");
    return `${pad(depth)}<SearchInput value={${node.bind}} onValueChange={${toSetterName(node.bind)}}${formatClassAttr("", node.className)} />`;
  }
  if (node.type === "input") {
    imports.add("Input");
    return emitTextControl("Input", node, depth);
  }
  if (node.type === "textarea") {
    imports.add("Textarea");
    return emitTextControl("Textarea", node, depth);
  }
  return null;
}

function emitMiscLeaf(node: MockupNode, ctx: EmitContext, depth: number): string {
  if (node.type === "dialog") {
    return emitDialog(node, ctx, depth);
  }
  if (node.type === "segmented-control") {
    return emitSegmented(node, ctx.imports, depth);
  }
  if (node.type === "delta-counters") {
    return emitDeltaCounters(node, ctx.imports, depth);
  }
  if (node.type === "divider") {
    ctx.imports.add("Separator");
    return `${pad(depth)}<Separator${formatClassAttr("", node.className)} />`;
  }
  return `${pad(depth)}{/* ${node.type} */}`;
}

function emitLayoutGroup(node: MockupNode, ctx: EmitContext, depth: number): string | null {
  if (node.type === "stack") {
    return emitStack(node, ctx, depth);
  }
  if (node.type === "row") {
    return emitRow(node, ctx, depth);
  }
  if (node.type === "grid") {
    return emitGrid(node, ctx, depth);
  }
  if (node.type === "card") {
    return emitCard(node, ctx, depth);
  }
  return null;
}

function emitDisplayGroup(node: MockupNode, ctx: EmitContext, depth: number): string | null {
  if (node.type === "text") {
    return emitText(node, depth);
  }
  if (node.type === "badge") {
    return emitBadge(node, ctx.imports, depth);
  }
  if (node.type === "button") {
    return emitButton(node, ctx.imports, depth);
  }
  if (node.type === "alert") {
    return emitAlert(node, ctx.imports, depth);
  }
  return null;
}

function emitDataGroup(node: MockupNode, ctx: EmitContext, depth: number): string | null {
  if (node.type === "empty-state") {
    return emitEmptyState(node, ctx, depth);
  }
  if (node.type === "table") {
    return emitTable(node, ctx, depth);
  }
  if (node.type === "tabs") {
    return emitTabs(node, ctx, depth);
  }
  if (node.type === "accordion") {
    return emitAccordion(node, ctx, depth);
  }
  return null;
}

function emitNodeInner(node: MockupNode, ctx: EmitContext, depth: number): string {
  return (
    emitLayoutGroup(node, ctx, depth) ??
    emitDisplayGroup(node, ctx, depth) ??
    emitDataGroup(node, ctx, depth) ??
    emitInputLeaf(node, ctx.imports, depth) ??
    emitMiscLeaf(node, ctx, depth)
  );
}

function emitNode(node: MockupNode, imports: Set<string>, depth: number): string {
  const ctx: EmitContext = {
    emitChild(child: MockupNode, nextDepth: number): string {
      return emitNode(child, imports, nextDepth);
    },
    imports,
  };
  return wrapCondition(node.when, emitNodeInner(node, ctx, depth), depth);
}

function emitStateHooks(state: Readonly<Record<string, StateValue>>): readonly string[] {
  return Object.entries(state).map(
    ([key, value]) => `  const [${key}, ${toSetterName(key)}] = useState(${JSON.stringify(value)});`,
  );
}

function buildImportHeader(stateCount: number, imports: Set<string>): readonly string[] {
  const lines: string[] = [];
  if (stateCount > EMPTY_COUNT) {
    lines.push('import { useState } from "react";');
  }
  const sorted = [...imports].toSorted();
  if (sorted.length > EMPTY_COUNT) {
    lines.push(`import { ${sorted.join(", ")} } from "tstack-ui-kit";`);
  }
  return lines;
}

function compileMockupToTsx(spec: MockupSpec): string {
  const imports = new Set<string>();
  const body = emitNode(spec.root, imports, INITIAL_DEPTH);
  const stateLines = emitStateHooks(spec.state);
  const headerLines = buildImportHeader(stateLines.length, imports);

  return [
    ...headerLines,
    "",
    `export function ${toPascalName(spec.meta.slug)}() {`,
    ...stateLines,
    "",
    "  return (",
    body,
    "  );",
    "}",
    "",
  ].join("\n");
}

export { compileMockupToTsx };
