import type { ComponentProps, JSX, ReactNode } from "react";
import { layoutGraphEdges, measureNodeBoxes } from "../lib/graph-geometry.ts";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ComputedEdgePath } from "../lib/graph-geometry.ts";
import type { DiffStatus } from "./diff-badge.tsx";
import { cn } from "../lib/cn.ts";

type ProjectionEdgeStatus = "neutral" | DiffStatus;

interface ProjectionEdgeSpec {
  readonly from: string;
  readonly label?: string;
  readonly status?: ProjectionEdgeStatus;
  readonly to: string;
}

interface ProjectionGraphProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly edges: readonly ProjectionEdgeSpec[];
}

interface ProjectionNodeProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly nodeKey: string;
}

interface RenderedEdge {
  readonly key: string;
  readonly label: string | null;
  readonly path: ComputedEdgePath;
  readonly status: ProjectionEdgeStatus;
}

const EDGE_STATUSES: readonly ProjectionEdgeStatus[] = ["neutral", "added", "removed", "modified", "moved"];
const STROKE_WIDTH_NEUTRAL = 1.5;
const STROKE_WIDTH_DIFF = 2;
const HALO_EXTRA_WIDTH = 3;
const HALO_OPACITY = 0.85;
const ORIGIN_DOT_RADIUS = 2.5;
const LABEL_CHAR_WIDTH = 6.2;
const LABEL_PAD_X = 10;
const LABEL_PILL_HEIGHT = 16;
const LABEL_HALF = 2;
const LABEL_TEXT_DY = 3.5;
const LABEL_HORIZ_LIFT = 13;

const EDGE_COLORS: Readonly<Record<ProjectionEdgeStatus, string>> = {
  added: "var(--added-border)",
  modified: "var(--modified-border)",
  moved: "var(--moved-border)",
  neutral: "var(--edge-muted)",
  removed: "var(--removed-border)",
};

function edgeDashProps(status: ProjectionEdgeStatus): { readonly strokeDasharray?: string } {
  if (status === "removed") {
    return { strokeDasharray: "5 4" };
  }
  if (status === "moved") {
    return { strokeDasharray: "4 3" };
  }
  return {};
}

function edgeStrokeWidth(status: ProjectionEdgeStatus): number {
  if (status === "neutral") {
    return STROKE_WIDTH_NEUTRAL;
  }
  return STROKE_WIDTH_DIFF;
}

function resolveRenderedEdges(
  edges: readonly ProjectionEdgeSpec[],
  container: HTMLDivElement,
): readonly RenderedEdge[] {
  return layoutGraphEdges(edges, measureNodeBoxes(container)).map((item) => ({
    key: `${item.edge.from}-${item.edge.to}-${String(item.index)}`,
    label: item.edge.label ?? null,
    path: item.path,
    status: item.edge.status ?? "neutral",
  }));
}

function attachResizeObserver(container: HTMLDivElement, onResize: () => void): ResizeObserver | null {
  if (typeof ResizeObserver !== "function") {
    return null;
  }
  const observer = new ResizeObserver(onResize);
  observer.observe(container);
  return observer;
}

function useMeasuredGraph(
  containerRef: { readonly current: HTMLDivElement | null },
  edges: readonly ProjectionEdgeSpec[],
): readonly RenderedEdge[] {
  const [rendered, setRendered] = useState<readonly RenderedEdge[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    function recompute(): void {
      if (container !== null) {
        setRendered(resolveRenderedEdges(edges, container));
      }
    }
    let observer: ResizeObserver | null = null;
    if (container !== null) {
      recompute();
      observer = attachResizeObserver(container, recompute);
      globalThis.addEventListener("resize", recompute);
    }
    return (): void => {
      if (observer !== null) {
        observer.disconnect();
      }
      globalThis.removeEventListener("resize", recompute);
    };
  }, [containerRef, edges]);

  return rendered;
}

