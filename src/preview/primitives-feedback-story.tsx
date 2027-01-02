import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupText,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  EmptyStateAction,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

const ZOOM_DEFAULT = 100;
const ZOOM_MIN = 50;
const ZOOM_MAX = 200;
const ZOOM_STEP = 10;

function AlertsSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Alert</CardTitle>
        <CardDescription>Semantic callout banners matching Projections neutral and diff tones.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Alert>
          <AlertTitle>Projections schema v1.0 active</AlertTitle>
          <AlertDescription>
            All workspace cards and token surfaces inherit light/dark theme automatically.
          </AlertDescription>
        </Alert>
        <Alert variant="success">
          <AlertTitle>All 9 gates passed</AlertTitle>
          <AlertDescription>Strict lint, types, seams, API report, knip, and unit tests are green.</AlertDescription>
          <AlertAction>
            <Badge variant="success">PASS</Badge>
          </AlertAction>
        </Alert>
        <Alert variant="warning">
          <AlertTitle>Breaking API modification detected</AlertTitle>
          <AlertDescription>Review changed function signatures before publishing a minor release.</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <AlertTitle>Export removed</AlertTitle>
          <AlertDescription>isDeclined was removed from the public payments API.</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

function PopoverAndTooltipCard(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Popover &amp; Tooltip</CardTitle>
        <CardDescription>Lightweight contextual floating panels and hover/focus hints.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <Popover>
          <PopoverTrigger>Filter settings</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Projection Display</PopoverTitle>
              <PopoverDescription>Configure node density and edge highlighting.</PopoverDescription>
            </PopoverHeader>
            <Separator />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Surface</span>
              <Badge variant="info">Warm paper</Badge>
            </div>
          </PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger>
            <Button size="sm" variant="outline">
              Hover for tip
            </Button>
          </TooltipTrigger>
          <TooltipContent>Press Esc to close popovers and dropdowns</TooltipContent>
        </Tooltip>
      </CardContent>
    </Card>
  );
}

function ZoomButtonGroup(): JSX.Element {
  const [zoom, setZoom] = useState(ZOOM_DEFAULT);
  return (
    <ButtonGroup>
      <ButtonGroupText>Zoom</ButtonGroupText>
      <Button
        aria-label="Zoom out"
        onClick={() => {
          setZoom((current) => Math.max(ZOOM_MIN, current - ZOOM_STEP));
        }}
        size="sm"
        variant="outline"
      >
        −
      </Button>
      <Button
        aria-label="Reset zoom"
        onClick={() => {
          setZoom(ZOOM_DEFAULT);
        }}
        size="sm"
        variant="outline"
      >
        {String(zoom)}%
      </Button>
      <Button
        aria-label="Zoom in"
        onClick={() => {
          setZoom((current) => Math.min(ZOOM_MAX, current + ZOOM_STEP));
        }}
        size="sm"
        variant="outline"
      >
        +
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupAndSeparatorCard(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>ButtonGroup &amp; Separator</CardTitle>
        <CardDescription>Joined toolbar buttons and hairline dividers.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ZoomButtonGroup />
        <Separator />
        <div className="flex h-6 items-center gap-3 text-xs text-muted-foreground">
          <span>Workspaces</span>
          <Separator orientation="vertical" />
          <span>Dependencies</span>
          <Separator orientation="vertical" />
          <span>API Surface</span>
        </div>
      </CardContent>
    </Card>
  );
}

function OverlaysAndGroupsSection(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <PopoverAndTooltipCard />
      <ButtonGroupAndSeparatorCard />
    </div>
  );
}

function EmptyStateSection(): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>EmptyState</CardTitle>
        <CardDescription>
          Dumb, className-customizable zero-data container in default and compact sizes.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2">
        <EmptyState>
          <EmptyStateIcon>
            <span aria-hidden="true" className="font-mono text-xs font-semibold">
              0
            </span>
          </EmptyStateIcon>
          <EmptyStateTitle>No sessions on this page</EmptyStateTitle>
          <EmptyStateDescription>
            Run an import or adjust your active filters to see matching transcripts.
          </EmptyStateDescription>
          <EmptyStateAction>
            <Button size="sm" variant="outline">
              Reset Filters
            </Button>
          </EmptyStateAction>
        </EmptyState>
        <EmptyState className="border-solid bg-card" size="sm">
          <EmptyStateTitle>Compact empty state</EmptyStateTitle>
          <EmptyStateDescription>Override border, surface, or padding with className.</EmptyStateDescription>
        </EmptyState>
      </CardContent>
    </Card>
  );
}

export { AccordionSection } from "./accordion-story.tsx";
export { DropdownSection } from "./dropdown-story.tsx";
export { NavigationSection } from "./navigation-story.tsx";
export { PreviewHeader } from "./preview-header.tsx";
export { AlertsSection, EmptyStateSection, OverlaysAndGroupsSection };
