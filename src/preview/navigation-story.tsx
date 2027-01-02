import {
  Badge,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
  TopNav,
  TopNavActions,
  TopNavBar,
  TopNavBrand,
  TopNavItem,
  TopNavLinks,
  TopNavSubBar,
} from "../index.ts";
import type { JSX } from "react";
import { useState } from "react";

interface SurfaceDemo {
  readonly badge?: string;
  readonly crumb: string;
  readonly label: string;
  readonly mount: string;
  readonly slug: string;
}

const DEFAULT_SURFACE: SurfaceDemo = {
  crumb: "Order #418",
  label: "Waiter Board",
  mount: "/",
  slug: "board",
};

const DEMO_SURFACES: readonly SurfaceDemo[] = [
  DEFAULT_SURFACE,
  { badge: "3", crumb: "Plan v4", label: "Projections", mount: "/projections", slug: "projections" },
  { crumb: "Mockups Studio", label: "UI Kit", mount: "/ui-kit", slug: "ui-kit" },
  { badge: "Private", crumb: "Pulse & Lessons", label: "Memory", mount: "/memory", slug: "memory" },
];

function findSurface(slug: string): SurfaceDemo {
  return DEMO_SURFACES.find((entry) => entry.slug === slug) ?? DEFAULT_SURFACE;
}

function surfaceBadge(badge: string | undefined): JSX.Element | null {
  if (typeof badge !== "string") {
    return null;
  }
  if (badge === "Private") {
    return <Badge variant="warning">{badge}</Badge>;
  }
  return <Badge variant="info">{badge}</Badge>;
}

function DemoBreadcrumbTail({
  current,
  onSelectRoot,
  showDetail,
}: {
  readonly current: SurfaceDemo;
  readonly onSelectRoot: () => void;
  readonly showDetail: boolean;
}): JSX.Element {
  if (!showDetail) {
    return (
      <BreadcrumbItem>
        <BreadcrumbPage>{current.label}</BreadcrumbPage>
      </BreadcrumbItem>
    );
  }
  return (
    <>
      <BreadcrumbItem>
        <BreadcrumbButton onClick={onSelectRoot}>{current.label}</BreadcrumbButton>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>{current.crumb}</BreadcrumbPage>
      </BreadcrumbItem>
    </>
  );
}

function DemoBreadcrumbTrail({
  current,
  onResetHome,
  onSelectRoot,
  showDetail,
}: {
  readonly current: SurfaceDemo;
  readonly onResetHome: () => void;
  readonly onSelectRoot: () => void;
  readonly showDetail: boolean;
}): JSX.Element {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onResetHome();
            }}
          >
            Fabric
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <DemoBreadcrumbTail current={current} onSelectRoot={onSelectRoot} showDetail={showDetail} />
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function toggleLabel(showDetail: boolean): string {
  if (showDetail) {
    return "Collapse trail";
  }
  return "Open detail";
}

function DemoPrimaryBar({
  current,
  onSelectSurface,
}: {
  readonly current: SurfaceDemo;
  readonly onSelectSurface: (slug: string) => void;
}): JSX.Element {
  return (
    <TopNavBar>
      <div className="flex flex-wrap items-center gap-2.5">
        <TopNavBrand>Fabric</TopNavBrand>
        <Separator className="h-4" orientation="vertical" />
        <TopNavLinks>
          {DEMO_SURFACES.map((surface) => (
            <TopNavItem
              active={surface.slug === current.slug}
              href={surface.mount}
              key={surface.slug}
              onClick={(event) => {
                event.preventDefault();
                onSelectSurface(surface.slug);
              }}
            >
              <span>{surface.label}</span>
              {surfaceBadge(surface.badge)}
            </TopNavItem>
          ))}
        </TopNavLinks>
      </div>
      <TopNavActions>
        <Badge variant="secondary">Owner</Badge>
      </TopNavActions>
    </TopNavBar>
  );
}

function DemoTwoRowBar({
  current,
  onResetHome,
  onSelectSurface,
  onToggleDetail,
  showDetail,
}: {
  readonly current: SurfaceDemo;
  readonly onResetHome: () => void;
  readonly onSelectSurface: (slug: string) => void;
  readonly onToggleDetail: () => void;
  readonly showDetail: boolean;
}): JSX.Element {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <TopNav className="static">
        <DemoPrimaryBar current={current} onSelectSurface={onSelectSurface} />
        <TopNavSubBar>
          <DemoBreadcrumbTrail
            current={current}
            onResetHome={onResetHome}
            onSelectRoot={onToggleDetail}
            showDetail={showDetail}
          />
          <Button onClick={onToggleDetail} size="sm" variant="outline">
            {toggleLabel(showDetail)}
          </Button>
        </TopNavSubBar>
      </TopNav>
    </div>
  );
}

function EllipsisBreadcrumbExample(): JSX.Element {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#overview">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>›</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator>›</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Navigation</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function NavigationSection(): JSX.Element {
  const [activeSlug, setActiveSlug] = useState("board");
  const [showDetail, setShowDetail] = useState(true);
  const current = findSurface(activeSlug);

  return (
    <Card>
      <CardHeader>
        <CardTitle>TopNav &amp; Breadcrumb</CardTitle>
        <CardDescription>
          Two-row shared navigation bar and accessible breadcrumb trail using Projections tokens.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <DemoTwoRowBar
          current={current}
          onResetHome={() => {
            setActiveSlug("board");
            setShowDetail(false);
          }}
          onSelectSurface={(slug) => {
            setActiveSlug(slug);
            setShowDetail(true);
          }}
          onToggleDetail={() => {
            setShowDetail((prev) => !prev);
          }}
          showDetail={showDetail}
        />
        <EllipsisBreadcrumbExample />
      </CardContent>
    </Card>
  );
}

export { NavigationSection };
