import { expect, it } from "vitest";
import { DEFAULT_MOCKUP_RECORDS } from "../src/preview/mockups/json-samples.ts";
import { compileMockupToTsx } from "../src/preview/mockups/json-to-tsx.ts";

const MIN_SPEC_COUNT = 6;

function inspectAinhoTsx(): Readonly<Record<string, boolean>> {
  const ainho = DEFAULT_MOCKUP_RECORDS.find((entry) => entry.current.meta.slug === "ainho-viewer-full");
  if (!ainho) {
    throw new Error("Expected ainho-viewer-full spec to be auto-discovered");
  }
  const hasFabricNav = DEFAULT_MOCKUP_RECORDS.some(
    (entry) => entry.current.meta.slug === "fabric-navigation-breadcrumb",
  );
  const tsx = compileMockupToTsx(ainho.current);
  return {
    hasClassOverride: tsx.includes("border-[color:var(--added-border)]"),
    hasEmptyStateImport: tsx.includes("EmptyState"),
    hasExportFn: tsx.includes("export function AinhoViewerFull()"),
    hasFabricNav,
    hasMinSpecs: DEFAULT_MOCKUP_RECORDS.length >= MIN_SPEC_COUNT,
  };
}

it("auto-discovers specs/*.json records and compiles ainho-viewer-full to React TSX", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectAinhoTsx()).toStrictEqual({
    hasClassOverride: true,
    hasEmptyStateImport: true,
    hasExportFn: true,
    hasFabricNav: true,
    hasMinSpecs: true,
  });
});
