import {
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  TopNav,
  TopNavActions,
  TopNavBar,
  TopNavBrand,
  TopNavItem,
  TopNavLinks,
  TopNavSubBar,
} from "../src/index.ts";
import { clickElement, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { JSX } from "react";
import { useState } from "react";

const FIRST = 0;
const SECOND = 1;

function NavigationHarness(): JSX.Element {
  const [depth, setDepth] = useState("detail");
  return (
    <TopNav className="static">
      <TopNavBar className="px-6">
        <TopNavBrand>Fabric</TopNavBrand>
        <TopNavLinks>
          <TopNavItem active href="/">
            Waiter Board
          </TopNavItem>
          <TopNavItem href="/projections">Projections</TopNavItem>
        </TopNavLinks>
        <TopNavActions>
          <span>Owner</span>
        </TopNavActions>
      </TopNavBar>
      <TopNavSubBar>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Fabric</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbButton
                onClick={() => {
                  setDepth("root");
                }}
              >
                Waiter Board
              </BreadcrumbButton>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{depth}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </TopNavSubBar>
    </TopNav>
  );
}

function readHtmlItem(items: NodeListOf<Element>, index: number): HTMLElement {
  const node = items.item(index);
  if (!(node instanceof HTMLElement)) {
    throw new TypeError(`Expected HTMLElement at index ${String(index)}`);
  }
  return node;
}

function inspectNavigation(container: HTMLElement): Readonly<Record<string, unknown>> {
  const navBar = queryRequiredElement(container, '[data-slot="top-nav-bar"]');
  const items = container.querySelectorAll('[data-slot="top-nav-item"]');
  const first = readHtmlItem(items, FIRST);
  const second = readHtmlItem(items, SECOND);
  const crumbButton = queryRequiredElement(container, '[data-slot="breadcrumb-button"]');
  const crumbPage = queryRequiredElement(container, '[data-slot="breadcrumb-page"]');
  const beforeClick = crumbPage.textContent;
  clickElement(crumbButton);

  return {
    activeAriaCurrent: first.getAttribute("aria-current"),
    activeDataAttr: first.dataset["active"] ?? "",
    afterClick: crumbPage.textContent,
    barPaddingOverride: navBar.className.includes("px-6") && !navBar.className.includes("px-4"),
    beforeClick,
    hasEllipsis: container.querySelector('[data-slot="breadcrumb-ellipsis"]') !== null,
    inactiveAriaCurrent: second.getAttribute("aria-current"),
    pageAriaCurrent: crumbPage.getAttribute("aria-current"),
  };
}

it(
  "renders TopNav and Breadcrumb with active aria-current, className overrides, and button trail action",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    const rendered = renderIntoDom(<NavigationHarness />);
    try {
      expect(inspectNavigation(rendered.container)).toStrictEqual({
        activeAriaCurrent: "page",
        activeDataAttr: "true",
        afterClick: "root",
        barPaddingOverride: true,
        beforeClick: "detail",
        hasEllipsis: true,
        inactiveAriaCurrent: null,
        pageAriaCurrent: "page",
      });
    } finally {
      rendered.unmount();
    }
  },
);
