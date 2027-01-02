import {
  Badge,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Separator,
  ThemeToggle,
  TopNav,
  TopNavActions,
  TopNavBar,
  TopNavBrand,
  TopNavItem,
  TopNavLinks,
  TopNavSubBar,
  useTheme,
} from "../index.ts";
import type { JSX } from "react";
import { useFabricApps } from "./fabric-apps.ts";

const EMPTY = 0;

interface PreviewHeaderProps {
  readonly activeLabel: string;
  readonly onSelectOverview: () => void;
}

function VisibilityBadge({ visibility }: { readonly visibility: string }): JSX.Element | null {
  if (visibility !== "owner-only") {
    return null;
  }
  return <Badge variant="warning">Private</Badge>;
}

function FabricTopNavLeft({
  apps,
  resolvedMode,
  theme,
}: {
  readonly apps: ReturnType<typeof useFabricApps>;
  readonly resolvedMode: string;
  readonly theme: string;
}): JSX.Element {
  if (apps.length === EMPTY) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <TopNavBrand>tstack-ui-kit</TopNavBrand>
        <Badge variant="info">{theme}</Badge>
        <Badge variant="outline">{resolvedMode}</Badge>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <TopNavBrand>Fabric</TopNavBrand>
      <Separator className="h-4" orientation="vertical" />
      <TopNavLinks>
        {apps.map((entry) => (
          <TopNavItem active={entry.mount === "/ui-kit"} href={entry.mount} key={entry.mount}>
            <span>{entry.label}</span>
            <VisibilityBadge visibility={entry.visibility} />
          </TopNavItem>
        ))}
      </TopNavLinks>
    </div>
  );
}

function FabricRootCrumb({ hasFabric }: { readonly hasFabric: boolean }): JSX.Element | null {
  if (!hasFabric) {
    return null;
  }
  return (
    <>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Fabric</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
    </>
  );
}

function PreviewHeader({ activeLabel, onSelectOverview }: PreviewHeaderProps): JSX.Element {
  const { resolvedMode, theme } = useTheme();
  const fabricApps = useFabricApps();
  const hasFabric = fabricApps.length > EMPTY;
  return (
    <TopNav>
      <TopNavBar>
        <FabricTopNavLeft apps={fabricApps} resolvedMode={resolvedMode} theme={theme} />
        <TopNavActions>
          <span className="text-xs font-medium text-muted-foreground">Theme</span>
          <ThemeToggle />
        </TopNavActions>
      </TopNavBar>
      <TopNavSubBar>
        <Breadcrumb>
          <BreadcrumbList>
            <FabricRootCrumb hasFabric={hasFabric} />
            <BreadcrumbItem>
              <BreadcrumbButton onClick={onSelectOverview}>UI Kit</BreadcrumbButton>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{activeLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex items-center gap-1.5">
          <Badge variant="info">{theme}</Badge>
          <Badge variant="outline">{resolvedMode}</Badge>
        </div>
      </TopNavSubBar>
    </TopNav>
  );
}

export { PreviewHeader };
