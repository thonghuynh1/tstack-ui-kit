import type {
  BadgeVariant,
  ButtonSize,
  ButtonVariant,
  DialogSize,
  EmptyStateSize,
  ProjectionEdgeSpec,
  SelectItemOption,
  TabsListVariant,
} from "../../index.ts";
import type {
  BaseNode,
  ExtendedLeafNode,
  MockupMeta,
  MockupRevision,
  MockupState,
  StateValue,
} from "./json-types-extended.ts";

const COLS_ONE = 1;
const COLS_TWO = 2;
const COLS_THREE = 3;
const COLS_FOUR = 4;
const CURRENT_SCHEMA_VERSION = "1.0";

type GridCols = typeof COLS_ONE | typeof COLS_TWO | typeof COLS_THREE | typeof COLS_FOUR;
type MockupSchemaVersion = typeof CURRENT_SCHEMA_VERSION;

type MockupAction =
  | { readonly key: string; readonly kind: "set"; readonly value: StateValue }
  | { readonly key: string; readonly kind: "toggle" }
  | { readonly kind: "reset" }
  | { readonly kind: "batch"; readonly steps: readonly MockupAction[] };

interface StackNode extends BaseNode {
  readonly children: readonly MockupNode[];
  readonly gap?: "sm" | "md" | "lg";
  readonly type: "stack";
}

interface RowNode extends BaseNode {
  readonly children: readonly MockupNode[];
  readonly gap?: "sm" | "md" | "lg";
  readonly justify?: "start" | "between" | "end";
  readonly type: "row";
}

interface GridNode extends BaseNode {
  readonly children: readonly MockupNode[];
  readonly cols?: GridCols;
  readonly type: "grid";
}

interface CardNode extends BaseNode {
  readonly badge?: { readonly label: string; readonly variant?: BadgeVariant };
  readonly children: readonly MockupNode[];
  readonly description?: string;
  readonly footer?: readonly MockupNode[];
  readonly size?: "default" | "sm";
  readonly title?: string;
  readonly type: "card";
}

interface StatNode extends BaseNode {
  readonly badge?: { readonly label: string; readonly variant?: BadgeVariant };
  readonly hint?: string;
  readonly label: string;
  readonly type: "stat";
  readonly value: string;
}

interface TextNode extends BaseNode {
  readonly content: string;
  readonly tone?: "default" | "muted" | "heading" | "mono";
  readonly type: "text";
}

interface BadgeNode extends BaseNode {
  readonly label: string;
  readonly type: "badge";
  readonly variant?: BadgeVariant;
}

interface ButtonNode extends BaseNode {
  readonly action?: MockupAction;
  readonly label: string;
  readonly size?: ButtonSize;
  readonly type: "button";
  readonly variant?: ButtonVariant;
}

interface InputNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly placeholder?: string;
  readonly type: "input";
}

interface SearchInputNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly placeholder?: string;
  readonly type: "search-input";
}

interface TextareaNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly placeholder?: string;
  readonly rows?: number;
  readonly type: "textarea";
}

interface SelectNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly options: readonly SelectItemOption[];
  readonly placeholder?: string;
  readonly type: "select";
}

interface MultiSelectNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly options: readonly SelectItemOption[];
  readonly placeholder?: string;
  readonly type: "multi-select";
}

interface TabItemSpec {
  readonly children: readonly MockupNode[];
  readonly label: string;
  readonly value: string;
}

interface AccordionNode extends BaseNode {
  readonly defaultOpen?: readonly string[];
  readonly items: readonly TabItemSpec[];
  readonly mode?: "single" | "multiple";
  readonly type: "accordion";
}

type GraphChangeKind = "added" | "removed" | "modified" | "neutral";
type GraphDiffLineKind = "added" | "removed" | "context";

interface GraphDiffCodeLine {
  readonly kind: GraphDiffLineKind;
  readonly text: string;
}

interface GraphNodeDiffPopover {
  readonly commit?: string;
  readonly file: string;
  readonly lines: readonly GraphDiffCodeLine[];
  readonly title: string;
}

interface GraphNodeChangeLine {
  readonly action?: MockupAction;
  readonly diff?: GraphNodeDiffPopover;
  readonly kind: GraphChangeKind;
  readonly tag?: string;
  readonly text: string;
}

interface GraphNodeItem {
  readonly changes?: readonly GraphNodeChangeLine[];
  readonly footer?: string;
  readonly key: string;
  readonly status?: "neutral" | "added" | "removed" | "modified" | "moved";
  readonly subtitle?: string;
  readonly title: string;
}

