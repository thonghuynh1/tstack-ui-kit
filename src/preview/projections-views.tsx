import { Badge, DeltaCounters, DiffBadge, ProjectionEntity, ProjectionGraph, ProjectionNode } from "../index.ts";
import type { JSX } from "react";
import type { ProjectionEdgeSpec } from "../index.ts";

interface ArchNode {
  readonly key: string;
  readonly kind: string;
  readonly name: string;
  readonly status: "neutral" | "added" | "modified";
  readonly version: string;
}

const ARCH_COLUMNS: readonly (readonly ArchNode[])[] = [
  [
    { key: "api", kind: "Workspace", name: "@shop/api", status: "neutral", version: "4.2.0" },
    { key: "worker", kind: "Workspace", name: "@shop/worker", status: "added", version: "1.0.0" },
    { key: "storefront", kind: "Workspace", name: "@shop/storefront", status: "neutral", version: "5.0.1" },
  ],
  [
    { key: "checkout", kind: "Workspace", name: "@shop/checkout", status: "neutral", version: "1.9.0" },
    { key: "queue", kind: "Workspace", name: "@shop/queue", status: "added", version: "1.0.0" },
  ],
  [
    { key: "database", kind: "Workspace", name: "@shop/database", status: "neutral", version: "3.0.2" },
    { key: "payments", kind: "Workspace", name: "@shop/payments", status: "modified", version: "2.1.0" },
  ],
];

const ARCH_EDGES: readonly ProjectionEdgeSpec[] = [
  { from: "api", status: "neutral", to: "checkout" },
  { from: "api", status: "added", to: "queue" },
  { from: "worker", status: "added", to: "queue" },
  { from: "worker", status: "added", to: "payments" },
  { from: "checkout", status: "neutral", to: "database" },
  { from: "checkout", status: "removed", to: "payments" },
  { from: "queue", status: "added", to: "database" },
  { from: "storefront", status: "neutral", to: "checkout" },
];

const SERVICE_EDGES: readonly ProjectionEdgeSpec[] = [
  { from: "sync-worker", status: "neutral", to: "inventory" },
  { from: "sync-worker", status: "neutral", to: "order-store" },
  { from: "inventory", status: "removed", to: "retry" },
  { from: "inventory", status: "added", to: "options" },
];

function renderArchFooter(status: ArchNode["status"]): JSX.Element | null {
  if (status === "neutral") {
    return null;
  }
  return <DiffBadge status={status} />;
}

function ArchitectureView({ changesOnly }: { readonly changesOnly: boolean }): JSX.Element {
  const columns = ARCH_COLUMNS.map((col) => col.filter((item) => !changesOnly || item.status !== "neutral"));
  const visibleEdges = ARCH_EDGES.filter((edge) => !changesOnly || edge.status !== "neutral");

  return (
    <ProjectionGraph edges={visibleEdges}>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-20">
        {columns.map((col, colIndex) => (
          <div className="flex flex-col justify-center gap-8" key={`col-${String(colIndex)}`}>
            {col.map((node) => (
              <ProjectionNode key={node.key} nodeKey={node.key}>
                <ProjectionEntity
                  footer={renderArchFooter(node.status)}
                  headerAction={<span className="font-mono text-[11px] text-muted-foreground">{node.version}</span>}
                  status={node.status}
                  title={node.kind}
                >
                  <div className="px-3 py-2.5 font-mono text-xs font-medium text-foreground">{node.name}</div>
                </ProjectionEntity>
              </ProjectionNode>
            ))}
          </div>
        ))}
      </div>
    </ProjectionGraph>
  );
}

function PackageApiView(): JSX.Element {
  return (
    <ProjectionEntity subtitle="4 declarations · 2 breaking" title="Declarations">
      <div className="divide-y divide-border">
        <div className="flex flex-col gap-2 p-3">
          <span className="font-mono text-xs font-semibold text-foreground">isDeclined</span>
          <code className="w-fit rounded border border-[color:var(--removed-border)] bg-[var(--removed-muted)] px-2 py-1 font-mono text-xs text-[color:var(--removed)]">
            − isDeclined(error: unknown): boolean
          </code>
          <div className="flex flex-wrap items-center gap-3">
            <DiffBadge status="removed" />
            <Badge variant="destructive">Breaking</Badge>
          </div>
        </div>
        <div className="flex flex-col gap-2 p-3">
          <span className="font-mono text-xs font-semibold text-foreground">charge</span>
          <code className="rounded border border-border bg-[var(--surface-inset)] px-2 py-1 font-mono text-xs text-foreground">
            charge(cardToken: string, amountCents: number,{" "}
            <span className="rounded bg-[var(--added-muted)] px-1 text-[color:var(--added)]">signal?: AbortSignal</span>
            ): Promise&lt;string&gt;
          </code>
          <div className="flex flex-wrap items-center gap-3">
            <DiffBadge status="modified" />
            <Badge variant="outline">Additive</Badge>
          </div>
        </div>
        <div className="flex flex-col gap-2 p-3">
          <span className="font-mono text-xs font-semibold text-foreground">isRetryable</span>
          <code className="w-fit rounded border border-[color:var(--added-border)] bg-[var(--added-muted)] px-2 py-1 font-mono text-xs text-[color:var(--added)]">
            + isRetryable(error: unknown): boolean
          </code>
          <div className="flex flex-wrap items-center gap-3">
            <DiffBadge status="added" />
            <Badge variant="outline">Additive</Badge>
          </div>
        </div>
      </div>
    </ProjectionEntity>
  );
}

