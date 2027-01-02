import { EvidenceCard, EvidenceGallery, ThemeProvider } from "../src/index.ts";
import { clickElement, queryRequiredElement, renderIntoDom } from "./components-harness.tsx";
import { expect, it } from "vitest";
import type { EvidenceItem } from "../src/index.ts";

const GALLERY_ITEMS: readonly EvidenceItem[] = [
  {
    badge: "SC-1",
    caption: "Verified stage switcher in desktop viewport",
    kind: "image",
    label: "cockpit-stage-1.png",
    relPath: ".verification-evidence/s07/cockpit-stage-1.png",
    src: "data:image/png;base64,iVBORw0KGgo=",
  },
  {
    badge: "SC-2",
    duration: "0:14",
    kind: "video",
    label: "live-build-recording.mp4",
    posterSrc: "data:image/png;base64,iVBORw0KGgo=",
    relPath: ".verification-evidence/s07/live-build-recording.mp4",
    src: "/api/evidence/live-build-recording.mp4",
  },
  {
    caption: "Poster preview without direct stream source",
    duration: "0:09",
    kind: "video",
    label: "poster-only-capture.webm",
    posterSrc: "data:image/png;base64,iVBORw0KGgo=",
    relPath: ".verification-evidence/s07/poster-only-capture.webm",
  },
  {
    badge: "FB-2 ✓",
    caption: "All 43 verification checks passed",
    kind: "text",
    label: "pnpm-check.log",
    relPath: ".verification-evidence/s07/pnpm-check.log",
    textPreview: "lint: PASS\ntypes: PASS\nRESULT: PASS",
  },
];

const EXPECTED_CARD_COUNT = 4;
const EXPECTED_MISSING_COUNT = 3;
const COLS_TWO = 2;
const COLS_THREE = 3;
const ZERO = 0;

const MISSING_MEDIA_ITEMS: readonly EvidenceItem[] = [
  {
    kind: "image",
    label: "missing-src.png",
    relPath: ".verification-evidence/s07/missing-src.png",
  },
  {
    kind: "image",
    label: "empty-src.png",
    src: "",
  },
  {
    duration: "0:05",
    kind: "video",
    label: "missing-poster.webm",
  },
];

function hasClassToken(el: HTMLElement | null, token: string): boolean {
  if (el === null) {
    return false;
  }
  return el.classList.contains(token);
}

function inspectContainerWrapper(): Readonly<Record<string, boolean>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <EvidenceGallery cols={COLS_THREE} items={GALLERY_ITEMS} />
    </ThemeProvider>,
  );

  try {
    const grid = queryRequiredElement(rendered.container, '[data-slot="evidence-gallery"]');
    return {
      gridHasResponsiveContainerCols:
        grid.className.includes("@[480px]:grid-cols-2") && grid.className.includes("@[720px]:grid-cols-3"),
      hasContainerAncestor: hasClassToken(grid.parentElement, "@container"),
    };
  } finally {
    rendered.unmount();
  }
}

function inspectMissingMediaFallbacks(): Readonly<Record<string, boolean | number>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <EvidenceGallery items={MISSING_MEDIA_ITEMS} />
    </ThemeProvider>,
  );

  try {
    const fallbacks = rendered.container.querySelectorAll('[data-slot="evidence-missing-preview"]');
    const images = rendered.container.querySelectorAll("img");
    const videoCard = queryRequiredElement(rendered.container, '[data-evidence-kind="video"]');
    return {
      fallbackCount: fallbacks.length,
      hasFallbackText: rendered.container.textContent.includes("No preview available"),
      hasVideoDuration: videoCard.textContent.includes("0:05"),
      imgCount: images.length,
    };
  } finally {
    rendered.unmount();
  }
}