function ArrowMarkers({ markerPrefix }: { readonly markerPrefix: string }): JSX.Element {
  return (
    <defs>
      {EDGE_STATUSES.map((status) => (
        <marker
          id={`${markerPrefix}-${status}`}
          key={status}
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          markerWidth="8"
          orient="auto"
          refX="8"
          refY="4"
          viewBox="0 0 8 8"
        >
          <path d="M 0 0.75 L 8 4 L 0 7.25 z" fill={EDGE_COLORS[status]} />
        </marker>
      ))}
    </defs>
  );
}

function computeLabelCenterY(path: ComputedEdgePath): number {
  if (path.axis === "horizontal") {
    return path.labelY - LABEL_HORIZ_LIFT;
  }
  return path.labelY;
}

function EdgeLabel({ edge }: { readonly edge: RenderedEdge }): JSX.Element | null {
  if (edge.label === null) {
    return null;
  }
  const pillWidth = Math.ceil(edge.label.length * LABEL_CHAR_WIDTH + LABEL_PAD_X);
  const centerY = computeLabelCenterY(edge.path);
  const rectX = edge.path.labelX - pillWidth / LABEL_HALF;
  const rectY = centerY - LABEL_PILL_HEIGHT / LABEL_HALF;
  return (
    <g>
      <rect
        fill="var(--surface-raised)"
        height={LABEL_PILL_HEIGHT}
        rx="4"
        stroke="var(--border)"
        strokeWidth="1"
        width={pillWidth}
        x={rectX}
        y={rectY}
      />
      <text
        className="fill-foreground font-mono text-[10px]"
        textAnchor="middle"
        x={edge.path.labelX}
        y={centerY + LABEL_TEXT_DY}
      >
        {edge.label}
      </text>
    </g>
  );
}

function EdgeSvgLayer({
  edges,
  markerPrefix,
}: {
  readonly edges: readonly RenderedEdge[];
  readonly markerPrefix: string;
}): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 size-full overflow-visible"
      data-slot="projection-graph-edges"
    >
      <ArrowMarkers markerPrefix={markerPrefix} />
      {edges.map((edge) => (
        <g data-edge-status={edge.status} key={edge.key}>
          <path
            d={edge.path.pathData}
            fill="none"
            opacity={HALO_OPACITY}
            stroke="var(--surface-canvas)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={edgeStrokeWidth(edge.status) + HALO_EXTRA_WIDTH}
          />
          <circle cx={edge.path.startX} cy={edge.path.startY} fill={EDGE_COLORS[edge.status]} r={ORIGIN_DOT_RADIUS} />
          <path
            d={edge.path.pathData}
            fill="none"
            markerEnd={`url(#${markerPrefix}-${edge.status})`}
            stroke={EDGE_COLORS[edge.status]}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={edgeStrokeWidth(edge.status)}
            {...edgeDashProps(edge.status)}
          />
          <EdgeLabel edge={edge} />
        </g>
      ))}
    </svg>
  );
}

function ProjectionGraph({ children, className, edges, ...props }: ProjectionGraphProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawId = useId();
  const markerPrefix = `pj-arrow-${rawId.replaceAll(":", "")}`;
  const renderedEdges = useMeasuredGraph(containerRef, edges);

  return (
    <div className={cn("relative", className)} data-slot="projection-graph" ref={containerRef} {...props}>
      <div className="relative z-20 px-16" data-slot="projection-graph-content">
        {children}
      </div>
      <EdgeSvgLayer edges={renderedEdges} markerPrefix={markerPrefix} />
    </div>
  );
}

function ProjectionNode({ children, className, nodeKey, ...props }: ProjectionNodeProps): JSX.Element {
  return (
    <div className={cn("min-w-0", className)} data-projection-node={nodeKey} data-slot="projection-node" {...props}>
      {children}
    </div>
  );
}

export { ProjectionGraph, ProjectionNode };
export type { ProjectionEdgeSpec, ProjectionEdgeStatus, ProjectionGraphProps, ProjectionNodeProps };