function DataModelView(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <ProjectionEntity
        headerAction={<DiffBadge status="modified" />}
        status="modified"
        subtitle="enum"
        title="OrderStatus"
      >
        <div className="divide-y divide-border font-mono text-xs">
          <div className="flex items-center justify-between bg-[var(--added-muted)] px-3 py-1.5 text-[color:var(--added)]">
            <span>AWAITING_PAYMENT</span>
            <span>+</span>
          </div>
          <div className="px-3 py-1.5 text-foreground">PAID</div>
          <div className="px-3 py-1.5 text-foreground">SHIPPED</div>
          <div className="flex items-center justify-between bg-[var(--added-muted)] px-3 py-1.5 text-[color:var(--added)]">
            <span>PAYMENT_FAILED</span>
            <span>+</span>
          </div>
        </div>
      </ProjectionEntity>
      <ProjectionEntity subtitle="table" title="Order">
        <div className="divide-y divide-border font-mono text-xs">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span>
              <strong className="mr-2 text-muted-foreground">PK</strong>id
            </span>
            <span className="text-muted-foreground">String</span>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5">
            <span>
              <strong className="mr-2 text-muted-foreground">FK</strong>customerId
            </span>
            <span className="text-muted-foreground">String</span>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5">
            <span>status</span>
            <span className="text-muted-foreground">enum:OrderStatus</span>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5">
            <span>totalCents</span>
            <span className="text-muted-foreground">Int</span>
          </div>
        </div>
      </ProjectionEntity>
    </div>
  );
}

function ServiceLeafRow(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <ProjectionNode nodeKey="retry">
        <ProjectionEntity
          footer={<DiffBadge status="removed" />}
          headerAction={<Badge variant="outline">Singleton</Badge>}
          status="removed"
          title="Self-registered"
        >
          <div className="px-3 py-2.5 font-mono text-xs font-semibold text-foreground">RetryPolicies</div>
        </ProjectionEntity>
      </ProjectionNode>
      <ProjectionNode nodeKey="options">
        <ProjectionEntity
          footer={<DiffBadge status="added" />}
          headerAction={<Badge variant="outline">Singleton</Badge>}
          status="added"
          title="Self-registered"
        >
          <div className="px-3 py-2.5 font-mono text-xs font-semibold text-foreground">InventoryOptions</div>
        </ProjectionEntity>
      </ProjectionNode>
    </div>
  );
}

function ServiceRegistrationsView(): JSX.Element {
  return (
    <ProjectionGraph edges={SERVICE_EDGES}>
      <div className="flex flex-col gap-10">
        <div className="mx-auto w-full max-w-xs">
          <ProjectionNode nodeKey="sync-worker">
            <ProjectionEntity headerAction={<Badge variant="outline">Singleton</Badge>} title="IHostedService">
              <div className="px-3 py-2.5 font-mono text-xs font-semibold text-foreground">SyncWorker</div>
            </ProjectionEntity>
          </ProjectionNode>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <ProjectionNode nodeKey="inventory">
            <ProjectionEntity
              footer={<DiffBadge label="Lifetime and dependencies changed" status="modified" />}
              headerAction={<Badge variant="outline">Singleton</Badge>}
              status="modified"
              title="IInventoryClient"
            >
              <div className="flex flex-col gap-1.5 px-3 py-2.5 font-mono text-xs">
                <span className="text-[11px]">
                  <span className="line-through text-[color:var(--removed)]">Transient</span> →{" "}
                  <span className="text-[color:var(--added)]">Singleton</span>
                </span>
                <span className="font-semibold text-foreground">InventoryClient</span>
                <span className="text-[color:var(--removed)]">− RetryPolicies</span>
                <span className="text-[color:var(--added)]">+ InventoryOptions</span>
              </div>
            </ProjectionEntity>
          </ProjectionNode>
          <ProjectionNode nodeKey="order-store">
            <ProjectionEntity headerAction={<Badge variant="outline">Singleton</Badge>} title="IOrderStore">
              <div className="px-3 py-2.5 font-mono text-xs font-semibold text-foreground">StorageOrderStore</div>
            </ProjectionEntity>
          </ProjectionNode>
        </div>
        <ServiceLeafRow />
      </div>
    </ProjectionGraph>
  );
}

const TS_ADDED = 279;
const HTML_ADDED = 345;
const JSON_ADDED = 37;

const STAT_ROWS = [
  { added: TS_ADDED, after: "2,950", before: "2,671", lang: "TypeScript", status: "modified" as const },
  { added: HTML_ADDED, after: "345", before: "", lang: "HTML", status: "added" as const },
  { added: JSON_ADDED, after: "196", before: "159", lang: "JSON", status: "modified" as const },
];

function CliAndStatsView(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <ProjectionEntity headerAction={<DiffBadge status="modified" />} status="modified" title="shop-admin status">
        <div className="divide-y divide-border font-mono text-xs">
          <div className="bg-[var(--removed-muted)] px-3 py-1.5 text-[color:var(--removed)]">
            4 − payments healthy 310 ms (charged during checkout)
          </div>
          <div className="bg-[var(--added-muted)] px-3 py-1.5 text-[color:var(--added)]">
            4 + payments healthy 3 queued, oldest 2 s
          </div>
          <div className="px-3 py-1.5 text-foreground">5 database healthy 6 ms</div>
        </div>
      </ProjectionEntity>
      <div className="flex flex-col gap-2">
        {STAT_ROWS.map((row) => (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-[var(--surface-raised)] px-3 py-2 text-xs shadow-[var(--shadow-card)]"
            key={row.lang}
          >
            <span className="font-semibold text-foreground">{row.lang}</span>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="line-through text-muted-foreground">{row.before}</span>
              <span className="text-foreground">{row.after}</span>
              <DeltaCounters added={row.added} />
              <DiffBadge status={row.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { ArchitectureView, CliAndStatsView, DataModelView, PackageApiView, ServiceRegistrationsView };