type EvidenceItemKind = "image" | "video" | "text";

interface EvidenceItemSpec {
  readonly badge?: string;
  readonly caption?: string;
  readonly duration?: string;
  readonly kind: EvidenceItemKind;
  readonly label: string;
  readonly posterSrc?: string;
  readonly relPath: string;
  readonly src?: string;
  readonly textPreview?: string;
}

interface EvidenceGalleryNode extends BaseNode {
  readonly cols?: GridCols;
  readonly items: readonly EvidenceItemSpec[];
  readonly type: "evidence-gallery";
}

interface ProjectionGraphNode extends BaseNode {
  readonly cols?: GridCols;
  readonly edges: readonly ProjectionEdgeSpec[];
  readonly nodes: readonly GraphNodeItem[];
  readonly type: "projection-graph";
}

interface TableNode extends BaseNode {
  readonly caption?: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly (string | MockupNode)[])[];
  readonly type: "table";
}

interface TabsNode extends BaseNode {
  readonly bind?: string;
  readonly defaultValue?: string;
  readonly items: readonly TabItemSpec[];
  readonly type: "tabs";
  readonly variant?: TabsListVariant;
}

interface EmptyStateNode extends BaseNode {
  readonly children?: readonly MockupNode[];
  readonly description?: string;
  readonly size?: EmptyStateSize;
  readonly title: string;
  readonly type: "empty-state";
}

interface PopoverNode extends BaseNode {
  readonly children?: readonly MockupNode[];
  readonly description?: string;
  readonly title: string;
  readonly triggerLabel: string;
  readonly type: "popover";
}

interface DialogNode extends BaseNode {
  readonly children?: readonly MockupNode[];
  readonly confirmAction?: MockupAction;
  readonly confirmLabel?: string;
  readonly description?: string;
  readonly openBind: string;
  readonly size?: DialogSize;
  readonly title: string;
  readonly type: "dialog";
}

interface DividerNode extends BaseNode {
  readonly type: "divider";
}

type MockupNode =
  | AccordionNode
  | BadgeNode
  | ButtonNode
  | CardNode
  | DialogNode
  | DividerNode
  | EmptyStateNode
  | EvidenceGalleryNode
  | ExtendedLeafNode
  | GridNode
  | InputNode
  | MultiSelectNode
  | PopoverNode
  | ProjectionGraphNode
  | RowNode
  | SearchInputNode
  | SelectNode
  | StackNode
  | StatNode
  | TableNode
  | TabsNode
  | TextNode
  | TextareaNode;

interface MockupSpec {
  readonly meta: MockupMeta;
  readonly revision: MockupRevision;
  readonly root: MockupNode;
  readonly schemaVersion: MockupSchemaVersion;
  readonly state: MockupState;
}

interface MockupRecord {
  readonly current: MockupSpec;
  readonly history: readonly MockupSpec[];
}

type ParsedMockupResult =
  | { readonly ok: true; readonly spec: MockupSpec }
  | { readonly error: string; readonly ok: false };

export { COLS_FOUR, COLS_ONE, COLS_THREE, COLS_TWO, CURRENT_SCHEMA_VERSION };
export type {
  AccordionNode,
  BadgeNode,
  ButtonNode,
  CardNode,
  DialogNode,
  EmptyStateNode,
  EvidenceGalleryNode,
  EvidenceItemKind,
  EvidenceItemSpec,
  GraphChangeKind,
  GraphDiffCodeLine,
  GraphDiffLineKind,
  GraphNodeChangeLine,
  GraphNodeDiffPopover,
  GraphNodeItem,
  GridCols,
  GridNode,
  InputNode,
  MockupAction,
  MockupNode,
  MockupRecord,
  MockupSpec,
  MultiSelectNode,
  ParsedMockupResult,
  PopoverNode,
  ProjectionGraphNode,
  RowNode,
  SearchInputNode,
  SelectNode,
  StackNode,
  StatNode,
  TabItemSpec,
  TableNode,
  TabsNode,
  TextNode,
  TextareaNode,
};
export type {
  AlertNode,
  CheckboxNode,
  DeltaCountersNode,
  DiffBadgeNode,
  DropdownNode,
  MockupAuthor,
  MockupCondition,
  MockupMeta,
  MockupRevision,
  MockupState,
  MockupStatus,
  SegmentedNode,
  SliderNode,
  StateValue,
  ToggleGroupNode,
  TooltipNode,
} from "./json-types-extended.ts";
