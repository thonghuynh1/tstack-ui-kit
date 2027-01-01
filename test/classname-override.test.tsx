import {
  Accordion,
  AccordionItem,
  Alert,
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  SearchInput,
  SegmentedControl,
  SegmentedControlItem,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../src/index.ts";
import { expect, it } from "vitest";
import { queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import type { JSX } from "react";

const NO_TIMER = 0;

function noop(): void {
  globalThis.clearTimeout(NO_TIMER);
}

function ClassNameHarness(): JSX.Element {
  return (
    <div>
      <Button className="h-12 rounded-none px-8">Wide</Button>
      <Badge className="rounded-md px-3">Custom Badge</Badge>
      <Card className="rounded-none bg-muted">Card Body</Card>
      <Alert className="border-dashed p-6">Notice</Alert>
      <Input className="h-11 bg-card" readOnly value="hello" />
      <SearchInput className="max-w-xs" inputClassName="h-11 rounded-full" onValueChange={noop} value="abc" />
      <Table className="text-xs" containerClassName="rounded-none border-0">
        <TableBody>
          <TableRow>
            <TableCell className="align-top">Top cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <SegmentedControl className="rounded-full" onValueChange={noop} value="one">
        <SegmentedControlItem className="px-4" value="one">
          One
        </SegmentedControlItem>
      </SegmentedControl>
      <Tabs defaultValue="first">
        <TabsList className="w-full">
          <TabsTrigger className="px-5" value="first">
            First
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Accordion defaultValue={["sec"]}>
        <AccordionItem className="rounded-none" value="sec">
          <span>Body</span>
        </AccordionItem>
      </Accordion>
      <Dialog className="max-w-4xl" onOpenChange={noop} open title="Wide Modal">
        <span>Modal body</span>
      </Dialog>
    </div>
  );
}

function collectClassNameOverrides(container: HTMLElement): Readonly<Record<string, boolean>> {
  const btn = queryRequiredElement(container, '[data-slot="button"]').className;
  const searchWrap = queryRequiredElement(container, '[data-slot="search-input-wrapper"]').className;
  const searchField = queryRequiredElement(container, '[data-slot="search-input"]').className;
  const tableWrap = queryRequiredElement(container, '[data-slot="table-container"]').className;
  const tableCell = queryRequiredElement(container, '[data-slot="table-cell"]').className;
  const dialog = queryRequiredElement(document.body, '[role="dialog"]').className;

  return {
    buttonHeightOverridden: btn.includes("h-12") && !btn.includes("h-9"),
    dialogWidthOverridden: dialog.includes("max-w-4xl") && !dialog.includes("max-w-lg"),
    searchInputOverridden: searchField.includes("h-11") && !searchField.includes("h-9"),
    searchWrapperOverridden: searchWrap.includes("max-w-xs"),
    tableCellOverridden: tableCell.includes("align-top") && !tableCell.includes("align-middle"),
    tableContainerOverridden: tableWrap.includes("border-0"),
  };
}

it("merges external className overrides cleanly across primitives", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  const rendered = renderIntoDom(<ClassNameHarness />);

  try {
    expect(collectClassNameOverrides(rendered.container)).toStrictEqual({
      buttonHeightOverridden: true,
      dialogWidthOverridden: true,
      searchInputOverridden: true,
      searchWrapperOverridden: true,
      tableCellOverridden: true,
      tableContainerOverridden: true,
    });
  } finally {
    rendered.unmount();
  }
});
