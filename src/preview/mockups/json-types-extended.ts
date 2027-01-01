import type { AlertVariant, DiffStatus, SelectItemOption } from "../../index.ts";

type StateValue = string | number | boolean | readonly string[];
type MockupState = Readonly<Record<string, StateValue>>;

interface MockupCondition {
  readonly equals: StateValue;
  readonly key: string;
}

interface BaseNode {
  readonly className?: string;
  readonly nodeKey?: string;
  readonly when?: MockupCondition;
}

interface AlertNode extends BaseNode {
  readonly description?: string;
  readonly title: string;
  readonly type: "alert";
  readonly variant?: AlertVariant;
}

interface DiffBadgeNode extends BaseNode {
  readonly label?: string;
  readonly status: DiffStatus;
  readonly type: "diff-badge";
}

interface DeltaCountersNode extends BaseNode {
  readonly added?: number;
  readonly modified?: number;
  readonly moved?: number;
  readonly removed?: number;
  readonly type: "delta-counters";
}

interface CheckboxNode extends BaseNode {
  readonly bind: string;
  readonly label: string;
  readonly type: "checkbox";
}

interface SliderNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly max?: number;
  readonly min?: number;
  readonly step?: number;
  readonly type: "slider";
}

interface DropdownNode extends BaseNode {
  readonly bind: string;
  readonly label?: string;
  readonly options: readonly SelectItemOption[];
  readonly placeholder?: string;
  readonly type: "dropdown";
}

interface ToggleGroupNode extends BaseNode {
  readonly bind: string;
  readonly options: readonly SelectItemOption[];
  readonly type: "toggle-group";
}

interface SegmentedNode extends BaseNode {
  readonly bind: string;
  readonly options: readonly SelectItemOption[];
  readonly type: "segmented-control";
}

interface TooltipNode extends BaseNode {
  readonly content: string;
  readonly label: string;
  readonly type: "tooltip";
}

type ExtendedLeafNode =
  | AlertNode
  | CheckboxNode
  | DeltaCountersNode
  | DiffBadgeNode
  | DropdownNode
  | SegmentedNode
  | SliderNode
  | ToggleGroupNode
  | TooltipNode;

type MockupAuthor = "human" | "agent";
type MockupStatus = "draft" | "ready";

interface MockupMeta {
  readonly app: string;
  readonly description: string;
  readonly slug: string;
  readonly status: MockupStatus;
  readonly tags: readonly string[];
  readonly title: string;
}

interface MockupRevision {
  readonly author: MockupAuthor;
  readonly note: string;
  readonly number: number;
  readonly updatedAt: string;
}

export type {
  AlertNode,
  BaseNode,
  CheckboxNode,
  DeltaCountersNode,
  DiffBadgeNode,
  DropdownNode,
  ExtendedLeafNode,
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
};
