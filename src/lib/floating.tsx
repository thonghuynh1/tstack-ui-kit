import type { CSSProperties, JSX, ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

type FloatingAlign = "start" | "center" | "end";
type FloatingSide = "top" | "bottom";

interface FloatingRect {
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly width: number;
}

interface FloatingThemeScope {
  readonly className: string;
  readonly dataTheme: string | null;
}

interface FloatingBox {
  readonly left: number;
  readonly minWidth: number;
  readonly top: number;
}

interface VerticalCalcInput {
  readonly above: number;
  readonly below: number;
  readonly contentHeight: number;
  readonly viewportHeight: number;
}

const ZERO = 0;
const HALF = 2;
const VIEWPORT_PAD = 8;
const DEFAULT_OFFSET = 6;
const DEFAULT_FALLBACK_WIDTH = 280;
const DEFAULT_FALLBACK_HEIGHT = 240;

function readHorizontalPosition(options: {
  readonly align: FloatingAlign;
  readonly contentWidth: number;
  readonly triggerRect: FloatingRect;
}): number {
  const { align, contentWidth, triggerRect } = options;
  if (align === "end") {
    return triggerRect.right - contentWidth;
  }
  if (align === "center") {
    return triggerRect.left + triggerRect.width / HALF - contentWidth / HALF;
  }
  return triggerRect.left;
}

function clampHorizontal(left: number, contentWidth: number, viewportWidth: number): number {
  const maxLeft = Math.max(VIEWPORT_PAD, viewportWidth - contentWidth - VIEWPORT_PAD);
  return Math.min(Math.max(VIEWPORT_PAD, left), maxLeft);
}

function readTopVertical(input: VerticalCalcInput): number {
  if (input.above < VIEWPORT_PAD && input.below + input.contentHeight <= input.viewportHeight - VIEWPORT_PAD) {
    return input.below;
  }
  return Math.max(VIEWPORT_PAD, input.above);
}

function readBottomVertical(input: VerticalCalcInput): number {
  if (input.below + input.contentHeight > input.viewportHeight - VIEWPORT_PAD && input.above >= VIEWPORT_PAD) {
    return input.above;
  }
  return Math.max(VIEWPORT_PAD, input.below);
}

function readVerticalPosition(options: {
  readonly contentHeight: number;
  readonly offset: number;
  readonly side: FloatingSide;
  readonly triggerRect: FloatingRect;
  readonly viewportHeight: number;
}): number {
  const { contentHeight, offset, side, triggerRect, viewportHeight } = options;
  const calc: VerticalCalcInput = {
    above: triggerRect.top - contentHeight - offset,
    below: triggerRect.bottom + offset,
    contentHeight,
    viewportHeight,
  };
  if (side === "top") {
    return readTopVertical(calc);
  }
  return readBottomVertical(calc);
}

function computeFloatingBox(options: {
  readonly align: FloatingAlign;
  readonly contentHeight: number;
  readonly contentWidth: number;
  readonly offset: number;
  readonly side: FloatingSide;
  readonly triggerRect: FloatingRect;
}): FloatingBox {
  const { align, contentHeight, contentWidth, offset, side, triggerRect } = options;
  const viewportWidth = globalThis.innerWidth || DEFAULT_FALLBACK_WIDTH;
  const viewportHeight = globalThis.innerHeight || DEFAULT_FALLBACK_HEIGHT;
  const effectiveWidth = Math.max(contentWidth, triggerRect.width);
  const rawLeft = readHorizontalPosition({ align, contentWidth: effectiveWidth, triggerRect });
  return {
    left: clampHorizontal(rawLeft, effectiveWidth, viewportWidth),
    minWidth: triggerRect.width,
    top: readVerticalPosition({ contentHeight, offset, side, triggerRect, viewportHeight }),
  };
}

function readElementDataTheme(themed: Element): string | null {
  if (themed instanceof HTMLElement) {
    return themed.dataset["theme"] ?? null;
  }
  return null;
}

function extractThemeFromElement(themed: Element): FloatingThemeScope {
  const dataTheme = readElementDataTheme(themed);
  if (dataTheme === "dark" || themed.classList.contains("dark")) {
    return { className: "dark", dataTheme: dataTheme ?? "dark" };
  }
  return { className: "", dataTheme };
}

function readThemeScope(element: HTMLElement | null): FloatingThemeScope {
  if (element === null) {
    return { className: "", dataTheme: null };
  }
  const themed = element.closest("[data-theme], .dark");
  if (themed === null) {
    return { className: "", dataTheme: null };
  }
  return extractThemeFromElement(themed);
}

function readMeasuredSize(
  contentEl: HTMLElement | null,
  fallbackWidth: number,
  fallbackHeight: number,
): readonly [number, number] {
  if (contentEl === null) {
    return [fallbackWidth, fallbackHeight];
  }
  const { height: measuredHeight, width: measuredWidth } = contentEl.getBoundingClientRect();
  let width = fallbackWidth;
  if (measuredWidth > ZERO) {
    width = measuredWidth;
  }
  let height = fallbackHeight;
  if (measuredHeight > ZERO) {
    height = measuredHeight;
  }
  return [width, height];
}

function measureFloatingStyle(options: {
  readonly align: FloatingAlign;
  readonly contentEl: HTMLElement | null;
  readonly matchTriggerWidth: boolean;
  readonly offset: number;
  readonly side: FloatingSide;
  readonly triggerEl: HTMLElement | null;
}): CSSProperties {
  const { align, contentEl, matchTriggerWidth, offset, side, triggerEl } = options;
  if (triggerEl === null) {
    return { left: ZERO, position: "fixed", top: ZERO };
  }
  const triggerRect = triggerEl.getBoundingClientRect();
  const [contentWidth, contentHeight] = readMeasuredSize(contentEl, triggerRect.width, DEFAULT_FALLBACK_HEIGHT);
  const box = computeFloatingBox({ align, contentHeight, contentWidth, offset, side, triggerRect });
  const style: CSSProperties = { left: box.left, position: "fixed", top: box.top };
  if (matchTriggerWidth && box.minWidth > ZERO) {
    style.minWidth = box.minWidth;
  }
  return style;
}

function useFloatingPosition(options: {
  readonly align: FloatingAlign;
  readonly contentRef: { readonly current: HTMLElement | null };
  readonly matchTriggerWidth: boolean;
  readonly offset?: number;
  readonly open: boolean;
  readonly side: FloatingSide;
  readonly triggerRef: { readonly current: HTMLElement | null };
}): { readonly style: CSSProperties; readonly themeScope: FloatingThemeScope } {
  const { align, contentRef, matchTriggerWidth, offset = DEFAULT_OFFSET, open, side, triggerRef } = options;
  const [style, setStyle] = useState<CSSProperties>({ left: ZERO, position: "fixed", top: ZERO });
  const [themeScope, setThemeScope] = useState<FloatingThemeScope>({ className: "", dataTheme: null });

  useLayoutEffect(() => {
    function update(): void {
      setThemeScope(readThemeScope(triggerRef.current));
      setStyle(
        measureFloatingStyle({
          align,
          contentEl: contentRef.current,
          matchTriggerWidth,
          offset,
          side,
          triggerEl: triggerRef.current,
        }),
      );
    }
    if (open) {
      update();
      globalThis.addEventListener("resize", update);
      globalThis.addEventListener("scroll", update, true);
    }
    return (): void => {
      globalThis.removeEventListener("resize", update);
      globalThis.removeEventListener("scroll", update, true);
    };
  }, [align, contentRef, matchTriggerWidth, offset, open, side, triggerRef]);

  return { style, themeScope };
}

function containsTarget(element: HTMLElement | null, target: EventTarget | null): boolean {
  return element !== null && target instanceof Node && element.contains(target);
}

function useFloatingDismiss(options: {
  readonly contentRef: { readonly current: HTMLElement | null };
  readonly onClose: () => void;
  readonly open: boolean;
  readonly triggerRef: { readonly current: HTMLElement | null };
}): void {
  const { contentRef, onClose, open, triggerRef } = options;
  useEffect(() => {
    function handlePointerDown(event: PointerEvent): void {
      const insideTrigger = containsTarget(triggerRef.current, event.target);
      const insideContent = containsTarget(contentRef.current, event.target);
      if (!insideTrigger && !insideContent) {
        onClose();
      }
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }
    if (open) {
      document.addEventListener("pointerdown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
    }
    return (): void => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [contentRef, onClose, open, triggerRef]);
}

function themeAttr(dataTheme: string | null): { readonly "data-theme"?: string } {
  if (dataTheme === null) {
    return {};
  }
  return { "data-theme": dataTheme };
}

function FloatingPortal({
  children,
  themeScope,
}: {
  readonly children: ReactNode;
  readonly themeScope: FloatingThemeScope;
}): JSX.Element {
  return createPortal(
    <div className={themeScope.className} {...themeAttr(themeScope.dataTheme)}>
      {children}
    </div>,
    document.body,
  );
}

export { FloatingPortal, useFloatingDismiss, useFloatingPosition };
