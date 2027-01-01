import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  ButtonGroup,
  Checkbox,
  Label,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  Separator,
  Slider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../src/index.ts";
import { clickElement, findByText, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { JSX } from "react";
import { useState } from "react";

const INITIAL_SLIDER = 50;

function OverlayAndTablePart({ mode }: { readonly mode: string }): JSX.Element {
  return (
    <>
      <Popover>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Popover Body</PopoverTitle>
        </PopoverContent>
      </Popover>
      <Tooltip>
        <TooltipTrigger>
          <Button size="sm">Tip Target</Button>
        </TooltipTrigger>
        <TooltipContent>Hint text</TooltipContent>
      </Tooltip>
      <ButtonGroup>
        <Button size="sm">A</Button>
        <Button size="sm">B</Button>
      </ButtonGroup>
      <Separator />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Mode: {mode}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>
  );
}

function BasePrimitivesHarness(): JSX.Element {
  const [checked, setChecked] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState("diff");
  const [zoom, setZoom] = useState(INITIAL_SLIDER);

  return (
    <div>
      <Alert variant="success">
        <AlertTitle>Ready</AlertTitle>
        <AlertDescription>All checks green</AlertDescription>
      </Alert>
      <Label>
        <Checkbox checked={checked} onCheckedChange={setChecked} />
        <span>Flag: {String(checked)}</span>
      </Label>
      <Slider aria-label="Zoom" onValueChange={setZoom} value={zoom} />
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">Tab One</TabsTrigger>
          <TabsTrigger value="two">Tab Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">Panel One</TabsContent>
        <TabsContent value="two">Panel Two</TabsContent>
      </Tabs>
      <ToggleGroup onValueChange={setMode} value={mode}>
        <ToggleGroupItem value="diff">Diff</ToggleGroupItem>
        <ToggleGroupItem value="split">Split</ToggleGroupItem>
      </ToggleGroup>
      <Toggle onPressedChange={setPressed} pressed={pressed}>
        Pin {String(pressed)}
      </Toggle>
      <OverlayAndTablePart mode={mode} />
    </div>
  );
}

function runPrimitivesChecks(): readonly [boolean, boolean, boolean, boolean] {
  const rendered = renderIntoDom(<BasePrimitivesHarness />);
  try {
    clickElement(queryRequiredElement(rendered.container, '[data-slot="checkbox"]'));
    clickElement(findByText(rendered.container, '[data-slot="tabs-trigger"]', "Tab Two"));
    clickElement(findByText(rendered.container, '[data-slot="toggle-group-item"]', "Split"));
    clickElement(findByText(rendered.container, '[data-slot="popover-trigger"]', "Open Popover"));
    const text = rendered.container.textContent;
    return [
      text.includes("Flag: true"),
      text.includes("Panel Two"),
      text.includes("Mode: split"),
      document.body.textContent.includes("Popover Body"),
    ];
  } finally {
    rendered.unmount();
  }
}

it(
  "renders and drives Alert, Checkbox, Slider, Tabs, ToggleGroup, Popover, Tooltip, and Table",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(runPrimitivesChecks()).toStrictEqual([true, true, true, true]);
  },
);