function inspectGalleryCards(): Readonly<Record<string, boolean | number>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <EvidenceGallery cols={COLS_TWO} items={GALLERY_ITEMS} />
    </ThemeProvider>,
  );

  try {
    const cards = rendered.container.querySelectorAll('[data-slot="evidence-card"]');
    const videoEl = rendered.container.querySelector("video");
    const posterCard = queryRequiredElement(rendered.container, '[data-evidence-kind="video"]:nth-of-type(3)');
    const textCard = queryRequiredElement(rendered.container, '[data-evidence-kind="text"]');
    const textPre = queryRequiredElement(textCard, "pre");
    return {
      cardCount: cards.length,
      hasBadges: rendered.container.textContent.includes("SC-1") && rendered.container.textContent.includes("FB-2 ✓"),
      hasCaptions: rendered.container.textContent.includes("Verified stage switcher in desktop viewport"),
      hasDurationPill: posterCard.textContent.includes("0:09"),
      hasRelPathFooter: rendered.container.textContent.includes(".verification-evidence/s07/pnpm-check.log"),
      hasTerminalPre: textPre.className.includes("bg-slate-950") && textPre.textContent.includes("RESULT: PASS"),
      hasVideoControls: videoEl instanceof HTMLVideoElement && videoEl.controls,
    };
  } finally {
    rendered.unmount();
  }
}

function openImageZoom(container: HTMLElement): boolean {
  const card = queryRequiredElement(container, '[data-evidence-kind="image"]');
  const trigger = queryRequiredElement(card, '[data-slot="evidence-preview-trigger"]');
  clickElement(trigger);
  const popover = queryRequiredElement(document.body, '[data-slot="evidence-zoom-popover"]');
  const ok =
    popover.querySelector("img") !== null &&
    popover.textContent.includes(".verification-evidence/s07/cockpit-stage-1.png");
  clickElement(trigger);
  return ok;
}

function openTextExpand(container: HTMLElement): boolean {
  const card = queryRequiredElement(container, '[data-evidence-kind="text"]');
  clickElement(queryRequiredElement(card, '[data-slot="evidence-preview-trigger"]'));
  const popover = queryRequiredElement(document.body, '[data-slot="evidence-zoom-popover"]');
  return popover.querySelector("pre") !== null && popover.textContent.includes("RESULT: PASS");
}

function inspectZoomAndExpandPopovers(): Readonly<Record<string, boolean>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <EvidenceGallery items={GALLERY_ITEMS} />
    </ThemeProvider>,
  );

  try {
    return {
      imageZoomHasImg: openImageZoom(rendered.container),
      textExpandHasPre: openTextExpand(rendered.container),
    };
  } finally {
    rendered.unmount();
  }
}

function inspectMinimalEvidenceCard(): Readonly<Record<string, boolean>> {
  const rendered = renderIntoDom(
    <ThemeProvider>
      <EvidenceCard item={{ kind: "text", label: "stdout.txt", textPreview: "ok" }} />
    </ThemeProvider>,
  );

  try {
    return {
      hasLabel: rendered.container.textContent.includes("stdout.txt"),
      omitsFooterWhenNoRelPath: rendered.container.querySelector('[data-slot="evidence-card-footer"]') === null,
    };
  } finally {
    rendered.unmount();
  }
}

it(
  "renders EvidenceGallery with image, video controls, poster duration, and terminal text cards",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectGalleryCards()).toStrictEqual({
      cardCount: EXPECTED_CARD_COUNT,
      hasBadges: true,
      hasCaptions: true,
      hasDurationPill: true,
      hasRelPathFooter: true,
      hasTerminalPre: true,
      hasVideoControls: true,
    });
  },
);

it("opens click-to-zoom Popover for image cards and click-to-expand Popover for text logs", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectZoomAndExpandPopovers()).toStrictEqual({
    imageZoomHasImg: true,
    textExpandHasPre: true,
  });
});

it(
  "renders standalone EvidenceCard cleanly when optional badge, caption, and relPath are omitted",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectMinimalEvidenceCard()).toStrictEqual({
      hasLabel: true,
      omitsFooterWhenNoRelPath: true,
    });
  },
);

it("wraps the responsive EvidenceGallery grid inside its own @container ancestor", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(inspectContainerWrapper()).toStrictEqual({
    gridHasResponsiveContainerCols: true,
    hasContainerAncestor: true,
  });
});

it(
  "renders a clean 'No preview available' fallback instead of empty img tags when src and posterSrc are missing",
  { timeout: 10_000 },
  () => {
    expect.hasAssertions();

    expect(inspectMissingMediaFallbacks()).toStrictEqual({
      fallbackCount: EXPECTED_MISSING_COUNT,
      hasFallbackText: true,
      hasVideoDuration: true,
      imgCount: ZERO,
    });
  },
);
