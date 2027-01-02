# `tstack-ui-kit` API report

The public surface of `src/index.ts`, bundled into one declaration file: every type a caller sees, wherever it is defined. `pnpm check` fails when it and the code disagree; after a deliberate change to the surface, run `pnpm api:write` and commit the result.

```ts
import { ComponentProps, JSX, ReactNode } from "react";
type AccordionType = "single" | "multiple";
interface AccordionProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: readonly string[]) => void;
  readonly type?: AccordionType;
  readonly value?: readonly string[];
}
interface AccordionItemProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly value: string;
}
interface AccordionTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}
interface AccordionContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}
declare function Accordion({ children, className, defaultValue, onValueChange, type, value: controlledValue, ...props }: AccordionProps): JSX.Element;
declare function AccordionItem({ children, className, value, ...props }: AccordionItemProps): JSX.Element;
declare function AccordionTrigger({ children, className, onClick, type, ...props }: AccordionTriggerProps): JSX.Element;
declare function AccordionContent({ children, className, ...props }: AccordionContentProps): JSX.Element | null;
type AlertVariant = "default" | "destructive" | "success" | "warning" | "info";
interface AlertProps extends ComponentProps<"div"> {
  readonly variant?: AlertVariant;
}
declare function Alert({ className, variant, ...props }: AlertProps): JSX.Element;
declare function AlertTitle({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function AlertDescription({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function AlertAction({ className, ...props }: ComponentProps<"div">): JSX.Element;
type BadgeVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info" | "moved";
interface BadgeProps extends ComponentProps<"span"> {
  readonly variant?: BadgeVariant;
}
declare function Badge({ className, variant, ...props }: BadgeProps): JSX.Element;
type BreadcrumbProps = ComponentProps<"nav">;
type BreadcrumbListProps = ComponentProps<"ol">;
type BreadcrumbItemProps = ComponentProps<"li">;
type BreadcrumbLinkProps = ComponentProps<"a">;
type BreadcrumbButtonProps = ComponentProps<"button">;
type BreadcrumbPageProps = ComponentProps<"span">;
type BreadcrumbSeparatorProps = ComponentProps<"li">;
type BreadcrumbEllipsisProps = ComponentProps<"span">;
declare function Breadcrumb({ className, ...props }: BreadcrumbProps): JSX.Element;
declare function BreadcrumbList({ className, ...props }: BreadcrumbListProps): JSX.Element;
declare function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps): JSX.Element;
declare function BreadcrumbLink({ className, ...props }: BreadcrumbLinkProps): JSX.Element;
declare function BreadcrumbButton({ className, type, ...props }: BreadcrumbButtonProps): JSX.Element;
declare function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps): JSX.Element;
declare function BreadcrumbSeparator({ children, className, ...props }: BreadcrumbSeparatorProps): JSX.Element;
declare function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps): JSX.Element;
type SeparatorOrientation = "horizontal" | "vertical";
interface SeparatorProps extends ComponentProps<"div"> {
  readonly decorative?: boolean;
  readonly orientation?: SeparatorOrientation;
}
declare function Separator({ className, decorative, orientation, ...props }: SeparatorProps): JSX.Element;
type ButtonGroupOrientation = "horizontal" | "vertical";
interface ButtonGroupProps extends ComponentProps<"div"> {
  readonly orientation?: ButtonGroupOrientation;
}
declare function ButtonGroup({ className, orientation, ...props }: ButtonGroupProps): JSX.Element;
declare function ButtonGroupText({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function ButtonGroupSeparator({ className, orientation, ...props }: SeparatorProps): JSX.Element;
type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "default" | "sm" | "icon";
interface ButtonProps extends ComponentProps<"button"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}
declare function Button({ className, size, type, variant, ...props }: ButtonProps): JSX.Element;
interface CardProps extends ComponentProps<"div"> {
  readonly size?: "default" | "sm";
}
declare function Card({ className, size, ...props }: CardProps): JSX.Element;
declare function CardHeader({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardTitle({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardDescription({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardContent({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function CardFooter({ className, ...props }: ComponentProps<"div">): JSX.Element;
interface CheckboxProps extends Omit<ComponentProps<"button">, "onChange"> {
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
}
declare function Checkbox({ checked, className, disabled, onCheckedChange, onClick, type, ...props }: CheckboxProps): JSX.Element;
type DiffStatus = "added" | "removed" | "modified" | "moved";
interface DiffBadgeProps extends ComponentProps<"span"> {
  readonly label?: string;
  readonly status: DiffStatus;
}
interface DeltaCountersProps extends ComponentProps<"span"> {
  readonly added?: number;
  readonly modified?: number;
  readonly moved?: number;
  readonly removed?: number;
}
declare function DiffBadge({ className, label, status, ...props }: DiffBadgeProps): JSX.Element;
declare function DeltaCounters({ added, className, modified, moved, removed, ...props }: DeltaCountersProps): JSX.Element;
type DialogSize = "sm" | "default" | "lg" | "xl";
interface DialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly size?: DialogSize;
  readonly className?: string;
}
declare function Dialog({ children, className, description, footer, onOpenChange, open, size, title }: DialogProps): JSX.Element;
type EmptyStateSize = "default" | "sm";
interface EmptyStateProps extends ComponentProps<"div"> {
  readonly size?: EmptyStateSize;
}
declare function EmptyState({ className, size, ...props }: EmptyStateProps): JSX.Element;
declare function EmptyStateIcon({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function EmptyStateTitle({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function EmptyStateDescription({ className, ...props }: ComponentProps<"p">): JSX.Element;
declare function EmptyStateAction({ className, ...props }: ComponentProps<"div">): JSX.Element;
type EvidenceItemKind = "image" | "video" | "text";
declare const COLS_ONE = 1;
declare const COLS_TWO = 2;
declare const COLS_THREE = 3;
declare const COLS_FOUR = 4;
type EvidenceGalleryCols = typeof COLS_ONE | typeof COLS_TWO | typeof COLS_THREE | typeof COLS_FOUR;
interface EvidenceItem {
  readonly badge?: string;
  readonly caption?: string;
  readonly duration?: string;
  readonly kind: EvidenceItemKind;
  readonly label: string;
  readonly posterSrc?: string;
  readonly relPath?: string;
  readonly src?: string;
  readonly textPreview?: string;
}
interface EvidenceCardProps extends ComponentProps<"div"> {
  readonly item: EvidenceItem;
}
interface EvidenceGalleryProps extends ComponentProps<"div"> {
  readonly cols?: EvidenceGalleryCols;
  readonly items: readonly EvidenceItem[];
}
declare function EvidenceCard({ className, item, ...props }: EvidenceCardProps): JSX.Element;
declare function EvidenceGallery({ className, cols, items, ...props }: EvidenceGalleryProps): JSX.Element;
interface SearchInputProps extends Omit<ComponentProps<"input">, "type" | "value"> {
  readonly clearLabel?: string;
  readonly inputClassName?: string;
  readonly onValueChange?: (value: string) => void;
  readonly value: string;
}
declare function SearchInput({ className, clearLabel, disabled, inputClassName, onChange, onValueChange, placeholder, value, ...props }: SearchInputProps): JSX.Element;
interface DropdownProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
}
interface DropdownTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}
interface DropdownContentProps extends ComponentProps<"div"> {
  readonly align?: "start" | "end";
  readonly children: ReactNode;
}
interface DropdownItemProps extends Omit<ComponentProps<"button">, "onSelect"> {
  readonly children: ReactNode;
  readonly closeOnSelect?: boolean;
  readonly onSelect?: () => void;
  readonly selected?: boolean;
}
type DropdownSearchProps = SearchInputProps;
declare function Dropdown({ children, className, defaultOpen, onOpenChange, open: controlledOpen }: DropdownProps): JSX.Element;
declare function DropdownTrigger({ children, className, onClick, type, ...props }: DropdownTriggerProps): JSX.Element;
declare function DropdownContent({ align, children, className, style, ...props }: DropdownContentProps): JSX.Element | null;
declare function DropdownSearch({ className, ...props }: DropdownSearchProps): JSX.Element;
declare function DropdownLabel({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function DropdownSeparator({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function DropdownEmpty({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function DropdownItem({ children, className, closeOnSelect, disabled, onClick, onSelect, selected, type, ...props }: DropdownItemProps): JSX.Element;
type ExpandableCardTone = "default" | "success" | "warning" | "destructive" | "info" | "moved";
interface ExpandableCardProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultOpen?: boolean;
  readonly muted?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
  readonly tone?: ExpandableCardTone;
}
interface ExpandableCardHeaderProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}
interface ExpandableCardTriggerProps extends ComponentProps<"button"> {
  readonly chevronClassName?: string;
  readonly children: ReactNode;
  readonly hideChevron?: boolean;
}
interface ExpandableCardActionsProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}
interface ExpandableCardContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
}
declare function ExpandableCard({ children, className, defaultOpen, muted, onOpenChange, open: controlledOpen, tone, ...props }: ExpandableCardProps): JSX.Element;
declare function ExpandableCardHeader({ children, className, ...props }: ExpandableCardHeaderProps): JSX.Element;
declare function ExpandableCardTrigger({ chevronClassName, children, className, hideChevron, onClick, type, ...props }: ExpandableCardTriggerProps): JSX.Element;
declare function ExpandableCardActions({ children, className, ...props }: ExpandableCardActionsProps): JSX.Element;
declare function ExpandableCardContent({ children, className, ...props }: ExpandableCardContentProps): JSX.Element | null;
type InputProps = ComponentProps<"input">;
declare function Input({ className, type, ...props }: InputProps): JSX.Element;
type LabelProps = ComponentProps<"label">;
declare function Label({ className, ...props }: LabelProps): JSX.Element;
interface SelectItemOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}
interface SelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}
declare function Select({ "aria-label": ariaLabel, className, disabled, items, onValueChange, placeholder, value }: SelectProps): JSX.Element;
interface MultiSelectProps {
  readonly items: readonly SelectItemOption[];
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  readonly placeholder?: string;
  readonly emptyText?: string;
  readonly disabled?: boolean;
  readonly "aria-label"?: string;
  readonly className?: string;
}
declare function MultiSelect({ "aria-label": ariaLabel, className, disabled, emptyText, items, onValueChange, placeholder, value }: MultiSelectProps): JSX.Element;
interface PopoverProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
}
interface PopoverTriggerProps extends ComponentProps<"button"> {
  readonly children: ReactNode;
}
interface PopoverContentProps extends ComponentProps<"div"> {
  readonly align?: "start" | "center" | "end";
  readonly children: ReactNode;
}
declare function Popover({ children, className, defaultOpen, onOpenChange, open: controlledOpen }: PopoverProps): JSX.Element;
declare function PopoverTrigger({ children, className, onClick, type, ...props }: PopoverTriggerProps): JSX.Element;
declare function PopoverContent({ align, children, className, style, ...props }: PopoverContentProps): JSX.Element | null;
declare function PopoverHeader({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function PopoverTitle({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function PopoverDescription({ className, ...props }: ComponentProps<"p">): JSX.Element;
type ProjectionChangeKind = "added" | "removed" | "modified" | "neutral";
type ProjectionDiffLineKind = "added" | "removed" | "context";
interface ProjectionDiffCodeLine {
  readonly kind: ProjectionDiffLineKind;
  readonly text: string;
}
interface ProjectionDiffSpec {
  readonly commit?: string;
  readonly file: string;
  readonly lines: readonly ProjectionDiffCodeLine[];
  readonly title: string;
}
interface ProjectionChangeItem {
  readonly diff?: ProjectionDiffSpec;
  readonly itemKey?: string;
  readonly kind: ProjectionChangeKind;
  readonly onClick?: () => void;
  readonly tag?: string;
  readonly text: string;
}
interface ProjectionDiffPopoverProps {
  readonly align?: "start" | "center" | "end";
  readonly children?: ReactNode;
  readonly className?: string;
  readonly contentClassName?: string;
  readonly diff: ProjectionDiffSpec;
  readonly triggerClassName?: string;
}
interface ProjectionChangeListProps extends ComponentProps<"div"> {
  readonly defaultExpanded?: boolean;
  readonly hiddenCount?: number;
  readonly items: readonly ProjectionChangeItem[];
  readonly maxVisible?: number;
  readonly onExpandHidden?: () => void;
}
declare function ProjectionDiffPopover({ align, children, className, contentClassName, diff, triggerClassName }: ProjectionDiffPopoverProps): JSX.Element;
declare function ProjectionChangeList({ className, defaultExpanded, hiddenCount, items, maxVisible, onExpandHidden, ...props }: ProjectionChangeListProps): JSX.Element | null;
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
declare function ProjectionGraph({ children, className, edges, ...props }: ProjectionGraphProps): JSX.Element;
declare function ProjectionNode({ children, className, nodeKey, ...props }: ProjectionNodeProps): JSX.Element;
type ProjectionEntityStatus = "neutral" | DiffStatus;
interface ProjectionEntityProps extends ComponentProps<"div"> {
  readonly children?: ReactNode;
  readonly footer?: ReactNode;
  readonly headerAction?: ReactNode;
  readonly status?: ProjectionEntityStatus;
  readonly subtitle?: string;
  readonly title: string;
}
declare function ProjectionFrame({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function ProjectionToolbar({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function ProjectionCanvas({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function ProjectionLegend({ className, ...props }: ComponentProps<"div">): JSX.Element;
declare function ProjectionEntity({ children, className, footer, headerAction, status, subtitle, title, ...props }: ProjectionEntityProps): JSX.Element;
type ResizableOrientation = "horizontal" | "vertical";
type ResizablePanelSlot = "primary" | "secondary";
interface ResizableProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultSize?: number;
  readonly maxSize?: number;
  readonly minSize?: number;
  readonly onValueChange?: (size: number) => void;
  readonly orientation?: ResizableOrientation;
  readonly value?: number;
}
interface ResizablePanelProps extends ComponentProps<"div"> {
  readonly panel?: ResizablePanelSlot;
}
interface ResizableHandleProps extends ComponentProps<"div"> {
  readonly step?: number;
}
declare function Resizable({ children, className, defaultSize, maxSize, minSize, onValueChange, orientation, style, value: controlledValue, ...props }: ResizableProps): JSX.Element;
declare function ResizablePanel({ className, panel, ...props }: ResizablePanelProps): JSX.Element;
declare function ResizableHandle(rawProps: ResizableHandleProps): JSX.Element;
interface SegmentedControlProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly onValueChange: (value: string) => void;
  readonly value: string;
}
interface SegmentedControlItemProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}
declare function SegmentedControl({ children, className, onValueChange, value, ...props }: SegmentedControlProps): JSX.Element;
declare function SegmentedControlItem({ children, className, onClick, type, value, ...props }: SegmentedControlItemProps): JSX.Element;
interface SliderProps extends Omit<ComponentProps<"input">, "onChange" | "type" | "value"> {
  readonly max?: number;
  readonly min?: number;
  readonly onValueChange: (value: number) => void;
  readonly step?: number;
  readonly value: number;
}
declare function Slider({ className, max, min, onValueChange, step, value, ...props }: SliderProps): JSX.Element;
interface TableProps extends ComponentProps<"table"> {
  readonly containerClassName?: string;
}
declare function Table({ className, containerClassName, ...props }: TableProps): JSX.Element;
declare function TableHeader({ className, ...props }: ComponentProps<"thead">): JSX.Element;
declare function TableBody({ className, ...props }: ComponentProps<"tbody">): JSX.Element;
declare function TableFooter({ className, ...props }: ComponentProps<"tfoot">): JSX.Element;
declare function TableRow({ className, ...props }: ComponentProps<"tr">): JSX.Element;
declare function TableHead({ className, ...props }: ComponentProps<"th">): JSX.Element;
declare function TableCell({ className, ...props }: ComponentProps<"td">): JSX.Element;
declare function TableCaption({ className, ...props }: ComponentProps<"caption">): JSX.Element;
type TabsListVariant = "default" | "line";
interface TabsProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly value?: string;
}
interface TabsListProps extends ComponentProps<"div"> {
  readonly variant?: TabsListVariant;
}
interface TabsTriggerProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}
interface TabsContentProps extends ComponentProps<"div"> {
  readonly children: ReactNode;
  readonly value: string;
}
declare function Tabs({ children, className, defaultValue, onValueChange, value: controlledValue, ...props }: TabsProps): JSX.Element;
declare function TabsList({ className, variant, ...props }: TabsListProps): JSX.Element;
declare function TabsTrigger({ children, className, onClick, type, value, ...props }: TabsTriggerProps): JSX.Element;
declare function TabsContent({ children, className, value, ...props }: TabsContentProps): JSX.Element | null;
type TextareaProps = ComponentProps<"textarea">;
declare function Textarea({ className, ...props }: TextareaProps): JSX.Element;
interface ThemeToggleProps extends Omit<ComponentProps<"button">, "children"> {
  readonly label?: string;
}
declare function ThemeToggle({ "aria-label": ariaLabel, className, label, onClick, type, ...props }: ThemeToggleProps): JSX.Element;
type ToggleVariant = "default" | "outline";
type ToggleSize = "default" | "sm";
interface ToggleProps extends Omit<ComponentProps<"button">, "onChange"> {
  readonly onPressedChange: (pressed: boolean) => void;
  readonly pressed: boolean;
  readonly size?: ToggleSize;
  readonly variant?: ToggleVariant;
}
interface ToggleGroupProps extends Omit<ComponentProps<"div">, "onChange"> {
  readonly children: ReactNode;
  readonly onValueChange: (value: string) => void;
  readonly size?: ToggleSize;
  readonly value: string;
  readonly variant?: ToggleVariant;
}
interface ToggleGroupItemProps extends Omit<ComponentProps<"button">, "value"> {
  readonly children: ReactNode;
  readonly value: string;
}
declare function Toggle({ className, onClick, onPressedChange, pressed, size, type, variant, ...props }: ToggleProps): JSX.Element;
declare function ToggleGroup({ children, className, onValueChange, size, value, variant, ...props }: ToggleGroupProps): JSX.Element;
declare function ToggleGroupItem({ children, className, onClick, type, value, ...props }: ToggleGroupItemProps): JSX.Element;
type TooltipSide = "top" | "bottom";
interface TooltipProps extends ComponentProps<"span"> {
  readonly children: ReactNode;
}
interface TooltipContentProps extends ComponentProps<"span"> {
  readonly side?: TooltipSide;
}
declare function Tooltip({ children, className, ...props }: TooltipProps): JSX.Element;
declare function TooltipTrigger({ className, onBlur, onFocus, onMouseEnter, onMouseLeave, ...props }: ComponentProps<"span">): JSX.Element;
declare function TooltipContent({ className, side, style, ...props }: TooltipContentProps): JSX.Element | null;
type TopNavProps = ComponentProps<"header">;
type TopNavBarProps = ComponentProps<"div">;
type TopNavBrandProps = ComponentProps<"div">;
type TopNavLinksProps = ComponentProps<"nav">;
type TopNavActionsProps = ComponentProps<"div">;
type TopNavSubBarProps = ComponentProps<"div">;
interface TopNavItemProps extends ComponentProps<"a"> {
  readonly active?: boolean;
}
declare function TopNav({ className, ...props }: TopNavProps): JSX.Element;
declare function TopNavBar({ className, ...props }: TopNavBarProps): JSX.Element;
declare function TopNavBrand({ className, ...props }: TopNavBrandProps): JSX.Element;
declare function TopNavLinks({ className, ...props }: TopNavLinksProps): JSX.Element;
declare function TopNavItem({ active, className, ...props }: TopNavItemProps): JSX.Element;
declare function TopNavActions({ className, ...props }: TopNavActionsProps): JSX.Element;
declare function TopNavSubBar({ className, ...props }: TopNavSubBarProps): JSX.Element;
declare const TSTACK_THEME_STORAGE_KEY = "tstack-ui:theme";
declare const themes: readonly [{
  readonly id: "projections";
  readonly label: "Projections";
}];
type ThemeId = (typeof themes)[number]["id"];
type ThemeMode = "light" | "dark" | "system";
type ResolvedThemeMode = "light" | "dark";
interface StoredThemeState {
  readonly theme: ThemeId;
  readonly mode: ThemeMode;
}
declare function parseStoredTheme(raw: string | null): StoredThemeState;
declare function resolveDarkMode(mode: ThemeMode, prefersDark: boolean): boolean;
declare function applyStoredTheme(doc?: Document, storage?: Storage): StoredThemeState;
interface ThemeContextValue {
  readonly theme: ThemeId;
  readonly mode: ThemeMode;
  readonly resolvedMode: ResolvedThemeMode;
  readonly setTheme: (theme: ThemeId) => void;
  readonly setMode: (mode: ThemeMode) => void;
  readonly toggleMode: () => void;
}
interface ThemeProviderProps {
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeId;
  readonly defaultMode?: ThemeMode;
}
declare function ThemeProvider({ children, defaultMode, defaultTheme }: ThemeProviderProps): JSX.Element;
declare function useTheme(): ThemeContextValue;
type ClassDictionary = Readonly<Record<string, unknown>>;
type ClassValue = ClassArray | ClassDictionary | string | number | bigint | boolean | null | undefined;
type ClassArray = readonly ClassValue[];
declare function cn(...inputs: readonly ClassValue[]): string;
export { Accordion, AccordionContent, type AccordionContentProps, AccordionItem, type AccordionItemProps, type AccordionProps, AccordionTrigger, type AccordionTriggerProps, type AccordionType, Alert, AlertAction, AlertDescription, type AlertProps, AlertTitle, type AlertVariant, Badge, type BadgeProps, type BadgeVariant, Breadcrumb, BreadcrumbButton, type BreadcrumbButtonProps, BreadcrumbEllipsis, type BreadcrumbEllipsisProps, BreadcrumbItem, type BreadcrumbItemProps, BreadcrumbLink, type BreadcrumbLinkProps, BreadcrumbList, type BreadcrumbListProps, BreadcrumbPage, type BreadcrumbPageProps, type BreadcrumbProps, BreadcrumbSeparator, type BreadcrumbSeparatorProps, Button, ButtonGroup, type ButtonGroupOrientation, type ButtonGroupProps, ButtonGroupSeparator, ButtonGroupText, type ButtonProps, type ButtonSize, type ButtonVariant, Card, CardContent, CardDescription, CardFooter, CardHeader, type CardProps, CardTitle, Checkbox, type CheckboxProps, type ClassValue, DeltaCounters, type DeltaCountersProps, Dialog, type DialogProps, type DialogSize, DiffBadge, type DiffBadgeProps, type DiffStatus, Dropdown, DropdownContent, type DropdownContentProps, DropdownEmpty, DropdownItem, type DropdownItemProps, DropdownLabel, type DropdownProps, DropdownSearch, type DropdownSearchProps, DropdownSeparator, DropdownTrigger, type DropdownTriggerProps, EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateIcon, type EmptyStateProps, type EmptyStateSize, EmptyStateTitle, EvidenceCard, type EvidenceCardProps, EvidenceGallery, type EvidenceGalleryCols, type EvidenceGalleryProps, type EvidenceItem, type EvidenceItemKind, ExpandableCard, ExpandableCardActions, type ExpandableCardActionsProps, ExpandableCardContent, type ExpandableCardContentProps, ExpandableCardHeader, type ExpandableCardHeaderProps, type ExpandableCardProps, type ExpandableCardTone, ExpandableCardTrigger, type ExpandableCardTriggerProps, Input, type InputProps, Label, type LabelProps, MultiSelect, type MultiSelectProps, Popover, PopoverContent, type PopoverContentProps, PopoverDescription, PopoverHeader, type PopoverProps, PopoverTitle, PopoverTrigger, type PopoverTriggerProps, ProjectionCanvas, type ProjectionChangeItem, type ProjectionChangeKind, ProjectionChangeList, type ProjectionChangeListProps, type ProjectionDiffCodeLine, type ProjectionDiffLineKind, ProjectionDiffPopover, type ProjectionDiffPopoverProps, type ProjectionDiffSpec, type ProjectionEdgeSpec, type ProjectionEdgeStatus, ProjectionEntity, type ProjectionEntityProps, type ProjectionEntityStatus, ProjectionFrame, ProjectionGraph, type ProjectionGraphProps, ProjectionLegend, ProjectionNode, type ProjectionNodeProps, ProjectionToolbar, Resizable, ResizableHandle, type ResizableHandleProps, type ResizableOrientation, ResizablePanel, type ResizablePanelProps, type ResizablePanelSlot, type ResizableProps, type ResolvedThemeMode, SearchInput, type SearchInputProps, SegmentedControl, SegmentedControlItem, type SegmentedControlItemProps, type SegmentedControlProps, Select, type SelectItemOption, type SelectProps, Separator, type SeparatorOrientation, type SeparatorProps, Slider, type SliderProps, type StoredThemeState, TSTACK_THEME_STORAGE_KEY, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, type TableProps, TableRow, Tabs, TabsContent, type TabsContentProps, TabsList, type TabsListProps, type TabsListVariant, type TabsProps, TabsTrigger, type TabsTriggerProps, Textarea, type TextareaProps, type ThemeContextValue, type ThemeId, type ThemeMode, ThemeProvider, type ThemeProviderProps, ThemeToggle, type ThemeToggleProps, Toggle, ToggleGroup, ToggleGroupItem, type ToggleGroupItemProps, type ToggleGroupProps, type ToggleProps, type ToggleSize, type ToggleVariant, Tooltip, TooltipContent, type TooltipContentProps, type TooltipProps, type TooltipSide, TooltipTrigger, TopNav, TopNavActions, type TopNavActionsProps, TopNavBar, type TopNavBarProps, TopNavBrand, type TopNavBrandProps, TopNavItem, type TopNavItemProps, TopNavLinks, type TopNavLinksProps, type TopNavProps, TopNavSubBar, type TopNavSubBarProps, applyStoredTheme, cn, parseStoredTheme, resolveDarkMode, themes, useTheme };
```
