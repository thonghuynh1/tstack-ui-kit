import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const INITIAL_SPLIT = 62;
const MIN_SPLIT = 25;
const MAX_SPLIT = 85;
const FULL_PERCENT = 100;

function ResizableSection(): JSX.Element {
  const [split, setSplit] = useState(INITIAL_SPLIT);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>Resizable</CardTitle>
          <CardDescription>
            Drag the divider (or use Arrow keys / double-click to reset) to adjust primary and secondary pane widths.
          </CardDescription>
        </div>
        <Badge variant="outline">
          {String(split)}% / {String(FULL_PERCENT - split)}%
        </Badge>
      </CardHeader>
      <CardContent>
        <Resizable
          className="h-56 rounded-xl border border-border bg-[var(--surface-subtle)] p-2"
          defaultSize={INITIAL_SPLIT}
          maxSize={MAX_SPLIT}
          minSize={MIN_SPLIT}
          onValueChange={setSplit}
          value={split}
        >
          <ResizablePanel
            className="items-center justify-center rounded-lg border border-border bg-card p-4 text-center"
            panel="primary"
          >
            <span className="text-sm font-semibold text-foreground">Preview Canvas</span>
            <span className="text-xs text-muted-foreground">{String(split)}% width</span>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize preview and inspector" />
          <ResizablePanel
            className="items-center justify-center rounded-lg border border-border bg-card p-4 text-center"
            panel="secondary"
          >
            <span className="text-sm font-semibold text-foreground">Live JSON Spec</span>
            <span className="text-xs text-muted-foreground">{String(FULL_PERCENT - split)}% width</span>
          </ResizablePanel>
        </Resizable>
      </CardContent>
    </Card>
  );
}

export { ResizableSection };
