import { createContext, createElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { twMerge } from "tailwind-merge";
import { Dialog as Dialog$1, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { createPortal } from "react-dom";
import { Combobox, ComboboxChip, ComboboxChipRemove, ComboboxChips, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger, ComboboxValue } from "@ui-sdk/react/combobox";
import { Select as Select$1, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
// src/components/icons.tsx
function IconFrame({ children, ...props }) {
	return /* @__PURE__ */ jsx("svg", {
		fill: "none",
		height: "24",
		stroke: "currentColor",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		strokeWidth: 2,
		viewBox: "0 0 24 24",
		width: "24",
		xmlns: "http://www.w3.org/2000/svg",
		...props,
		children
	});
}
function Check(props) {
	return /* @__PURE__ */ jsx(IconFrame, {
		...props,
		children: /* @__PURE__ */ jsx("path", { d: "M20 6 9 17l-5-5" })
	});
}
function ChevronDown(props) {
	return /* @__PURE__ */ jsx(IconFrame, {
		...props,
		children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" })
	});
}
function Moon(props) {
	return /* @__PURE__ */ jsx(IconFrame, {
		...props,
		children: /* @__PURE__ */ jsx("path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" })
	});
}
function Sun(props) {
	return /* @__PURE__ */ jsxs(IconFrame, {
		...props,
		children: [
			/* @__PURE__ */ jsx("circle", {
				cx: "12",
				cy: "12",
				r: "4"
			}),
			/* @__PURE__ */ jsx("path", { d: "M12 2v2" }),
			/* @__PURE__ */ jsx("path", { d: "M12 20v2" }),
			/* @__PURE__ */ jsx("path", { d: "m4.93 4.93 1.41 1.41" }),
			/* @__PURE__ */ jsx("path", { d: "m17.66 17.66 1.41 1.41" }),
			/* @__PURE__ */ jsx("path", { d: "M2 12h2" }),
			/* @__PURE__ */ jsx("path", { d: "M20 12h2" }),
			/* @__PURE__ */ jsx("path", { d: "m6.34 17.66-1.41 1.41" }),
			/* @__PURE__ */ jsx("path", { d: "m19.07 4.93-1.41 1.41" })
		]
	});
}
function CloseIcon(props) {
	return /* @__PURE__ */ jsxs(IconFrame, {
		...props,
		children: [/* @__PURE__ */ jsx("path", { d: "M18 6 6 18" }), /* @__PURE__ */ jsx("path", { d: "m6 6 12 12" })]
	});
}
function Search(props) {
	return /* @__PURE__ */ jsxs(IconFrame, {
		...props,
		children: [/* @__PURE__ */ jsx("circle", {
			cx: "11",
			cy: "11",
			r: "8"
		}), /* @__PURE__ */ jsx("path", { d: "m21 21-4.3-4.3" })]
	});
}
// src/lib/cn.ts
function isClassArray(input) {
	return Array.isArray(input);
}
function isClassDictionary(input) {
	return typeof input === "object" && input !== null && !Array.isArray(input);
}
function isPrimitiveClass(input) {
	return typeof input === "string" || typeof input === "number" || typeof input === "bigint";
}
function appendClassObject(input, tokens) {
	for (const [key, value] of Object.entries(input)) if (Boolean(value)) tokens.push(key);
}
function appendPrimitive(input, tokens) {
	const text = String(input);
	if (text !== "") tokens.push(text);
}
function appendClassValue(input, tokens) {
	if (isPrimitiveClass(input)) {
		appendPrimitive(input, tokens);
		return;
	}
	if (isClassArray(input)) {
		for (const item of input) appendClassValue(item, tokens);
		return;
	}
	if (isClassDictionary(input)) appendClassObject(input, tokens);
}
function cn(...inputs) {
	const tokens = [];
	for (const input of inputs) appendClassValue(input, tokens);
	return twMerge(tokens.join(" "));
}
// src/components/accordion.tsx
const AccordionContext = createContext(null);
const AccordionItemContext = createContext(null);
function useAccordionContext() {
	const ctx = useContext(AccordionContext);
	if (ctx === null) throw new Error("Accordion subcomponents must be rendered inside <Accordion>");
	return ctx;
}
function useAccordionItemContext() {
	const ctx = useContext(AccordionItemContext);
	if (ctx === null) throw new Error("AccordionTrigger and AccordionContent must be rendered inside <AccordionItem>");
	return ctx;
}
function computeNextOpenList(current, target, type) {
	if (current.includes(target)) return current.filter((item) => item !== target);
	if (type === "single") return [target];
	return [...current, target];
}
function openStateAttr$2(open) {
	if (open) return "open";
	return "closed";
}
function chevronRotateClass(open) {
	if (open) return "rotate-180";
	return "";
}
function Accordion({ children, className, defaultValue = [], onValueChange, type = "multiple", value: controlledValue, ...props }) {
	const [uncontrolled, setUncontrolled] = useState(defaultValue);
	const openValues = controlledValue ?? uncontrolled;
	function toggle(target) {
		const next = computeNextOpenList(openValues, target, type);
		if (!controlledValue) setUncontrolled(next);
		if (onValueChange) onValueChange(next);
	}
	return /* @__PURE__ */ jsx(AccordionContext, {
		value: {
			isOpen(target) {
				return openValues.includes(target);
			},
			toggle
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("flex flex-col gap-2", className),
			"data-slot": "accordion",
			...props,
			children
		})
	});
}
function AccordionItem({ children, className, value, ...props }) {
	const { isOpen } = useAccordionContext();
	const open = isOpen(value);
	return /* @__PURE__ */ jsx(AccordionItemContext, {
		value: {
			open,
			value
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("overflow-hidden rounded-lg border border-border bg-card shadow-[var(--shadow-card)]", className),
			"data-slot": "accordion-item",
			"data-state": openStateAttr$2(open),
			...props,
			children
		})
	});
}
function AccordionTrigger({ children, className, onClick, type = "button", ...props }) {
	const { toggle } = useAccordionContext();
	const { open, value } = useAccordionItemContext();
	return /* @__PURE__ */ jsxs("button", {
		"aria-expanded": open,
		className: cn("flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring", className),
		"data-slot": "accordion-trigger",
		"data-state": openStateAttr$2(open),
		onClick: (event) => {
			toggle(value);
			if (onClick) onClick(event);
		},
		type,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "flex min-w-0 flex-1 items-center gap-2",
			children
		}), /* @__PURE__ */ jsx(ChevronDown, {
			"aria-hidden": "true",
			className: cn("size-4 shrink-0 text-muted-foreground transition-transform duration-150", chevronRotateClass(open))
		})]
	});
}
function AccordionContent({ children, className, ...props }) {
	const { open } = useAccordionItemContext();
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("border-t border-border/70 px-3 py-2.5 text-sm text-foreground", className),
		"data-slot": "accordion-content",
		"data-state": "open",
		...props,
		children
	});
}
// src/components/alert.tsx
const ALERT_BASE = "relative grid w-full gap-1 rounded-lg border px-4 py-3 text-left text-sm shadow-[var(--shadow-card)]";
const ALERT_VARIANTS = {
	default: "border-border bg-card text-card-foreground",
	destructive: "border-[color:var(--removed-border)] bg-[var(--removed-muted)] text-[color:var(--removed)]",
	info: "border-[color:var(--blue-border)] bg-[var(--blue-bg)] text-[color:var(--blue)]",
	success: "border-[color:var(--added-border)] bg-[var(--added-muted)] text-[color:var(--added)]",
	warning: "border-[color:var(--modified-border)] bg-[var(--modified-muted)] text-[color:var(--modified)]"
};
function Alert({ className, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn(ALERT_BASE, ALERT_VARIANTS[variant], className),
		"data-slot": "alert",
		"data-variant": variant,
		role: "alert",
		...props
	});
}
function AlertTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("font-medium tracking-tight", className),
		"data-slot": "alert-title",
		...props
	});
}
function AlertDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-sm opacity-90 [&_p:not(:last-child)]:mb-2", className),
		"data-slot": "alert-description",
		...props
	});
}
function AlertAction({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("absolute top-2.5 right-3", className),
		"data-slot": "alert-action",
		...props
	});
}
// src/components/badge.tsx
const BADGE_BASE = "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";
const BADGE_VARIANTS = {
	default: "border-transparent bg-primary text-primary-foreground",
	destructive: "border-[color:var(--red-border)] bg-[color:var(--red-bg)] text-[color:var(--red)]",
	info: "border-[color:var(--blue-border)] bg-[color:var(--blue-bg)] text-[color:var(--blue)]",
	moved: "border-[color:var(--moved-border)] bg-[color:var(--moved-bg)] text-[color:var(--moved)]",
	outline: "border-border text-foreground",
	secondary: "border-transparent bg-secondary text-secondary-foreground",
	success: "border-[color:var(--green-border)] bg-[color:var(--green-bg)] text-[color:var(--green)]",
	warning: "border-[color:var(--amber-border)] bg-[color:var(--amber-bg)] text-[color:var(--amber)]"
};
function Badge({ className, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("span", {
		className: cn(BADGE_BASE, BADGE_VARIANTS[variant], className),
		"data-slot": "badge",
		"data-variant": variant,
		...props
	});
}
// src/components/breadcrumb.tsx
const CRUMB_INTERACTIVE_BASE = "inline-flex cursor-pointer items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
function Breadcrumb({ className, ...props }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "breadcrumb",
		className: cn("min-w-0", className),
		"data-slot": "breadcrumb",
		...props
	});
}
function BreadcrumbList({ className, ...props }) {
	return /* @__PURE__ */ jsx("ol", {
		className: cn("flex flex-wrap items-center gap-1 text-xs text-muted-foreground", className),
		"data-slot": "breadcrumb-list",
		...props
	});
}
function BreadcrumbItem({ className, ...props }) {
	return /* @__PURE__ */ jsx("li", {
		className: cn("inline-flex items-center gap-1", className),
		"data-slot": "breadcrumb-item",
		...props
	});
}
function BreadcrumbLink({ className, ...props }) {
	return /* @__PURE__ */ jsx("a", {
		className: cn(CRUMB_INTERACTIVE_BASE, className),
		"data-slot": "breadcrumb-link",
		...props
	});
}
function BreadcrumbButton({ className, type = "button", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		className: cn(CRUMB_INTERACTIVE_BASE, className),
		"data-slot": "breadcrumb-button",
		type,
		...props
	});
}
function BreadcrumbPage({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-current": "page",
		"aria-disabled": "true",
		className: cn("inline-flex items-center px-1.5 py-0.5 text-xs font-semibold text-foreground", className),
		"data-slot": "breadcrumb-page",
		role: "link",
		...props
	});
}
function BreadcrumbSeparator({ children, className, ...props }) {
	return /* @__PURE__ */ jsx("li", {
		"aria-hidden": "true",
		className: cn("inline-flex select-none items-center text-xs text-[color:var(--ink-3)]", className),
		"data-slot": "breadcrumb-separator",
		role: "presentation",
		...props,
		children: children ?? "/"
	});
}
function BreadcrumbEllipsis({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("inline-flex size-6 select-none items-center justify-center rounded-sm text-xs text-muted-foreground", className),
		"data-slot": "breadcrumb-ellipsis",
		role: "presentation",
		...props,
		children: "…"
	});
}
// src/components/separator.tsx
const ORIENTATION_CLASSES = {
	horizontal: "h-px w-full",
	vertical: "w-px self-stretch"
};
function separatorRoleProps(options) {
	if (options.decorative) return { role: "none" };
	return {
		"aria-orientation": options.orientation,
		role: "separator"
	};
}
function Separator({ className, decorative = true, orientation = "horizontal", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("shrink-0 bg-border", ORIENTATION_CLASSES[orientation], className),
		"data-orientation": orientation,
		"data-slot": "separator",
		...separatorRoleProps({
			decorative,
			orientation
		}),
		...props
	});
}
// src/components/button-group.tsx
const GROUP_BASE = "inline-flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10";
const GROUP_ORIENTATIONS = {
	horizontal: "flex-row [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
	vertical: "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none"
};
function ButtonGroup({ className, orientation = "horizontal", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn(GROUP_BASE, GROUP_ORIENTATIONS[orientation], className),
		"data-orientation": orientation,
		"data-slot": "button-group",
		role: "group",
		...props
	});
}
function ButtonGroupText({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center gap-2 rounded-md border border-input bg-muted px-2.5 text-sm font-medium text-muted-foreground shadow-xs", className),
		"data-slot": "button-group-text",
		...props
	});
}
function ButtonGroupSeparator({ className, orientation = "vertical", ...props }) {
	return /* @__PURE__ */ jsx(Separator, {
		className: cn("bg-input", className),
		"data-slot": "button-group-separator",
		orientation,
		...props
	});
}
// src/components/button.tsx
const BUTTON_BASE = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
const BUTTON_VARIANTS = {
	default: "bg-primary text-primary-foreground hover:bg-primary/90",
	destructive: "bg-destructive text-white hover:bg-destructive/90",
	ghost: "hover:bg-accent hover:text-accent-foreground",
	outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
	secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80"
};
const BUTTON_SIZES = {
	default: "h-9 px-3.5 py-2 text-sm",
	icon: "size-8 text-sm",
	sm: "h-7 rounded-md px-2.5 text-xs"
};
function Button({ className, size = "default", type = "button", variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		className: cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className),
		"data-size": size,
		"data-slot": "button",
		"data-variant": variant,
		type,
		...props
	});
}
// src/components/card.tsx
function Card({ className, size = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-border [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl", className),
		"data-size": size,
		"data-slot": "card",
		...props
	});
}
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)", className),
		"data-slot": "card-header",
		...props
	});
}
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-base leading-snug font-medium group-data-[size=sm]/card:text-sm", className),
		"data-slot": "card-title",
		...props
	});
}
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-sm text-muted-foreground", className),
		"data-slot": "card-description",
		...props
	});
}
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("px-(--card-spacing)", className),
		"data-slot": "card-content",
		...props
	});
}
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)", className),
		"data-slot": "card-footer",
		...props
	});
}
// src/components/checkbox.tsx
const CHECKBOX_BASE = "peer relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
function checkedStateClass(checked) {
	if (checked) return "border-primary bg-primary text-primary-foreground";
	return "hover:border-foreground/50";
}
function checkedDataState(checked) {
	if (checked) return "checked";
	return "unchecked";
}
function CheckboxIndicator({ checked }) {
	if (!checked) return null;
	return /* @__PURE__ */ jsx(Check, {
		"aria-hidden": "true",
		className: "size-3",
		"data-slot": "checkbox-indicator"
	});
}
function Checkbox({ checked, className, disabled = false, onCheckedChange, onClick, type = "button", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		"aria-checked": checked,
		className: cn(CHECKBOX_BASE, checkedStateClass(checked), className),
		"data-slot": "checkbox",
		"data-state": checkedDataState(checked),
		disabled,
		onClick: (event) => {
			onCheckedChange(!checked);
			if (onClick) onClick(event);
		},
		role: "checkbox",
		type,
		...props,
		children: /* @__PURE__ */ jsx(CheckboxIndicator, { checked })
	});
}
// src/components/diff-badge.tsx
const ZERO$6 = 0;
const DIFF_META = {
	added: {
		defaultLabel: "Added",
		glyph: "+",
		style: "text-[color:var(--added)]"
	},
	modified: {
		defaultLabel: "Modified",
		glyph: "~",
		style: "text-[color:var(--modified)]"
	},
	moved: {
		defaultLabel: "Moved",
		glyph: "→",
		style: "text-[color:var(--moved)]"
	},
	removed: {
		defaultLabel: "Removed",
		glyph: "−",
		style: "text-[color:var(--removed)]"
	}
};
function DiffBadge({ className, label, status, ...props }) {
	const meta = DIFF_META[status];
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-1 text-xs font-medium", meta.style, className),
		"data-slot": "diff-badge",
		"data-status": status,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: "inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] leading-none font-bold",
			children: meta.glyph
		}), /* @__PURE__ */ jsx("span", { children: label ?? meta.defaultLabel })]
	});
}
function DeltaPart({ colorClass, count, prefix }) {
	if (typeof count !== "number" || count <= ZERO$6) return null;
	return /* @__PURE__ */ jsxs("span", {
		className: cn("font-mono font-medium tabular-nums", colorClass),
		children: [prefix, String(count)]
	});
}
function DeltaCounters({ added, className, modified, moved, removed, ...props }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-1.5 text-xs", className),
		"data-slot": "delta-counters",
		...props,
		children: [
			/* @__PURE__ */ jsx(DeltaPart, {
				colorClass: "text-[color:var(--added)]",
				count: added,
				prefix: "+"
			}),
			/* @__PURE__ */ jsx(DeltaPart, {
				colorClass: "text-[color:var(--removed)]",
				count: removed,
				prefix: "−"
			}),
			/* @__PURE__ */ jsx(DeltaPart, {
				colorClass: "text-[color:var(--modified)]",
				count: modified,
				prefix: "~"
			}),
			/* @__PURE__ */ jsx(DeltaPart, {
				colorClass: "text-[color:var(--moved)]",
				count: moved,
				prefix: "→"
			})
		]
	});
}
// src/lib/props.ts
function definedProps(props, absent) {
	const result = {};
	for (const [key, value] of Object.entries(props)) if (value !== absent) Reflect.set(result, key, value);
	return result;
}
// src/components/dialog.tsx
const DIALOG_BACKDROP_BASE = "fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";
const DIALOG_CONTENT_BASE = "fixed top-1/2 left-1/2 z-50 flex max-h-[86vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";
const DIALOG_SIZE_CLASSES = {
	default: "max-w-lg",
	lg: "max-w-2xl",
	sm: "max-w-sm",
	xl: "max-w-4xl"
};
function DialogFooter({ footer = null }) {
	if (footer === null || footer === false) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "mt-5 flex shrink-0 items-center justify-end gap-2 border-t border-border pt-4",
		"data-slot": "dialog-footer",
		children: footer
	});
}
function DialogBodyDescription({ description = null }) {
	if (description === null || description === false || description === "") return null;
	return /* @__PURE__ */ jsx(DialogDescription, {
		className: "text-sm text-muted-foreground",
		children: description
	});
}
function Dialog({ children, className, description, footer, onOpenChange, open, size = "default", title }) {
	return /* @__PURE__ */ jsxs(Dialog$1, {
		onOpenChange,
		open,
		children: [/* @__PURE__ */ jsx(DialogBackdrop, { className: DIALOG_BACKDROP_BASE }), /* @__PURE__ */ jsxs(DialogContent, {
			className: cn(DIALOG_CONTENT_BASE, DIALOG_SIZE_CLASSES[size], className),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex shrink-0 items-start justify-between gap-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-0 flex-col gap-1",
						children: [/* @__PURE__ */ jsx(DialogTitle, {
							className: "text-base font-semibold text-foreground",
							children: title
						}), /* @__PURE__ */ jsx(DialogBodyDescription, { ...definedProps({ description }) })]
					}), /* @__PURE__ */ jsx(DialogClose, {
						"aria-label": "Close",
						className: "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
						children: /* @__PURE__ */ jsx(CloseIcon, {
							"aria-hidden": "true",
							className: "size-4"
						})
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-4 min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]",
					children
				}),
				/* @__PURE__ */ jsx(DialogFooter, { ...definedProps({ footer }) })
			]
		})]
	});
}
// src/components/empty-state.tsx
const EMPTY_SIZE_CLASSES = {
	default: "gap-3 px-6 py-10",
	sm: "gap-2 px-4 py-6"
};
function EmptyState({ className, size = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[var(--surface-subtle)]/65 text-center", EMPTY_SIZE_CLASSES[size], className),
		"data-size": size,
		"data-slot": "empty-state",
		...props
	});
}
function EmptyStateIcon({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-[var(--shadow-card)]", className),
		"data-slot": "empty-state-icon",
		...props
	});
}
function EmptyStateTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-sm font-semibold text-foreground", className),
		"data-slot": "empty-state-title",
		...props
	});
}
function EmptyStateDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		className: cn("max-w-md text-xs leading-relaxed text-muted-foreground", className),
		"data-slot": "empty-state-description",
		...props
	});
}
function EmptyStateAction({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("mt-1 flex items-center gap-2", className),
		"data-slot": "empty-state-action",
		...props
	});
}
// src/lib/floating.tsx
const ZERO$5 = 0;
const HALF$2 = 2;
const VIEWPORT_PAD = 8;
const DEFAULT_OFFSET = 6;
const DEFAULT_FALLBACK_WIDTH = 280;
const DEFAULT_FALLBACK_HEIGHT = 240;
function readHorizontalPosition(options) {
	const { align, contentWidth, triggerRect } = options;
	if (align === "end") return triggerRect.right - contentWidth;
	if (align === "center") return triggerRect.left + triggerRect.width / HALF$2 - contentWidth / HALF$2;
	return triggerRect.left;
}
function clampHorizontal(left, contentWidth, viewportWidth) {
	const maxLeft = Math.max(VIEWPORT_PAD, viewportWidth - contentWidth - VIEWPORT_PAD);
	return Math.min(Math.max(VIEWPORT_PAD, left), maxLeft);
}
function readTopVertical(input) {
	if (input.above < VIEWPORT_PAD && input.below + input.contentHeight <= input.viewportHeight - VIEWPORT_PAD) return input.below;
	return Math.max(VIEWPORT_PAD, input.above);
}
function readBottomVertical(input) {
	if (input.below + input.contentHeight > input.viewportHeight - VIEWPORT_PAD && input.above >= VIEWPORT_PAD) return input.above;
	return Math.max(VIEWPORT_PAD, input.below);
}
function readVerticalPosition(options) {
	const { contentHeight, offset, side, triggerRect, viewportHeight } = options;
	const calc = {
		above: triggerRect.top - contentHeight - offset,
		below: triggerRect.bottom + offset,
		contentHeight,
		viewportHeight
	};
	if (side === "top") return readTopVertical(calc);
	return readBottomVertical(calc);
}
function computeFloatingBox(options) {
	const { align, contentHeight, contentWidth, offset, side, triggerRect } = options;
	const viewportWidth = globalThis.innerWidth || DEFAULT_FALLBACK_WIDTH;
	const viewportHeight = globalThis.innerHeight || DEFAULT_FALLBACK_HEIGHT;
	const effectiveWidth = Math.max(contentWidth, triggerRect.width);
	return {
		left: clampHorizontal(readHorizontalPosition({
			align,
			contentWidth: effectiveWidth,
			triggerRect
		}), effectiveWidth, viewportWidth),
		minWidth: triggerRect.width,
		top: readVerticalPosition({
			contentHeight,
			offset,
			side,
			triggerRect,
			viewportHeight
		})
	};
}
function readElementDataTheme(themed) {
	if (themed instanceof HTMLElement) return themed.dataset["theme"] ?? null;
	return null;
}
function extractThemeFromElement(themed) {
	const dataTheme = readElementDataTheme(themed);
	if (dataTheme === "dark" || themed.classList.contains("dark")) return {
		className: "dark",
		dataTheme: dataTheme ?? "dark"
	};
	return {
		className: "",
		dataTheme
	};
}
function readThemeScope(element) {
	if (element === null) return {
		className: "",
		dataTheme: null
	};
	const themed = element.closest("[data-theme], .dark");
	if (themed === null) return {
		className: "",
		dataTheme: null
	};
	return extractThemeFromElement(themed);
}
function readMeasuredSize(contentEl, fallbackWidth, fallbackHeight) {
	if (contentEl === null) return [fallbackWidth, fallbackHeight];
	const { height: measuredHeight, width: measuredWidth } = contentEl.getBoundingClientRect();
	let width = fallbackWidth;
	if (measuredWidth > ZERO$5) width = measuredWidth;
	let height = fallbackHeight;
	if (measuredHeight > ZERO$5) height = measuredHeight;
	return [width, height];
}
function measureFloatingStyle(options) {
	const { align, contentEl, matchTriggerWidth, offset, side, triggerEl } = options;
	if (triggerEl === null) return {
		left: ZERO$5,
		position: "fixed",
		top: ZERO$5
	};
	const triggerRect = triggerEl.getBoundingClientRect();
	const [contentWidth, contentHeight] = readMeasuredSize(contentEl, triggerRect.width, DEFAULT_FALLBACK_HEIGHT);
	const box = computeFloatingBox({
		align,
		contentHeight,
		contentWidth,
		offset,
		side,
		triggerRect
	});
	const style = {
		left: box.left,
		position: "fixed",
		top: box.top
	};
	if (matchTriggerWidth && box.minWidth > ZERO$5) style.minWidth = box.minWidth;
	return style;
}
function useFloatingPosition(options) {
	const { align, contentRef, matchTriggerWidth, offset = DEFAULT_OFFSET, open, side, triggerRef } = options;
	const [style, setStyle] = useState({
		left: ZERO$5,
		position: "fixed",
		top: ZERO$5
	});
	const [themeScope, setThemeScope] = useState({
		className: "",
		dataTheme: null
	});
	useLayoutEffect(() => {
		function update() {
			setThemeScope(readThemeScope(triggerRef.current));
			setStyle(measureFloatingStyle({
				align,
				contentEl: contentRef.current,
				matchTriggerWidth,
				offset,
				side,
				triggerEl: triggerRef.current
			}));
		}
		if (open) {
			update();
			globalThis.addEventListener("resize", update);
			globalThis.addEventListener("scroll", update, true);
		}
		return () => {
			globalThis.removeEventListener("resize", update);
			globalThis.removeEventListener("scroll", update, true);
		};
	}, [
		align,
		contentRef,
		matchTriggerWidth,
		offset,
		open,
		side,
		triggerRef
	]);
	return {
		style,
		themeScope
	};
}
function containsTarget(element, target) {
	return element !== null && target instanceof Node && element.contains(target);
}
function useFloatingDismiss(options) {
	const { contentRef, onClose, open, triggerRef } = options;
	useEffect(() => {
		function handlePointerDown(event) {
			const insideTrigger = containsTarget(triggerRef.current, event.target);
			const insideContent = containsTarget(contentRef.current, event.target);
			if (!insideTrigger && !insideContent) onClose();
		}
		function handleKeyDown(event) {
			if (event.key === "Escape") onClose();
		}
		if (open) {
			document.addEventListener("pointerdown", handlePointerDown);
			document.addEventListener("keydown", handleKeyDown);
		}
		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [
		contentRef,
		onClose,
		open,
		triggerRef
	]);
}
function themeAttr(dataTheme) {
	if (dataTheme === null) return {};
	return { "data-theme": dataTheme };
}
function FloatingPortal({ children, themeScope }) {
	return createPortal(/* @__PURE__ */ jsx("div", {
		className: themeScope.className,
		...themeAttr(themeScope.dataTheme),
		children
	}), document.body);
}
// src/components/popover.tsx
const PopoverContext = createContext(null);
function usePopoverContext() {
	const ctx = useContext(PopoverContext);
	if (ctx === null) throw new Error("Popover subcomponents must be rendered inside <Popover>");
	return ctx;
}
function toNullableBool$1(value) {
	if (typeof value === "boolean") return value;
	return null;
}
function resolveOpen(controlled, uncontrolled) {
	if (controlled !== null) return controlled;
	return uncontrolled;
}
function openDataState(open) {
	if (open) return "open";
	return "closed";
}
function usePopoverState(options) {
	const [uncontrolled, setUncontrolled] = useState(options.defaultOpen);
	const controlled = toNullableBool$1(options.controlledOpen);
	const open = resolveOpen(controlled, uncontrolled);
	function setOpen(next) {
		if (controlled === null) setUncontrolled(next);
		if (options.onOpenChange) options.onOpenChange(next);
	}
	return {
		close() {
			setOpen(false);
		},
		open,
		toggle() {
			setOpen(!open);
		}
	};
}
function Popover({ children, className, defaultOpen = false, onOpenChange, open: controlledOpen }) {
	const triggerRef = useRef(null);
	const contentRef = useRef(null);
	const state = usePopoverState({
		controlledOpen,
		defaultOpen,
		onOpenChange
	});
	useFloatingDismiss({
		contentRef,
		onClose: state.close,
		open: state.open,
		triggerRef
	});
	return /* @__PURE__ */ jsx(PopoverContext, {
		value: {
			...state,
			contentRef,
			triggerRef
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("relative inline-block", className),
			"data-slot": "popover",
			children
		})
	});
}
function PopoverTrigger({ children, className, onClick, type = "button", ...props }) {
	const { open, toggle, triggerRef } = usePopoverContext();
	return /* @__PURE__ */ jsx("button", {
		"aria-expanded": open,
		className: cn("inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring", className),
		"data-slot": "popover-trigger",
		"data-state": openDataState(open),
		onClick: (event) => {
			toggle();
			if (onClick) onClick(event);
		},
		ref: triggerRef,
		type,
		...props,
		children
	});
}
function PopoverContent({ align = "start", children, className, style, ...props }) {
	const { contentRef, open, triggerRef } = usePopoverContext();
	const { style: floatingStyle, themeScope } = useFloatingPosition({
		align,
		contentRef,
		matchTriggerWidth: false,
		open,
		side: "bottom",
		triggerRef
	});
	if (!open) return null;
	return /* @__PURE__ */ jsx(FloatingPortal, {
		themeScope,
		children: /* @__PURE__ */ jsx("div", {
			className: cn("z-50 flex w-72 flex-col gap-3 rounded-lg border border-border bg-popover p-4 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none", className),
			"data-slot": "popover-content",
			ref: contentRef,
			role: "dialog",
			style: {
				...floatingStyle,
				...style
			},
			...props,
			children
		})
	});
}
function PopoverHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-col gap-1", className),
		"data-slot": "popover-header",
		...props
	});
}
function PopoverTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-sm font-semibold text-foreground", className),
		"data-slot": "popover-title",
		...props
	});
}
function PopoverDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		className: cn("text-xs text-muted-foreground", className),
		"data-slot": "popover-description",
		...props
	});
}
// src/components/evidence-gallery.tsx
const COLS_ONE = 1;
const COLS_TWO = 2;
const COLS_THREE = 3;
const COLS_FOUR = 4;
const ZERO$4 = 0;
const GALLERY_COLS_CLASSES = {
	[COLS_FOUR]: "grid-cols-1 @[520px]:grid-cols-2 @[820px]:grid-cols-4",
	[COLS_ONE]: "grid-cols-1",
	[COLS_THREE]: "grid-cols-1 @[480px]:grid-cols-2 @[720px]:grid-cols-3",
	[COLS_TWO]: "grid-cols-1 @[520px]:grid-cols-2"
};
const KIND_LABELS = {
	image: "screenshot",
	text: "log capture",
	video: "recording"
};
function hasNonEmptyText(value) {
	return typeof value === "string" && value.trim().length > ZERO$4;
}
function renderOptionalBadge(badge) {
	if (!hasNonEmptyText(badge)) return null;
	return /* @__PURE__ */ jsx(Badge, {
		variant: "success",
		children: badge
	});
}
function renderDurationTag(duration) {
	if (!hasNonEmptyText(duration)) return null;
	return /* @__PURE__ */ jsx("span", {
		className: "rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white",
		children: duration
	});
}
function renderMissingPreview(duration) {
	return /* @__PURE__ */ jsxs("div", {
		className: "relative flex h-44 w-full items-center justify-center bg-slate-950 p-3 text-center",
		"data-slot": "evidence-missing-preview",
		children: [/* @__PURE__ */ jsx("span", {
			className: "font-mono text-[11px] text-slate-400",
			children: "No preview available"
		}), /* @__PURE__ */ jsx("div", {
			className: "pointer-events-none absolute right-2 bottom-2 flex items-center gap-1.5",
			children: renderDurationTag(duration)
		})]
	});
}
function renderImageBody(item) {
	if (!hasNonEmptyText(item.src)) return renderMissingPreview();
	return /* @__PURE__ */ jsxs("div", {
		className: "relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-950 p-1.5",
		children: [/* @__PURE__ */ jsx("img", {
			alt: item.label,
			className: "max-h-full max-w-full rounded-sm object-contain",
			loading: "lazy",
			src: item.src
		}), /* @__PURE__ */ jsx("span", {
			className: "pointer-events-none absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white/90",
			children: "zoom"
		})]
	});
}
function renderVideoPosterOverlay(item) {
	if (!hasNonEmptyText(item.posterSrc)) return renderMissingPreview(item.duration);
	return /* @__PURE__ */ jsxs("div", {
		className: "relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-950 p-1.5",
		children: [
			/* @__PURE__ */ jsx("img", {
				alt: item.label,
				className: "max-h-full max-w-full rounded-sm object-contain opacity-90",
				loading: "lazy",
				src: item.posterSrc
			}),
			/* @__PURE__ */ jsx("div", {
				className: "pointer-events-none absolute inset-0 flex items-center justify-center",
				children: /* @__PURE__ */ jsx("span", {
					className: "flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/70 pl-0.5 text-sm text-white shadow-md",
					children: "▶"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "pointer-events-none absolute right-2 bottom-2 flex items-center gap-1.5",
				children: renderDurationTag(item.duration)
			})
		]
	});
}
function videoPosterProp(posterSrc) {
	if (hasNonEmptyText(posterSrc)) return { poster: posterSrc };
	return {};
}
function renderVideoBody(item) {
	if (hasNonEmptyText(item.src)) return /* @__PURE__ */ jsx("div", {
		className: "flex h-44 w-full items-center justify-center bg-slate-950",
		children: /* @__PURE__ */ jsx("video", {
			className: "max-h-full max-w-full",
			controls: true,
			...videoPosterProp(item.posterSrc),
			preload: "metadata",
			src: item.src,
			children: /* @__PURE__ */ jsx("track", { kind: "captions" })
		})
	});
	return renderVideoPosterOverlay(item);
}
function renderTextBody(item) {
	return /* @__PURE__ */ jsx("pre", {
		className: "m-0 h-44 w-full overflow-auto bg-slate-950 p-2.5 text-left font-mono text-[10.5px] leading-snug text-slate-100",
		children: item.textPreview ?? ""
	});
}
function renderEvidencePreview(item) {
	if (item.kind === "image") return renderImageBody(item);
	if (item.kind === "video") return renderVideoBody(item);
	return renderTextBody(item);
}
function resolveZoomMediaSrc(item) {
	if (hasNonEmptyText(item.src)) return item.src;
	if (hasNonEmptyText(item.posterSrc)) return item.posterSrc;
	return null;
}
function renderZoomContent(item) {
	if (item.kind === "text") return /* @__PURE__ */ jsx("pre", {
		className: "m-0 max-h-96 overflow-auto rounded-md border border-border bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100",
		children: item.textPreview ?? ""
	});
	const mediaSrc = resolveZoomMediaSrc(item);
	if (mediaSrc === null) return renderMissingPreview(item.duration);
	return /* @__PURE__ */ jsx("div", {
		className: "overflow-hidden rounded-md border border-border bg-slate-950 p-2",
		children: /* @__PURE__ */ jsx("img", {
			alt: item.label,
			className: "max-h-[65vh] w-full object-contain",
			src: mediaSrc
		})
	});
}
function renderPopoverRelPath(relPath) {
	if (!hasNonEmptyText(relPath)) return null;
	return /* @__PURE__ */ jsx(PopoverDescription, {
		className: "font-mono text-[11px]",
		children: relPath
	});
}
function hasMissingMedia(item) {
	if (item.kind === "image") return !hasNonEmptyText(item.src);
	if (item.kind === "video") return !hasNonEmptyText(item.src) && !hasNonEmptyText(item.posterSrc);
	return false;
}
function renderInteractivePreview(item) {
	if (hasMissingMedia(item)) return renderMissingPreview(item.duration);
	if (item.kind === "video" && hasNonEmptyText(item.src)) return renderVideoBody(item);
	return /* @__PURE__ */ jsxs(Popover, {
		className: "block w-full",
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			className: "block h-auto w-full cursor-pointer rounded-none border-0 p-0 text-left shadow-none transition hover:bg-transparent hover:brightness-105",
			"data-slot": "evidence-preview-trigger",
			children: renderEvidencePreview(item)
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			align: "start",
			className: "w-[min(720px,90vw)] p-3",
			"data-slot": "evidence-zoom-popover",
			children: [/* @__PURE__ */ jsxs(PopoverHeader, {
				className: "mb-2",
				children: [/* @__PURE__ */ jsx(PopoverTitle, {
					className: "font-mono text-xs font-bold",
					children: item.label
				}), renderPopoverRelPath(item.relPath)]
			}), renderZoomContent(item)]
		})]
	});
}
function renderCaption(caption) {
	if (!hasNonEmptyText(caption)) return null;
	return /* @__PURE__ */ jsx("p", {
		className: "m-0 border-t border-border/60 bg-[var(--surface-subtle)]/50 px-2.5 py-1.5 text-[11px] leading-snug text-foreground",
		children: caption
	});
}
function renderRelPathFooter(relPath) {
	if (!hasNonEmptyText(relPath)) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "border-t border-border/60 px-2.5 py-1 font-mono text-[10px] text-muted-foreground",
		"data-slot": "evidence-card-footer",
		children: /* @__PURE__ */ jsx("span", {
			className: "block truncate",
			children: relPath
		})
	});
}
function EvidenceCard({ className, item, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col overflow-hidden rounded-lg border border-[1.5px] border-border bg-[var(--surface-raised)] shadow-xs", className),
		"data-evidence-kind": item.kind,
		"data-slot": "evidence-card",
		...props,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-2 border-b border-border bg-[var(--surface-subtle)] px-2.5 py-1.5",
				children: [/* @__PURE__ */ jsx("code", {
					className: "min-w-0 truncate font-mono text-[11px] font-semibold text-foreground",
					children: item.label
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex shrink-0 items-center gap-1",
					children: [renderOptionalBadge(item.badge), /* @__PURE__ */ jsx(Badge, {
						variant: "outline",
						children: KIND_LABELS[item.kind]
					})]
				})]
			}),
			renderInteractivePreview(item),
			renderCaption(item.caption),
			renderRelPathFooter(item.relPath)
		]
	});
}
function EvidenceGallery({ className, cols = COLS_THREE, items, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: "@container",
		"data-slot": "evidence-gallery-container",
		children: /* @__PURE__ */ jsx("div", {
			className: cn("grid gap-3", GALLERY_COLS_CLASSES[cols], className),
			"data-slot": "evidence-gallery",
			...props,
			children: items.map((item, index) => /* @__PURE__ */ jsx(EvidenceCard, { item }, item.relPath ?? `${item.kind}-${item.label}-${String(index)}`))
		})
	});
}
// src/components/dropdown-context.ts
const DropdownContext = createContext(null);
function useDropdownContext() {
	const ctx = useContext(DropdownContext);
	if (ctx === null) throw new Error("Dropdown subcomponents must be rendered inside <Dropdown>");
	return ctx;
}
// src/components/select-styles.ts
const SELECT_CONTENT_BASE = "z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";
const SELECT_ITEM_BASE = "relative flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50";
// src/components/search-input.tsx
const EMPTY_LEN = 0;
const INPUT_BASE$1 = "flex h-9 w-full rounded-md border border-input bg-background py-1 pr-8 pl-9 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-search-cancel-button]:appearance-none";
function ClearButton({ clearLabel, disabled, onClear, visible }) {
	if (!visible || disabled) return null;
	return /* @__PURE__ */ jsx("button", {
		"aria-label": clearLabel,
		className: "absolute top-1/2 right-2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
		"data-slot": "search-input-clear",
		onClick: onClear,
		type: "button",
		children: /* @__PURE__ */ jsx(CloseIcon, {
			"aria-hidden": "true",
			className: "size-3.5"
		})
	});
}
function forwardSearchChange(event, onChange, onValueChange) {
	if (onChange) onChange(event);
	if (onValueChange) onValueChange(event.target.value);
}
function SearchInput({ className, clearLabel = "Clear search", disabled = false, inputClassName, onChange, onValueChange, placeholder = "Search...", value, ...props }) {
	const inputRef = useRef(null);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative w-full", className),
		"data-slot": "search-input-wrapper",
		children: [
			/* @__PURE__ */ jsx(Search, {
				"aria-hidden": "true",
				className: "pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
			}),
			/* @__PURE__ */ jsx("input", {
				className: cn(INPUT_BASE$1, inputClassName),
				"data-slot": "search-input",
				disabled,
				onChange: (event) => {
					forwardSearchChange(event, onChange, onValueChange);
				},
				placeholder,
				ref: inputRef,
				type: "search",
				value,
				...props
			}),
			/* @__PURE__ */ jsx(ClearButton, {
				clearLabel,
				disabled,
				onClear: () => {
					if (onValueChange) onValueChange("");
					if (inputRef.current !== null) inputRef.current.focus();
				},
				visible: value.length > EMPTY_LEN && Boolean(onValueChange)
			})
		]
	});
}
// src/components/dropdown.tsx
const TRIGGER_BASE = "inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
function toNullableBool(value) {
	if (typeof value === "boolean") return value;
	return null;
}
function resolveOpenState$1(controlledOpen, uncontrolledOpen) {
	if (controlledOpen !== null) return controlledOpen;
	return uncontrolledOpen;
}
function openStateAttr$1(open) {
	if (open) return "open";
	return "closed";
}
function selectedDataAttr(selected) {
	if (selected) return { "data-selected": "" };
	return {};
}
function useDropdownState(options) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(options.defaultOpen);
	const controlled = toNullableBool(options.controlledOpen);
	const open = resolveOpenState$1(controlled, uncontrolledOpen);
	function setOpen(next) {
		if (controlled === null) setUncontrolledOpen(next);
		if (options.onOpenChange) options.onOpenChange(next);
	}
	return {
		close() {
			setOpen(false);
		},
		open,
		setOpen,
		toggle() {
			setOpen(!open);
		}
	};
}
function Dropdown({ children, className, defaultOpen = false, onOpenChange, open: controlledOpen }) {
	const triggerRef = useRef(null);
	const contentRef = useRef(null);
	const state = useDropdownState({
		controlledOpen,
		defaultOpen,
		onOpenChange
	});
	useFloatingDismiss({
		contentRef,
		onClose: state.close,
		open: state.open,
		triggerRef
	});
	return /* @__PURE__ */ jsx(DropdownContext, {
		value: {
			...state,
			contentRef,
			triggerRef
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("relative inline-block", className),
			"data-slot": "dropdown",
			children
		})
	});
}
function DropdownTrigger({ children, className, onClick, type = "button", ...props }) {
	const { open, toggle, triggerRef } = useDropdownContext();
	return /* @__PURE__ */ jsxs("button", {
		"aria-expanded": open,
		"aria-haspopup": "menu",
		className: cn(TRIGGER_BASE, className),
		"data-slot": "dropdown-trigger",
		"data-state": openStateAttr$1(open),
		onClick: (event) => {
			toggle();
			if (onClick) onClick(event);
		},
		ref: triggerRef,
		type,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "flex min-w-0 flex-1 items-center gap-2 truncate text-left",
			children
		}), /* @__PURE__ */ jsx(ChevronDown, {
			"aria-hidden": "true",
			className: "size-4 shrink-0 text-muted-foreground"
		})]
	});
}
function DropdownContent({ align = "start", children, className, style, ...props }) {
	const { contentRef, open, triggerRef } = useDropdownContext();
	const { style: floatingStyle, themeScope } = useFloatingPosition({
		align,
		contentRef,
		matchTriggerWidth: true,
		open,
		side: "bottom",
		triggerRef
	});
	if (!open) return null;
	return /* @__PURE__ */ jsx(FloatingPortal, {
		themeScope,
		children: /* @__PURE__ */ jsx("div", {
			className: cn(SELECT_CONTENT_BASE, "z-50 min-w-72 overflow-hidden p-0", className),
			"data-slot": "dropdown-content",
			ref: contentRef,
			role: "menu",
			style: {
				...floatingStyle,
				...style
			},
			...props,
			children
		})
	});
}
function DropdownSearch({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: "border-b border-border bg-popover p-2",
		"data-slot": "dropdown-search",
		children: /* @__PURE__ */ jsx(SearchInput, {
			className,
			...props
		})
	});
}
function DropdownLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground", className),
		"data-slot": "dropdown-label",
		...props
	});
}
function DropdownSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("my-1 h-px bg-border", className),
		"data-slot": "dropdown-separator",
		role: "separator",
		...props
	});
}
function DropdownEmpty({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("px-3 py-4 text-center text-xs text-muted-foreground", className),
		"data-slot": "dropdown-empty",
		...props
	});
}
function SelectedCheck({ selected }) {
	if (!selected) return null;
	return /* @__PURE__ */ jsx(Check, {
		"aria-hidden": "true",
		className: "size-3.5 shrink-0 text-foreground"
	});
}
function DropdownItem({ children, className, closeOnSelect = true, disabled = false, onClick, onSelect, selected = false, type = "button", ...props }) {
	const { close } = useDropdownContext();
	return /* @__PURE__ */ jsxs("button", {
		className: cn(SELECT_ITEM_BASE, "w-full text-left hover:bg-accent hover:text-accent-foreground", className),
		"data-slot": "dropdown-item",
		disabled,
		onClick: (event) => {
			if (onSelect) onSelect();
			if (onClick) onClick(event);
			if (closeOnSelect) close();
		},
		role: "menuitem",
		type,
		...selectedDataAttr(selected),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "flex min-w-0 flex-1 flex-col gap-0.5",
			children
		}), /* @__PURE__ */ jsx(SelectedCheck, { selected })]
	});
}
// src/components/expandable-card.tsx
const ExpandableCardContext = createContext(null);
const TONE_CLASSES = {
	default: "",
	destructive: "border-l-[3px] border-l-[color:var(--removed-border)]",
	info: "border-l-[3px] border-l-[color:var(--lens)]",
	moved: "border-l-[3px] border-l-[color:var(--moved-border)]",
	success: "border-l-[3px] border-l-[color:var(--added-border)]",
	warning: "border-l-[3px] border-l-[color:var(--modified-border)]"
};
function useExpandableCardContext() {
	const ctx = useContext(ExpandableCardContext);
	if (ctx === null) throw new Error("ExpandableCard subcomponents must be rendered inside <ExpandableCard>");
	return ctx;
}
function openStateAttr(open) {
	if (open) return "open";
	return "closed";
}
function boolDataAttr(flag) {
	if (flag) return "true";
	return "false";
}
function chevronClass(open) {
	if (open) return "rotate-0 text-foreground";
	return "-rotate-90 text-muted-foreground";
}
function mutedCardClass(muted) {
	if (muted) return "bg-[var(--surface-subtle)]/70";
	return "bg-card";
}
function resolveOpenState(controlled, uncontrolled) {
	if (typeof controlled === "boolean") return controlled;
	return uncontrolled;
}
function ExpandableCard({ children, className, defaultOpen = false, muted = false, onOpenChange, open: controlledOpen, tone = "default", ...props }) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const open = resolveOpenState(controlledOpen, uncontrolledOpen);
	function toggle() {
		const next = !open;
		if (typeof controlledOpen !== "boolean") setUncontrolledOpen(next);
		if (onOpenChange) onOpenChange(next);
	}
	return /* @__PURE__ */ jsx(ExpandableCardContext, {
		value: {
			open,
			toggle
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("overflow-hidden rounded-xl border border-border text-sm text-card-foreground shadow-[var(--shadow-card)] transition-colors", mutedCardClass(muted), TONE_CLASSES[tone], className),
			"data-muted": boolDataAttr(muted),
			"data-slot": "expandable-card",
			"data-state": openStateAttr(open),
			"data-tone": tone,
			...props,
			children
		})
	});
}
function ExpandableCardHeader({ children, className, ...props }) {
	const { open } = useExpandableCardContext();
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5", className),
		"data-slot": "expandable-card-header",
		"data-state": openStateAttr(open),
		...props,
		children
	});
}
function ExpandableCardTrigger({ chevronClassName, children, className, hideChevron = false, onClick, type = "button", ...props }) {
	const { open, toggle } = useExpandableCardContext();
	return /* @__PURE__ */ jsxs("button", {
		"aria-expanded": open,
		className: cn("flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-2 rounded-md text-left text-sm font-medium text-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", className),
		"data-slot": "expandable-card-trigger",
		"data-state": openStateAttr(open),
		onClick: (event) => {
			toggle();
			if (onClick) onClick(event);
		},
		type,
		...props,
		children: [!hideChevron && /* @__PURE__ */ jsx(ChevronDown, {
			"aria-hidden": "true",
			className: cn("size-4 shrink-0 transition-transform duration-150", chevronClass(open), chevronClassName)
		}), /* @__PURE__ */ jsx("span", {
			className: "flex min-w-0 flex-1 flex-wrap items-center gap-1.5",
			children
		})]
	});
}
function ExpandableCardActions({ children, className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex shrink-0 flex-wrap items-center gap-1.5", className),
		"data-slot": "expandable-card-actions",
		...props,
		children
	});
}
function ExpandableCardContent({ children, className, ...props }) {
	const { open } = useExpandableCardContext();
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("border-t border-border px-3.5 py-3 text-sm text-foreground", className),
		"data-slot": "expandable-card-content",
		"data-state": "open",
		...props,
		children
	});
}
// src/components/input.tsx
const INPUT_BASE = "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
function Input({ className, type = "text", ...props }) {
	return /* @__PURE__ */ jsx("input", {
		className: cn(INPUT_BASE, className),
		"data-slot": "input",
		type,
		...props
	});
}
// src/components/label.tsx
const LABEL_BASE = "inline-flex items-center gap-2 text-sm leading-none font-medium text-foreground select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50";
function Label({ className, ...props }) {
	return /* @__PURE__ */ jsx("label", {
		className: cn(LABEL_BASE, className),
		"data-slot": "label",
		...props
	});
}
// src/components/multi-select.tsx
const EMPTY_COUNT = 0;
const MULTI_SELECT_CHIPS_BASE = "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm shadow-xs transition-colors focus-within:ring-2 focus-within:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50";
const MULTI_SELECT_CHIP_BASE = "inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground";
const MULTI_SELECT_CHIP_REMOVE_BASE = "inline-flex size-4 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none";
function readSelectedValues(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.filter((entry) => typeof entry === "string");
}
function resolveTriggerLabel(ariaLabel = "") {
	if (ariaLabel !== "") return `Toggle ${ariaLabel}`;
	return "Toggle options";
}
function findItemLabel(items, itemValue) {
	const matched = items.find((item) => item.value === itemValue);
	if (matched) return matched.label;
	return itemValue;
}
function inputPlaceholderProps(selectedCount, placeholder = "") {
	if (selectedCount === EMPTY_COUNT && placeholder !== "") return { placeholder };
	return {};
}
function renderChip(itemValue, label) {
	return /* @__PURE__ */ jsxs(ComboboxChip, {
		className: MULTI_SELECT_CHIP_BASE,
		value: itemValue,
		children: [label, /* @__PURE__ */ jsx(ComboboxChipRemove, {
			"aria-label": `Remove ${label}`,
			className: MULTI_SELECT_CHIP_REMOVE_BASE,
			children: /* @__PURE__ */ jsx(CloseIcon, {
				"aria-hidden": "true",
				className: "size-3"
			})
		})]
	}, itemValue);
}
function MultiSelectPopup({ emptyText, items }) {
	return /* @__PURE__ */ jsxs(ComboboxContent, {
		className: SELECT_CONTENT_BASE,
		children: [/* @__PURE__ */ jsx(ComboboxEmpty, {
			className: "px-2.5 py-3 text-center text-xs text-muted-foreground",
			children: emptyText
		}), /* @__PURE__ */ jsx(ComboboxList, { children: items.map((item) => /* @__PURE__ */ jsxs(ComboboxItem, {
			className: SELECT_ITEM_BASE,
			label: item.label,
			value: item.value,
			...definedProps({ disabled: item.disabled }),
			children: [item.label, /* @__PURE__ */ jsx(ComboboxItemIndicator, {
				className: "inline-flex items-center text-foreground",
				children: /* @__PURE__ */ jsx(Check, {
					"aria-hidden": "true",
					className: "size-3.5"
				})
			})]
		}, item.value)) })]
	});
}
function MultiSelect({ "aria-label": ariaLabel, className, disabled, emptyText = "No options found.", items, onValueChange, placeholder, value }) {
	return /* @__PURE__ */ jsxs(Combobox, {
		itemToLabel: (itemValue) => findItemLabel(items, itemValue),
		multiple: true,
		onValueChange,
		value: [...value],
		...definedProps({ disabled }),
		children: [/* @__PURE__ */ jsxs(ComboboxChips, {
			className: cn(MULTI_SELECT_CHIPS_BASE, className),
			children: [
				/* @__PURE__ */ jsx(ComboboxValue, { children: (state) => readSelectedValues(state.value).map((itemValue, index) => renderChip(itemValue, state.labels[index] ?? findItemLabel(items, itemValue))) }),
				/* @__PURE__ */ jsx(ComboboxInput, {
					className: "min-w-20 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
					...definedProps({ "aria-label": ariaLabel }),
					...inputPlaceholderProps(value.length, placeholder)
				}),
				/* @__PURE__ */ jsx(ComboboxTrigger, {
					"aria-label": resolveTriggerLabel(ariaLabel),
					className: "ml-auto inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none",
					children: /* @__PURE__ */ jsx(ChevronDown, {
						"aria-hidden": "true",
						className: "size-4"
					})
				})
			]
		}), /* @__PURE__ */ jsx(MultiSelectPopup, {
			emptyText,
			items
		})]
	});
}
// src/components/projection-change-list.tsx
const ZERO$3 = 0;
const CHANGE_ROW_CLASSES = {
	added: "bg-[var(--added-muted)]/75 text-foreground",
	modified: "bg-[var(--modified-muted)]/65 text-foreground",
	neutral: "bg-transparent text-foreground",
	removed: "bg-[var(--removed-muted)] text-foreground line-through decoration-[color:var(--removed)]"
};
const CHANGE_TAG_CLASSES = {
	added: "bg-[var(--added-muted)] text-[color:var(--added)] border-[color:var(--added-border)]/50",
	modified: "bg-[var(--modified-muted)] text-[color:var(--modified)] border-[color:var(--modified-border)]/50",
	neutral: "bg-[var(--surface-subtle)] text-muted-foreground border-border",
	removed: "bg-[var(--removed-muted)] text-[color:var(--removed)] border-[color:var(--removed-border)]"
};
const DIFF_CODE_ROW_CLASSES = {
	added: "bg-[var(--added-muted)]/75 text-foreground",
	context: "bg-transparent text-muted-foreground",
	removed: "bg-[var(--removed-muted)] text-foreground line-through decoration-[color:var(--removed)]"
};
const DIFF_CODE_PREFIX = {
	added: "+",
	context: " ",
	removed: "−"
};
const DIFF_CODE_PREFIX_CLASS = {
	added: "text-[color:var(--added)] font-bold",
	context: "text-muted-foreground",
	removed: "text-[color:var(--removed)] font-bold"
};
function formatDiffSubtitle(diff) {
	if (typeof diff.commit === "string" && diff.commit.length > ZERO$3) return `${diff.commit} · ${diff.file}`;
	return diff.file;
}
function renderDiffCodeRow(codeLine, index) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-start gap-2 px-2 py-0.5 font-mono text-[11px] leading-snug", DIFF_CODE_ROW_CLASSES[codeLine.kind]),
		"data-diff-line-kind": codeLine.kind,
		children: [/* @__PURE__ */ jsx("span", {
			className: cn("w-3 shrink-0 select-none", DIFF_CODE_PREFIX_CLASS[codeLine.kind]),
			children: DIFF_CODE_PREFIX[codeLine.kind]
		}), /* @__PURE__ */ jsx("span", {
			className: "min-w-0 whitespace-pre-wrap break-all",
			children: codeLine.text
		})]
	}, `${codeLine.kind}-${String(index)}`);
}
function ProjectionDiffPopover({ align = "start", children, className, contentClassName, diff, triggerClassName }) {
	return /* @__PURE__ */ jsxs(Popover, {
		className: cn(className),
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			className: triggerClassName,
			"data-slot": "projection-diff-trigger",
			children: children ?? "diff"
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			align,
			className: cn("w-[min(560px,85vw)] p-3", contentClassName),
			"data-slot": "projection-diff-popover",
			children: [/* @__PURE__ */ jsxs(PopoverHeader, {
				className: "mb-2",
				children: [/* @__PURE__ */ jsx(PopoverTitle, {
					className: "font-mono text-xs font-bold",
					children: diff.title
				}), /* @__PURE__ */ jsx(PopoverDescription, {
					className: "font-mono text-[11px]",
					children: formatDiffSubtitle(diff)
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "max-h-80 overflow-auto rounded-md border border-border bg-[var(--surface-subtle)] py-1",
				"data-slot": "projection-diff-lines",
				children: diff.lines.map((codeLine, idx) => renderDiffCodeRow(codeLine, idx))
			})]
		})]
	});
}
function renderChangeTag(tag, kind) {
	if (typeof tag !== "string" || tag.length === ZERO$3) return null;
	return /* @__PURE__ */ jsx("span", {
		className: cn("shrink-0 rounded border px-1 py-0.5 text-[10px] font-semibold no-underline", CHANGE_TAG_CLASSES[kind]),
		children: tag
	});
}
function renderChangeBody(item) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [renderChangeTag(item.tag, item.kind), /* @__PURE__ */ jsx("span", {
		className: "min-w-0 flex-1 break-words leading-snug",
		children: item.text
	})] });
}
function renderChangeRow(item, index) {
	const rowKey = item.itemKey ?? `${item.kind}-${String(index)}`;
	const body = renderChangeBody(item);
	if (item.diff) return /* @__PURE__ */ jsx("div", {
		"data-change-kind": item.kind,
		"data-slot": "projection-change-row",
		children: /* @__PURE__ */ jsxs(ProjectionDiffPopover, {
			className: "block w-full",
			diff: item.diff,
			triggerClassName: cn("flex h-auto w-full cursor-pointer items-start gap-1.5 rounded-none border-0 px-2.5 py-1.5 text-left font-mono text-[11px] font-normal shadow-none transition hover:bg-transparent hover:brightness-95", CHANGE_ROW_CLASSES[item.kind]),
			children: [body, /* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-[10px] text-muted-foreground no-underline",
				children: "diff"
			})]
		})
	}, rowKey);
	if (item.onClick) return /* @__PURE__ */ jsxs("button", {
		className: cn("flex w-full cursor-pointer items-start gap-1.5 px-2.5 py-1.5 text-left transition hover:brightness-95", CHANGE_ROW_CLASSES[item.kind]),
		"data-change-kind": item.kind,
		"data-slot": "projection-change-row",
		onClick: item.onClick,
		type: "button",
		children: [body, /* @__PURE__ */ jsx("span", {
			className: "shrink-0 text-[10px] text-muted-foreground no-underline",
			children: "diff"
		})]
	}, rowKey);
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-start gap-1.5 px-2.5 py-1.5", CHANGE_ROW_CLASSES[item.kind]),
		"data-change-kind": item.kind,
		"data-slot": "projection-change-row",
		children: body
	}, rowKey);
}
function resolveFoldState(options) {
	const { expanded, items, maxVisible } = options;
	if (typeof maxVisible !== "number" || maxVisible < ZERO$3 || items.length <= maxVisible) return {
		canCollapse: false,
		localHidden: ZERO$3,
		visibleItems: items
	};
	if (expanded) return {
		canCollapse: true,
		localHidden: ZERO$3,
		visibleItems: items
	};
	return {
		canCollapse: false,
		localHidden: items.length - maxVisible,
		visibleItems: items.slice(ZERO$3, maxVisible)
	};
}
function renderExternalFoldRow(hiddenCount, onExpandHidden) {
	const label = `+ ${String(hiddenCount)} more`;
	if (onExpandHidden) return /* @__PURE__ */ jsx("button", {
		className: "w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground",
		"data-slot": "projection-change-fold",
		onClick: onExpandHidden,
		type: "button",
		children: label
	});
	return /* @__PURE__ */ jsx("div", {
		className: "bg-[var(--surface-subtle)]/60 px-2.5 py-1 font-mono text-[10.5px] text-muted-foreground",
		"data-slot": "projection-change-fold",
		children: label
	});
}
function renderCollapseButton(onCollapse) {
	return /* @__PURE__ */ jsx("button", {
		className: "w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground",
		"data-slot": "projection-change-fold",
		onClick: onCollapse,
		type: "button",
		children: "Show less"
	});
}
function renderExpandedFooter(externalHidden, onExpandHidden, onCollapse) {
	if (externalHidden > ZERO$3) return /* @__PURE__ */ jsxs(Fragment, { children: [renderExternalFoldRow(externalHidden, onExpandHidden), renderCollapseButton(onCollapse)] });
	return renderCollapseButton(onCollapse);
}
function renderFoldFooter(options) {
	const externalHidden = Math.max(ZERO$3, options.hiddenCount);
	if (options.localHidden > ZERO$3) return /* @__PURE__ */ jsx("button", {
		className: "w-full cursor-pointer bg-[var(--surface-subtle)]/60 px-2.5 py-1 text-left font-mono text-[10.5px] text-muted-foreground transition hover:bg-[var(--surface-subtle)] hover:text-foreground",
		"data-slot": "projection-change-fold",
		onClick: options.onExpandLocal,
		type: "button",
		children: `+ ${String(options.localHidden + externalHidden)} more`
	});
	if (options.canCollapse) return renderExpandedFooter(externalHidden, options.onExpandHidden, options.onCollapse);
	if (externalHidden > ZERO$3) return renderExternalFoldRow(externalHidden, options.onExpandHidden);
	return null;
}
function ProjectionChangeList({ className, defaultExpanded = false, hiddenCount = ZERO$3, items, maxVisible, onExpandHidden, ...props }) {
	const [expanded, setExpanded] = useState(defaultExpanded);
	if (items.length === ZERO$3 && hiddenCount <= ZERO$3) return null;
	const fold = resolveFoldState({
		expanded,
		items,
		maxVisible
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col divide-y divide-border/50 font-mono text-[11px]", className),
		"data-slot": "projection-change-list",
		...props,
		children: [fold.visibleItems.map((item, index) => renderChangeRow(item, index)), renderFoldFooter({
			canCollapse: fold.canCollapse,
			hiddenCount,
			localHidden: fold.localHidden,
			onCollapse: () => {
				setExpanded(false);
			},
			onExpandHidden,
			onExpandLocal: () => {
				setExpanded(true);
			}
		})]
	});
}
// src/lib/graph-routing.ts
const ZERO$2 = 0;
const ONE = 1;
const HALF$1 = 2;
const MIN_POLYLINE_POINTS = 2;
const EPSILON = .5;
const MAX_CORNER_RADIUS = 10;
const OBSTACLE_SLOP = 2;
const MIN_CORRIDOR_GAP = 12;
const OUTER_CORRIDOR_PAD = 22;
const MIN_GUTTER_MARGIN = 8;
const PORT_SPREAD_STEP = 18;
function clampMid(value, edgeStart, edgeEnd) {
	const low = Math.min(edgeStart, edgeEnd) + MIN_GUTTER_MARGIN;
	const high = Math.max(edgeStart, edgeEnd) - MIN_GUTTER_MARGIN;
	if (low >= high) return (edgeStart + edgeEnd) / HALF$1;
	return Math.max(low, Math.min(high, value));
}
function isSamePoint(first, second) {
	return Math.abs(first.px - second.px) <= EPSILON && Math.abs(first.py - second.py) <= EPSILON;
}
function isCollinear(first, second, third) {
	const sameX = Math.abs(first.px - second.px) <= EPSILON && Math.abs(second.px - third.px) <= EPSILON;
	const sameY = Math.abs(first.py - second.py) <= EPSILON && Math.abs(second.py - third.py) <= EPSILON;
	return sameX || sameY;
}
function dedupePoints(raw) {
	const deduped = [];
	for (const pt of raw) {
		const prev = deduped.at(-1);
		if (!prev || !isSamePoint(prev, pt)) deduped.push(pt);
	}
	return deduped;
}
function shouldKeepPoint(prev, curr, next) {
	if (!prev || !next) return true;
	return !isCollinear(prev, curr, next);
}
function simplifyPoints(raw) {
	const deduped = dedupePoints(raw);
	const clean = [];
	for (const [index, pt] of deduped.entries()) if (shouldKeepPoint(clean.at(-1) ?? null, pt, deduped.at(index + ONE) ?? null)) clean.push(pt);
	return clean;
}
function stepAlong(origin, target, distance) {
	const deltaX = target.px - origin.px;
	const deltaY = target.py - origin.py;
	const length = Math.hypot(deltaX, deltaY);
	return {
		px: origin.px + deltaX / length * distance,
		py: origin.py + deltaY / length * distance
	};
}
function buildCornerSegment(prev, curr, next) {
	const lenIn = Math.hypot(curr.px - prev.px, curr.py - prev.py);
	const lenOut = Math.hypot(next.px - curr.px, next.py - curr.py);
	const radius = Math.min(MAX_CORNER_RADIUS, lenIn / HALF$1, lenOut / HALF$1);
	const entry = stepAlong(curr, prev, radius);
	const exit = stepAlong(curr, next, radius);
	return `L ${String(entry.px)} ${String(entry.py)} Q ${String(curr.px)} ${String(curr.py)}, ${String(exit.px)} ${String(exit.py)}`;
}
function appendInteriorCorners(points, cmds) {
	for (let index = ONE; index < points.length - ONE; index += ONE) {
		const prev = points.at(index - ONE);
		const curr = points.at(index);
		const next = points.at(index + ONE);
		if (prev && curr && next) cmds.push(buildCornerSegment(prev, curr, next));
	}
}
function buildRoundedPolyline(raw) {
	const points = simplifyPoints(raw);
	const first = points.at(ZERO$2);
	const last = points.at(-1);
	if (!first || !last || points.length < MIN_POLYLINE_POINTS) return "";
	const cmds = [`M ${String(first.px)} ${String(first.py)}`];
	appendInteriorCorners(points, cmds);
	cmds.push(`L ${String(last.px)} ${String(last.py)}`);
	return cmds.join(" ");
}
function findSpanObstacles(startX, endX, obstacles) {
	const spanMin = Math.min(startX, endX) - OBSTACLE_SLOP;
	const spanMax = Math.max(startX, endX) + OBSTACLE_SLOP;
	return obstacles.filter((box) => box.left >= spanMin && box.right <= spanMax);
}
function appendGapCorridors(sorted, candidates) {
	const firstBox = sorted.at(ZERO$2);
	if (!firstBox) return;
	let maxBottom = firstBox.bottom;
	for (const box of sorted.slice(ONE)) {
		if (box.top - maxBottom >= MIN_CORRIDOR_GAP) candidates.push((maxBottom + box.top) / HALF$1);
		maxBottom = Math.max(maxBottom, box.bottom);
	}
	candidates.push(maxBottom + OUTER_CORRIDOR_PAD);
}
function collectCorridorCandidates(obstacles) {
	const sorted = obstacles.toSorted((first, second) => first.top - second.top);
	const firstBox = sorted.at(ZERO$2);
	if (!firstBox) return [];
	const candidates = [firstBox.top - OUTER_CORRIDOR_PAD];
	appendGapCorridors(sorted, candidates);
	return candidates;
}
function pickNearestCorridor(candidates, targetY) {
	let best = candidates.at(ZERO$2) ?? targetY;
	let bestDist = Math.abs(best - targetY);
	for (const candidate of candidates.slice(ONE)) {
		const dist = Math.abs(candidate - targetY);
		if (dist < bestDist) {
			best = candidate;
			bestDist = dist;
		}
	}
	return best;
}
function horizontalSpanEdges(obstacles) {
	let minLeft = Number.POSITIVE_INFINITY;
	let maxRight = Number.NEGATIVE_INFINITY;
	for (const box of obstacles) {
		minLeft = Math.min(minLeft, box.left);
		maxRight = Math.max(maxRight, box.right);
	}
	return [minLeft, maxRight];
}
function orderedSpanEdges(startX, endX, obstacles) {
	const [minLeft, maxRight] = horizontalSpanEdges(obstacles);
	if (endX >= startX) return [minLeft, maxRight];
	return [maxRight, minLeft];
}
function buildDetourWaypoints(options) {
	const { endX, endY, laneOffset, obstacles, startX, startY } = options;
	const spanObstacles = findSpanObstacles(startX, endX, obstacles);
	if (spanObstacles.length === ZERO$2) return null;
	const corridorY = pickNearestCorridor(collectCorridorCandidates(spanObstacles), (startY + endY) / HALF$1);
	const [nearEdge, farEdge] = orderedSpanEdges(startX, endX, spanObstacles);
	const turnA = clampMid((startX + nearEdge) / HALF$1 + laneOffset, startX, nearEdge);
	const turnB = clampMid((farEdge + endX) / HALF$1 + laneOffset, farEdge, endX);
	return [
		{
			px: startX,
			py: startY
		},
		{
			px: turnA,
			py: startY
		},
		{
			px: turnA,
			py: corridorY
		},
		{
			px: turnB,
			py: corridorY
		},
		{
			px: turnB,
			py: endY
		},
		{
			px: endX,
			py: endY
		}
	];
}
function measureNodeBoxes(container) {
	const base = container.getBoundingClientRect();
	const map = /* @__PURE__ */ new Map();
	const nodes = container.querySelectorAll("[data-projection-node]");
	for (const el of nodes) {
		const key = el.dataset["projectionNode"];
		if (typeof key === "string" && key.length > ZERO$2) {
			const rect = el.getBoundingClientRect();
			map.set(key, {
				bottom: rect.bottom - base.top,
				height: rect.height,
				left: rect.left - base.left,
				right: rect.right - base.left,
				top: rect.top - base.top,
				width: rect.width
			});
		}
	}
	return map;
}
function computeCenteredOffset(slotIndex, totalSlots, step) {
	return (slotIndex - (totalSlots - ONE) / HALF$1) * step;
}
function groupByKey(items, keyOf) {
	const groups = /* @__PURE__ */ new Map();
	for (const item of items) {
		const key = keyOf(item);
		const list = groups.get(key);
		if (list) list.push(item);
		else groups.set(key, [item]);
	}
	return groups;
}
function findVerticalSpanObstacles(span, obstacles) {
	const spanMin = Math.min(span.startY, span.endY) - OBSTACLE_SLOP;
	const spanMax = Math.max(span.startY, span.endY) + OBSTACLE_SLOP;
	return obstacles.filter((box) => box.top >= spanMin && box.bottom <= spanMax && box.left - OBSTACLE_SLOP <= span.lineX && box.right + OBSTACLE_SLOP >= span.lineX);
}
function appendVerticalGapCorridors(sorted, candidates) {
	const firstBox = sorted.at(ZERO$2);
	if (!firstBox) return;
	let maxRight = firstBox.right;
	for (const box of sorted.slice(ONE)) {
		if (box.left - maxRight >= MIN_CORRIDOR_GAP) candidates.push((maxRight + box.left) / HALF$1);
		maxRight = Math.max(maxRight, box.right);
	}
	candidates.push(maxRight + OUTER_CORRIDOR_PAD);
}
function collectVerticalCorridors(obstacles) {
	const sorted = obstacles.toSorted((first, second) => first.left - second.left);
	const firstBox = sorted.at(ZERO$2);
	if (!firstBox) return [];
	const candidates = [firstBox.left - OUTER_CORRIDOR_PAD];
	appendVerticalGapCorridors(sorted, candidates);
	return candidates;
}
function verticalSpanEdges(obstacles) {
	let minTop = Number.POSITIVE_INFINITY;
	let maxBottom = Number.NEGATIVE_INFINITY;
	for (const box of obstacles) {
		minTop = Math.min(minTop, box.top);
		maxBottom = Math.max(maxBottom, box.bottom);
	}
	return [minTop, maxBottom];
}
function orderedVerticalSpanEdges(startY, endY, obstacles) {
	const [minTop, maxBottom] = verticalSpanEdges(obstacles);
	if (endY >= startY) return [minTop, maxBottom];
	return [maxBottom, minTop];
}
function pickVisibleVerticalCorridor(spanObstacles, targetX, laneOffset) {
	const raw = collectVerticalCorridors(spanObstacles);
	const visible = raw.filter((coord) => coord + laneOffset >= ZERO$2);
	if (visible.length > ZERO$2) return pickNearestCorridor(visible, targetX) + laneOffset;
	return pickNearestCorridor(raw, targetX) + laneOffset;
}
function buildVerticalDetourWaypoints(options) {
	const { endX, endY, laneOffset, obstacles, startX, startY } = options;
	const spanObstacles = findVerticalSpanObstacles({
		endY,
		lineX: (startX + endX) / HALF$1,
		startY
	}, obstacles);
	if (spanObstacles.length === ZERO$2) return null;
	const corridorX = pickVisibleVerticalCorridor(spanObstacles, (startX + endX) / HALF$1, laneOffset);
	const [nearEdge, farEdge] = orderedVerticalSpanEdges(startY, endY, spanObstacles);
	const turnA = clampMid((startY + nearEdge) / HALF$1, startY, nearEdge);
	const turnB = clampMid((farEdge + endY) / HALF$1, farEdge, endY);
	return [
		{
			px: startX,
			py: startY
		},
		{
			px: startX,
			py: turnA
		},
		{
			px: corridorX,
			py: turnA
		},
		{
			px: corridorX,
			py: turnB
		},
		{
			px: endX,
			py: turnB
		},
		{
			px: endX,
			py: endY
		}
	];
}
function resolvePortStep(list) {
	const first = list.at(ZERO$2);
	if (!first || typeof first.sideLength !== "number" || list.length <= ONE) return PORT_SPREAD_STEP;
	const usableSpan = Math.max(ZERO$2, first.sideLength - 12);
	return Math.min(PORT_SPREAD_STEP, usableSpan / Math.max(ONE, list.length - ONE));
}
function assignSideGroupOffsets(list, fromMap, toMap) {
	const ordered = list.toSorted((first, second) => first.otherCoord - second.otherCoord);
	const step = resolvePortStep(ordered);
	for (const [slot, att] of ordered.entries()) {
		const offset = computeCenteredOffset(slot, ordered.length, step);
		if (att.role === "from") fromMap.set(att.edgeIndex, offset);
		else toMap.set(att.edgeIndex, offset);
	}
}
function buildUnifiedPortOffsets(attachments) {
	const fromMap = /* @__PURE__ */ new Map();
	const toMap = /* @__PURE__ */ new Map();
	const groups = groupByKey(attachments, (att) => `${att.nodeKey}:${att.side}`);
	for (const list of groups.values()) assignSideGroupOffsets(list, fromMap, toMap);
	return {
		fromMap,
		toMap
	};
}
// src/lib/graph-geometry.ts
const ZERO$1 = 0;
const HALF = 2;
const HORIZONTAL_GAP_THRESHOLD = 12;
const VERTICAL_GAP_THRESHOLD = 6;
const STRAIGHT_EPSILON = 1;
const LANE_SPREAD_STEP = 14;
const STRAIGHT_LANE_THRESHOLD = 14;
const CHANNEL_BUCKET = 24;
function boxMidX(box) {
	return box.left + box.width / HALF;
}
function boxMidY(box) {
	return box.top + box.height / HALF;
}
function resolveEdgeAxis(from, to) {
	if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD || from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) return "horizontal";
	return "vertical";
}
function buildStraightPath(pts, axis) {
	return {
		axis,
		labelX: (pts.startX + pts.endX) / HALF,
		labelY: (pts.startY + pts.endY) / HALF,
		pathData: buildRoundedPolyline([{
			px: pts.startX,
			py: pts.startY
		}, {
			px: pts.endX,
			py: pts.endY
		}]),
		startX: pts.startX,
		startY: pts.startY
	};
}
function buildDetourResult(pts, detour) {
	const midPt = detour.at(HALF);
	let labelY = (pts.startY + pts.endY) / HALF;
	if (midPt) labelY = midPt.py;
	return {
		axis: "horizontal",
		labelX: (pts.startX + pts.endX) / HALF,
		labelY,
		pathData: buildRoundedPolyline(detour),
		startX: pts.startX,
		startY: pts.startY
	};
}
function buildHorizontalOrtho(pts, laneOffset, obstacles) {
	const detour = buildDetourWaypoints({
		endX: pts.endX,
		endY: pts.endY,
		laneOffset,
		obstacles,
		startX: pts.startX,
		startY: pts.startY
	});
	if (detour !== null) return buildDetourResult(pts, detour);
	if (Math.abs(pts.endY - pts.startY) <= STRAIGHT_EPSILON) return buildStraightPath(pts, "horizontal");
	const midX = clampMid((pts.startX + pts.endX) / HALF + laneOffset, pts.startX, pts.endX);
	return {
		axis: "horizontal",
		labelX: midX,
		labelY: (pts.startY + pts.endY) / HALF,
		pathData: buildRoundedPolyline([
			{
				px: pts.startX,
				py: pts.startY
			},
			{
				px: midX,
				py: pts.startY
			},
			{
				px: midX,
				py: pts.endY
			},
			{
				px: pts.endX,
				py: pts.endY
			}
		]),
		startX: pts.startX,
		startY: pts.startY
	};
}
function buildVerticalDetourResult(pts, detour) {
	const midPt = detour.at(HALF);
	let labelX = (pts.startX + pts.endX) / HALF;
	if (midPt) labelX = midPt.px;
	return {
		axis: "vertical",
		labelX,
		labelY: (pts.startY + pts.endY) / HALF,
		pathData: buildRoundedPolyline(detour),
		startX: pts.startX,
		startY: pts.startY
	};
}
function buildVerticalOrtho(pts, laneOffset, obstacles) {
	const detour = buildVerticalDetourWaypoints({
		endX: pts.endX,
		endY: pts.endY,
		laneOffset,
		obstacles,
		startX: pts.startX,
		startY: pts.startY
	});
	if (detour !== null) return buildVerticalDetourResult(pts, detour);
	if (Math.abs(pts.endX - pts.startX) <= STRAIGHT_EPSILON) return buildStraightPath(pts, "vertical");
	const midY = clampMid((pts.startY + pts.endY) / HALF + laneOffset, pts.startY, pts.endY);
	return {
		axis: "vertical",
		labelX: (pts.startX + pts.endX) / HALF,
		labelY: midY,
		pathData: buildRoundedPolyline([
			{
				px: pts.startX,
				py: pts.startY
			},
			{
				px: pts.startX,
				py: midY
			},
			{
				px: pts.endX,
				py: midY
			},
			{
				px: pts.endX,
				py: pts.endY
			}
		]),
		startX: pts.startX,
		startY: pts.startY
	};
}
function resolveSegmentEndpoints(options) {
	const { from, fromOffset, to, toOffset } = options;
	if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD) return {
		axis: "horizontal",
		pts: {
			endX: to.left,
			endY: boxMidY(to) + toOffset,
			startX: from.right,
			startY: boxMidY(from) + fromOffset
		}
	};
	if (from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) return {
		axis: "horizontal",
		pts: {
			endX: to.right,
			endY: boxMidY(to) + toOffset,
			startX: from.left,
			startY: boxMidY(from) + fromOffset
		}
	};
	if (to.top >= from.bottom + VERTICAL_GAP_THRESHOLD) return {
		axis: "vertical",
		pts: {
			endX: boxMidX(to) + toOffset,
			endY: to.top,
			startX: boxMidX(from) + fromOffset,
			startY: from.bottom
		}
	};
	return {
		axis: "vertical",
		pts: {
			endX: boxMidX(to) + toOffset,
			endY: to.bottom,
			startX: boxMidX(from) + fromOffset,
			startY: from.top
		}
	};
}
function computeEdgePath(options) {
	const { axis, pts } = resolveSegmentEndpoints(options);
	const laneOffset = options.laneOffset ?? ZERO$1;
	if (axis === "horizontal") return buildHorizontalOrtho(pts, laneOffset, options.obstacles ?? []);
	return buildVerticalOrtho(pts, laneOffset, options.obstacles ?? []);
}
function bucketCoord(value) {
	return Math.round(value / CHANNEL_BUCKET);
}
function channelKeyForEdge(fromBox, toBox) {
	if (resolveEdgeAxis(fromBox, toBox) === "horizontal") {
		const startBucket = bucketCoord(Math.min(fromBox.right, toBox.right));
		const endBucket = bucketCoord(Math.max(fromBox.left, toBox.left));
		return `h:${String(startBucket)}:${String(endBucket)}`;
	}
	const startBucket = bucketCoord(Math.min(fromBox.bottom, toBox.bottom));
	const endBucket = bucketCoord(Math.max(fromBox.top, toBox.top));
	return `v:${String(startBucket)}:${String(endBucket)}`;
}
function sortCoordForPort(box, other) {
	if (resolveEdgeAxis(box, other) === "horizontal") return boxMidY(other);
	return boxMidX(other);
}
function buildOffsetLookup(groups, sortKey, step) {
	const lookup = /* @__PURE__ */ new Map();
	for (const list of groups.values()) {
		const ordered = list.toSorted((first, second) => sortKey(first) - sortKey(second));
		for (const [slot, item] of ordered.entries()) lookup.set(item.index, computeCenteredOffset(slot, ordered.length, step));
	}
	return lookup;
}
function collectObstacles(boxes, edge) {
	const obstacles = [];
	for (const [key, box] of boxes.entries()) if (key !== edge.from && key !== edge.to) obstacles.push(box);
	return obstacles;
}
function needsChannelLane(item) {
	if (resolveEdgeAxis(item.fromBox, item.toBox) === "horizontal") return Math.abs(boxMidY(item.fromBox) - boxMidY(item.toBox)) > STRAIGHT_LANE_THRESHOLD;
	return Math.abs(boxMidX(item.fromBox) - boxMidX(item.toBox)) > STRAIGHT_LANE_THRESHOLD;
}
function resolveCandidates(edges, boxes) {
	const candidates = [];
	for (const [index, edge] of edges.entries()) {
		const fromBox = boxes.get(edge.from);
		const toBox = boxes.get(edge.to);
		if (fromBox && toBox) candidates.push({
			edge,
			fromBox,
			index,
			toBox
		});
	}
	return candidates;
}
function resolveSides(from, to) {
	if (to.left >= from.right + HORIZONTAL_GAP_THRESHOLD) return ["right", "left"];
	if (from.left >= to.right + HORIZONTAL_GAP_THRESHOLD) return ["left", "right"];
	if (to.top >= from.bottom + VERTICAL_GAP_THRESHOLD) return ["bottom", "top"];
	return ["top", "bottom"];
}
function sideLengthForBox(box, side) {
	if (side === "left" || side === "right") return box.height;
	return box.width;
}
function collectPortAttachments(candidates) {
	const attachments = [];
	for (const item of candidates) {
		const [fromSide, toSide] = resolveSides(item.fromBox, item.toBox);
		attachments.push({
			edgeIndex: item.index,
			nodeKey: item.edge.from,
			otherCoord: sortCoordForPort(item.fromBox, item.toBox),
			role: "from",
			side: fromSide,
			sideLength: sideLengthForBox(item.fromBox, fromSide)
		}, {
			edgeIndex: item.index,
			nodeKey: item.edge.to,
			otherCoord: sortCoordForPort(item.toBox, item.fromBox),
			role: "to",
			side: toSide,
			sideLength: sideLengthForBox(item.toBox, toSide)
		});
	}
	return attachments;
}
function layoutGraphEdges(edges, boxes) {
	const candidates = resolveCandidates(edges, boxes);
	const { fromMap, toMap } = buildUnifiedPortOffsets(collectPortAttachments(candidates));
	const laneOffsets = buildOffsetLookup(groupByKey(candidates.filter((item) => needsChannelLane(item)), (item) => channelKeyForEdge(item.fromBox, item.toBox)), (item) => boxMidY(item.fromBox) + boxMidY(item.toBox), LANE_SPREAD_STEP);
	return candidates.map((item) => ({
		edge: item.edge,
		index: item.index,
		path: computeEdgePath({
			from: item.fromBox,
			fromOffset: fromMap.get(item.index) ?? ZERO$1,
			laneOffset: laneOffsets.get(item.index) ?? ZERO$1,
			obstacles: collectObstacles(boxes, item.edge),
			to: item.toBox,
			toOffset: toMap.get(item.index) ?? ZERO$1
		})
	}));
}
// src/components/projection-graph.tsx
const EDGE_STATUSES = [
	"neutral",
	"added",
	"removed",
	"modified",
	"moved"
];
const STROKE_WIDTH_NEUTRAL = 1.5;
const STROKE_WIDTH_DIFF = 2;
const HALO_EXTRA_WIDTH = 3;
const HALO_OPACITY = .85;
const ORIGIN_DOT_RADIUS = 2.5;
const LABEL_CHAR_WIDTH = 6.2;
const LABEL_PAD_X = 10;
const LABEL_PILL_HEIGHT = 16;
const LABEL_HALF = 2;
const LABEL_TEXT_DY = 3.5;
const LABEL_HORIZ_LIFT = 13;
const EDGE_COLORS = {
	added: "var(--added-border)",
	modified: "var(--modified-border)",
	moved: "var(--moved-border)",
	neutral: "var(--edge-muted)",
	removed: "var(--removed-border)"
};
function edgeDashProps(status) {
	if (status === "removed") return { strokeDasharray: "5 4" };
	if (status === "moved") return { strokeDasharray: "4 3" };
	return {};
}
function edgeStrokeWidth(status) {
	if (status === "neutral") return STROKE_WIDTH_NEUTRAL;
	return STROKE_WIDTH_DIFF;
}
function resolveRenderedEdges(edges, container) {
	return layoutGraphEdges(edges, measureNodeBoxes(container)).map((item) => ({
		key: `${item.edge.from}-${item.edge.to}-${String(item.index)}`,
		label: item.edge.label ?? null,
		path: item.path,
		status: item.edge.status ?? "neutral"
	}));
}
function attachResizeObserver(container, onResize) {
	if (typeof ResizeObserver !== "function") return null;
	const observer = new ResizeObserver(onResize);
	observer.observe(container);
	return observer;
}
function useMeasuredGraph(containerRef, edges) {
	const [rendered, setRendered] = useState([]);
	useLayoutEffect(() => {
		const container = containerRef.current;
		function recompute() {
			if (container !== null) setRendered(resolveRenderedEdges(edges, container));
		}
		let observer = null;
		if (container !== null) {
			recompute();
			observer = attachResizeObserver(container, recompute);
			globalThis.addEventListener("resize", recompute);
		}
		return () => {
			if (observer !== null) observer.disconnect();
			globalThis.removeEventListener("resize", recompute);
		};
	}, [containerRef, edges]);
	return rendered;
}
function ArrowMarkers({ markerPrefix }) {
	return /* @__PURE__ */ jsx("defs", { children: EDGE_STATUSES.map((status) => /* @__PURE__ */ jsx("marker", {
		id: `${markerPrefix}-${status}`,
		markerHeight: "8",
		markerUnits: "userSpaceOnUse",
		markerWidth: "8",
		orient: "auto",
		refX: "8",
		refY: "4",
		viewBox: "0 0 8 8",
		children: /* @__PURE__ */ jsx("path", {
			d: "M 0 0.75 L 8 4 L 0 7.25 z",
			fill: EDGE_COLORS[status]
		})
	}, status)) });
}
function computeLabelCenterY(path) {
	if (path.axis === "horizontal") return path.labelY - LABEL_HORIZ_LIFT;
	return path.labelY;
}
function EdgeLabel({ edge }) {
	if (edge.label === null) return null;
	const pillWidth = Math.ceil(edge.label.length * LABEL_CHAR_WIDTH + LABEL_PAD_X);
	const centerY = computeLabelCenterY(edge.path);
	const rectX = edge.path.labelX - pillWidth / LABEL_HALF;
	const rectY = centerY - LABEL_PILL_HEIGHT / LABEL_HALF;
	return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("rect", {
		fill: "var(--surface-raised)",
		height: LABEL_PILL_HEIGHT,
		rx: "4",
		stroke: "var(--border)",
		strokeWidth: "1",
		width: pillWidth,
		x: rectX,
		y: rectY
	}), /* @__PURE__ */ jsx("text", {
		className: "fill-foreground font-mono text-[10px]",
		textAnchor: "middle",
		x: edge.path.labelX,
		y: centerY + LABEL_TEXT_DY,
		children: edge.label
	})] });
}
function EdgeSvgLayer({ edges, markerPrefix }) {
	return /* @__PURE__ */ jsxs("svg", {
		"aria-hidden": "true",
		className: "pointer-events-none absolute inset-0 z-30 size-full overflow-visible",
		"data-slot": "projection-graph-edges",
		children: [/* @__PURE__ */ jsx(ArrowMarkers, { markerPrefix }), edges.map((edge) => /* @__PURE__ */ jsxs("g", {
			"data-edge-status": edge.status,
			children: [
				/* @__PURE__ */ jsx("path", {
					d: edge.path.pathData,
					fill: "none",
					opacity: HALO_OPACITY,
					stroke: "var(--surface-canvas)",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: edgeStrokeWidth(edge.status) + HALO_EXTRA_WIDTH
				}),
				/* @__PURE__ */ jsx("circle", {
					cx: edge.path.startX,
					cy: edge.path.startY,
					fill: EDGE_COLORS[edge.status],
					r: ORIGIN_DOT_RADIUS
				}),
				/* @__PURE__ */ jsx("path", {
					d: edge.path.pathData,
					fill: "none",
					markerEnd: `url(#${markerPrefix}-${edge.status})`,
					stroke: EDGE_COLORS[edge.status],
					strokeLinecap: "round",
					strokeLinejoin: "round",
					strokeWidth: edgeStrokeWidth(edge.status),
					...edgeDashProps(edge.status)
				}),
				/* @__PURE__ */ jsx(EdgeLabel, { edge })
			]
		}, edge.key))]
	});
}
function ProjectionGraph({ children, className, edges, ...props }) {
	const containerRef = useRef(null);
	const markerPrefix = `pj-arrow-${useId().replaceAll(":", "")}`;
	const renderedEdges = useMeasuredGraph(containerRef, edges);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("relative", className),
		"data-slot": "projection-graph",
		ref: containerRef,
		...props,
		children: [/* @__PURE__ */ jsx("div", {
			className: "relative z-20 px-16",
			"data-slot": "projection-graph-content",
			children
		}), /* @__PURE__ */ jsx(EdgeSvgLayer, {
			edges: renderedEdges,
			markerPrefix
		})]
	});
}
function ProjectionNode({ children, className, nodeKey, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("min-w-0", className),
		"data-projection-node": nodeKey,
		"data-slot": "projection-node",
		...props,
		children
	});
}
// src/components/projection-frame.tsx
const ENTITY_BORDER_CLASSES = {
	added: "border-[1.5px] border-[color:var(--added-border)] bg-[var(--added-muted)]/35",
	modified: "border-[1.5px] border-[color:var(--modified-border)] bg-[var(--modified-muted)]/25",
	moved: "border-[1.5px] border-[color:var(--moved-border)] bg-[var(--moved-muted)]/35",
	neutral: "border-[1.5px] border-[color:var(--border-strong)] bg-[var(--surface-raised)]",
	removed: "border-2 border-[color:var(--removed-border)] bg-[var(--removed-muted)]"
};
const ENTITY_HEADER_CLASSES = {
	added: "border-b-[1.5px] border-[color:var(--added-border)]/45 bg-[var(--added-border)]/15",
	modified: "border-b-[1.5px] border-[color:var(--modified-border)]/45 bg-[var(--modified-border)]/14",
	moved: "border-b-[1.5px] border-[color:var(--moved-border)]/45 bg-[var(--moved-border)]/15",
	neutral: "border-b border-[color:var(--border-strong)]/75 bg-[var(--surface-header)]/70",
	removed: "border-b-2 border-[color:var(--removed-border)]/60 bg-[var(--removed-border)]/20"
};
const ENTITY_FOOTER_CLASSES = {
	added: "border-t border-[color:var(--added-border)]/40 bg-[var(--added-muted)] text-[color:var(--added)]",
	modified: "border-t border-[color:var(--modified-border)]/40 bg-[var(--modified-muted)] text-[color:var(--modified)]",
	moved: "border-t border-[color:var(--moved-border)]/40 bg-[var(--moved-muted)] text-[color:var(--moved)]",
	neutral: "border-t border-border bg-[var(--surface-subtle)] text-muted-foreground",
	removed: "border-t border-[color:var(--removed-border)]/40 bg-[var(--removed-muted)] text-[color:var(--removed)]"
};
function ProjectionFrame({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-col overflow-hidden rounded-xl border border-border bg-[var(--surface-canvas)] text-foreground shadow-[var(--shadow-card)]", className),
		"data-slot": "projection-frame",
		...props
	});
}
function ProjectionToolbar({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-[var(--surface-canvas)] px-3 py-2", className),
		"data-slot": "projection-toolbar",
		...props
	});
}
function ProjectionCanvas({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex-1 overflow-auto p-4", className),
		"data-slot": "projection-canvas",
		...props
	});
}
function ProjectionLegend({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: "flex justify-center px-3 pb-3",
		children: /* @__PURE__ */ jsx("div", {
			className: cn("inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-[var(--surface-raised)]/95 px-3 py-1.5 text-xs text-muted-foreground shadow-[var(--shadow-card)]", className),
			"data-slot": "projection-legend",
			...props
		})
	});
}
function EntitySubtitle({ subtitle }) {
	if (subtitle === null) return null;
	return /* @__PURE__ */ jsx("span", {
		className: "font-mono text-[11px] text-muted-foreground",
		children: subtitle
	});
}
function EntityFooter({ footer, status }) {
	if (footer === null || footer === false || footer === "") return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium", ENTITY_FOOTER_CLASSES[status]),
		children: footer
	});
}
function ProjectionEntity({ children, className, footer, headerAction, status = "neutral", subtitle, title, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col overflow-hidden rounded-lg border shadow-[var(--shadow-card)]", ENTITY_BORDER_CLASSES[status], className),
		"data-slot": "projection-entity",
		"data-status": status,
		...props,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center justify-between gap-2 px-3 py-2", ENTITY_HEADER_CLASSES[status]),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex min-w-0 flex-wrap items-baseline gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						className: "truncate text-xs font-bold text-foreground",
						children: title
					}), /* @__PURE__ */ jsx(EntitySubtitle, { subtitle: subtitle ?? null })]
				}), headerAction]
			}),
			children,
			/* @__PURE__ */ jsx(EntityFooter, {
				footer: footer ?? null,
				status
			})
		]
	});
}
// src/components/resizable.tsx
const DEFAULT_SIZE = 50;
const DEFAULT_MIN$1 = 20;
const DEFAULT_MAX$1 = 80;
const DEFAULT_KEY_STEP = 5;
const PERCENT_SCALE = 100;
const ZERO = 0;
const ResizableContext = createContext(null);
function useResizableContext() {
	const ctx = useContext(ResizableContext);
	if (ctx === null) throw new Error("Resizable subcomponents must be rendered inside <Resizable>");
	return ctx;
}
function clampSize(value, minSize, maxSize) {
	if (value < minSize) return minSize;
	if (value > maxSize) return maxSize;
	return Math.round(value);
}
function resolveSize(controlled, uncontrolled) {
	if (typeof controlled === "number") return controlled;
	return uncontrolled;
}
function containerDirectionClass(orientation) {
	if (orientation === "vertical") return "flex-col";
	return "flex-row";
}
function computePointerPercent(options) {
	const { clientX, clientY, orientation, rect } = options;
	if (orientation === "vertical") {
		if (rect.height <= ZERO) return null;
		return (clientY - rect.top) / rect.height * PERCENT_SCALE;
	}
	if (rect.width <= ZERO) return null;
	return (clientX - rect.left) / rect.width * PERCENT_SCALE;
}
function buildSizeStyle(size, style) {
	return {
		...style,
		"--resizable-size": `${String(size)}%`
	};
}
function readPointerNextSize(container, orientation, coords) {
	if (container === null) return null;
	const [clientX, clientY] = coords;
	return computePointerPercent({
		clientX,
		clientY,
		orientation,
		rect: container.getBoundingClientRect()
	});
}
function useResizableController(options) {
	const { controlledValue, defaultSize, maxSize, minSize, onValueChange, orientation } = options;
	const containerRef = useRef(null);
	const [uncontrolled, setUncontrolled] = useState(() => clampSize(defaultSize, minSize, maxSize));
	const [dragging, setDragging] = useState(false);
	const size = clampSize(resolveSize(controlledValue, uncontrolled), minSize, maxSize);
	function setSize(next) {
		const clamped = clampSize(next, minSize, maxSize);
		if (typeof controlledValue !== "number") setUncontrolled(clamped);
		if (onValueChange) onValueChange(clamped);
	}
	function updateFromPointer(clientX, clientY) {
		const percent = readPointerNextSize(containerRef.current, orientation, [clientX, clientY]);
		if (percent !== null) setSize(percent);
	}
	return {
		containerRef,
		ctx: {
			defaultSize: clampSize(defaultSize, minSize, maxSize),
			dragging,
			maxSize,
			minSize,
			orientation,
			setDragging,
			setSize,
			size,
			updateFromPointer
		}
	};
}
function Resizable({ children, className, defaultSize = DEFAULT_SIZE, maxSize = DEFAULT_MAX$1, minSize = DEFAULT_MIN$1, onValueChange, orientation = "horizontal", style, value: controlledValue, ...props }) {
	const { containerRef, ctx } = useResizableController({
		controlledValue,
		defaultSize,
		maxSize,
		minSize,
		onValueChange,
		orientation
	});
	return /* @__PURE__ */ jsx(ResizableContext, {
		value: ctx,
		children: /* @__PURE__ */ jsx("div", {
			className: cn("flex min-h-0 min-w-0", containerDirectionClass(orientation), className),
			"data-dragging": String(ctx.dragging),
			"data-orientation": orientation,
			"data-slot": "resizable",
			ref: containerRef,
			style: buildSizeStyle(ctx.size, style),
			...props,
			children
		})
	});
}
function panelSlotClass(panel) {
	if (panel === "primary") return "shrink-0 basis-[var(--resizable-size)]";
	return "flex-1";
}
function ResizablePanel({ className, panel = "secondary", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-h-0 min-w-0 flex-col", panelSlotClass(panel), className),
		"data-panel": panel,
		"data-slot": "resizable-panel",
		...props
	});
}
function handleLayoutClass(orientation) {
	if (orientation === "vertical") return "h-3 w-full cursor-row-resize flex-row";
	return "w-3 h-auto cursor-col-resize flex-col";
}
function gripShapeClass(orientation) {
	if (orientation === "vertical") return "h-1 w-10";
	return "h-10 w-1";
}
function gripBarClass(orientation, dragging) {
	const shape = gripShapeClass(orientation);
	if (dragging) return cn("rounded-full bg-[var(--lens)] transition-colors", shape);
	return cn("rounded-full bg-border transition-colors group-hover/handle:bg-[var(--border-strong)] group-focus-visible/handle:bg-[var(--lens)]", shape);
}
function directionalKeys(orientation) {
	if (orientation === "vertical") return ["ArrowUp", "ArrowDown"];
	return ["ArrowLeft", "ArrowRight"];
}
function computeNextKeySize(key, ctx, step) {
	const [decKey, incKey] = directionalKeys(ctx.orientation);
	if (key === decKey) return ctx.size - step;
	if (key === incKey) return ctx.size + step;
	if (key === "Home") return ctx.minSize;
	if (key === "End") return ctx.maxSize;
	return null;
}
function captureHandlePointer(event) {
	if (typeof event.currentTarget.setPointerCapture === "function") event.currentTarget.setPointerCapture(event.pointerId);
}
function releaseHandlePointer(event) {
	if (typeof event.currentTarget.releasePointerCapture === "function" && event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
}
function invokeIfDefined(event, handler) {
	if (handler) handler(event);
}
function handlePointerStart(event, ctx, userHandler) {
	event.preventDefault();
	ctx.setDragging(true);
	captureHandlePointer(event);
	ctx.updateFromPointer(event.clientX, event.clientY);
	invokeIfDefined(event, userHandler);
}
function handlePointerDrag(event, ctx, userHandler) {
	if (ctx.dragging) ctx.updateFromPointer(event.clientX, event.clientY);
	invokeIfDefined(event, userHandler);
}
function handlePointerEnd(event, ctx, userHandler) {
	ctx.setDragging(false);
	releaseHandlePointer(event);
	invokeIfDefined(event, userHandler);
}
function handleSeparatorKeyDown(options) {
	const { ctx, event, step, userHandler } = options;
	const next = computeNextKeySize(event.key, ctx, step);
	if (next !== null) {
		event.preventDefault();
		ctx.setSize(next);
	}
	invokeIfDefined(event, userHandler);
}
function handleDoubleClickReset(event, ctx, userHandler) {
	ctx.setSize(ctx.defaultSize);
	invokeIfDefined(event, userHandler);
}
function buildHandleEventProps(ctx, step, props) {
	return {
		onDoubleClick(event) {
			handleDoubleClickReset(event, ctx, props.onDoubleClick);
		},
		onKeyDown(event) {
			handleSeparatorKeyDown({
				ctx,
				event,
				step,
				userHandler: props.onKeyDown
			});
		},
		onPointerCancel(event) {
			handlePointerEnd(event, ctx, props.onPointerCancel);
		},
		onPointerDown(event) {
			handlePointerStart(event, ctx, props.onPointerDown);
		},
		onPointerMove(event) {
			handlePointerDrag(event, ctx, props.onPointerMove);
		},
		onPointerUp(event) {
			handlePointerEnd(event, ctx, props.onPointerUp);
		}
	};
}
function ResizableHandle(rawProps) {
	const { className, onDoubleClick: _dc, onKeyDown: _kd, onPointerCancel: _pc, onPointerDown: _pd, onPointerMove: _pm, onPointerUp: _pu, step = DEFAULT_KEY_STEP, ...rest } = rawProps;
	const ctx = useResizableContext();
	return /* @__PURE__ */ jsx("div", {
		"aria-label": "Resize panels",
		"aria-orientation": ctx.orientation,
		"aria-valuemax": ctx.maxSize,
		"aria-valuemin": ctx.minSize,
		"aria-valuenow": ctx.size,
		className: cn("group/handle flex shrink-0 touch-none items-center justify-center select-none outline-none focus-visible:ring-2 focus-visible:ring-ring", handleLayoutClass(ctx.orientation), className),
		"data-dragging": String(ctx.dragging),
		"data-orientation": ctx.orientation,
		"data-slot": "resizable-handle",
		role: "separator",
		tabIndex: ZERO,
		...rest,
		...buildHandleEventProps(ctx, step, rawProps),
		children: /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: gripBarClass(ctx.orientation, ctx.dragging)
		})
	});
}
// src/components/segmented-control.tsx
const SegmentedContext = createContext(null);
function useSegmentedContext() {
	const ctx = useContext(SegmentedContext);
	if (ctx === null) throw new Error("SegmentedControlItem must be rendered inside <SegmentedControl>");
	return ctx;
}
function itemStateClass(isActive) {
	if (isActive) return "bg-[var(--surface-raised)] text-foreground shadow-[var(--bevel),var(--shadow-card)]";
	return "text-muted-foreground hover:text-foreground";
}
function SegmentedControl({ children, className, onValueChange, value, ...props }) {
	return /* @__PURE__ */ jsx(SegmentedContext, {
		value: {
			onValueChange,
			value
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("inline-flex items-center gap-0.5 rounded-lg border border-border bg-[var(--surface-inset)] p-0.5", className),
			"data-slot": "segmented-control",
			role: "tablist",
			...props,
			children
		})
	});
}
function activeStateAttr(isActive) {
	if (isActive) return "active";
	return "inactive";
}
function SegmentedControlItem({ children, className, onClick, type = "button", value, ...props }) {
	const ctx = useSegmentedContext();
	const isActive = ctx.value === value;
	return /* @__PURE__ */ jsx("button", {
		"aria-selected": isActive,
		className: cn("inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", itemStateClass(isActive), className),
		"data-slot": "segmented-control-item",
		"data-state": activeStateAttr(isActive),
		onClick: (event) => {
			ctx.onValueChange(value);
			if (onClick) onClick(event);
		},
		role: "tab",
		type,
		...props,
		children
	});
}
// src/components/select.tsx
const SELECT_TRIGGER_BASE = "inline-flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-placeholder:text-muted-foreground";
function toUiSdkSelectItem(item) {
	return {
		label: item.label,
		value: item.value,
		...definedProps({ disabled: item.disabled })
	};
}
function resolveSelectValue(items, value) {
	if (value === "" && !items.some((item) => item.value === "")) return null;
	return value;
}
function Select({ "aria-label": ariaLabel, className, disabled, items, onValueChange, placeholder, value }) {
	function handleValueChange(nextValue) {
		if (nextValue !== null) onValueChange(nextValue);
	}
	return /* @__PURE__ */ jsxs(Select$1, {
		items: items.map((item) => toUiSdkSelectItem(item)),
		onValueChange: handleValueChange,
		value: resolveSelectValue(items, value),
		...definedProps({
			disabled,
			placeholder
		}),
		children: [/* @__PURE__ */ jsxs(SelectTrigger, {
			className: cn(SELECT_TRIGGER_BASE, className),
			...definedProps({ "aria-label": ariaLabel }),
			children: [/* @__PURE__ */ jsx(SelectValue, {}), /* @__PURE__ */ jsx(ChevronDown, {
				"aria-hidden": "true",
				className: "size-4 shrink-0 text-muted-foreground"
			})]
		}), /* @__PURE__ */ jsx(SelectContent, {
			className: SELECT_CONTENT_BASE,
			children: items.map((item) => /* @__PURE__ */ jsxs(SelectItem, {
				className: SELECT_ITEM_BASE,
				label: item.label,
				value: item.value,
				...definedProps({ disabled: item.disabled }),
				children: [item.label, /* @__PURE__ */ jsx(SelectItemIndicator, {
					className: "inline-flex items-center text-foreground",
					children: /* @__PURE__ */ jsx(Check, {
						"aria-hidden": "true",
						className: "size-3.5"
					})
				})]
			}, item.value))
		})]
	});
}
// src/components/slider.tsx
const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const DEFAULT_STEP = 1;
const SLIDER_BASE = "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-[var(--surface-raised)] [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-[var(--surface-raised)]";
function Slider({ className, max = DEFAULT_MAX, min = DEFAULT_MIN, onValueChange, step = DEFAULT_STEP, value, ...props }) {
	return /* @__PURE__ */ jsx("input", {
		className: cn(SLIDER_BASE, className),
		"data-slot": "slider",
		max,
		min,
		onChange: (event) => {
			onValueChange(Number(event.target.value));
		},
		step,
		type: "range",
		value,
		...props
	});
}
// src/components/table.tsx
function Table({ className, containerClassName, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("relative w-full overflow-x-auto rounded-lg border border-border bg-card", containerClassName),
		"data-slot": "table-container",
		children: /* @__PURE__ */ jsx("table", {
			className: cn("w-full caption-bottom text-sm", className),
			"data-slot": "table",
			...props
		})
	});
}
function TableHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("thead", {
		className: cn("bg-[var(--surface-header)]/50 [&_tr]:border-b", className),
		"data-slot": "table-header",
		...props
	});
}
function TableBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("tbody", {
		className: cn("[&_tr:last-child]:border-0", className),
		"data-slot": "table-body",
		...props
	});
}
function TableFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("tfoot", {
		className: cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className),
		"data-slot": "table-footer",
		...props
	});
}
function TableRow({ className, ...props }) {
	return /* @__PURE__ */ jsx("tr", {
		className: cn("border-b border-border transition-colors hover:bg-muted/50 data-[state=selected]:bg-accent/60", className),
		"data-slot": "table-row",
		...props
	});
}
function TableHead({ className, ...props }) {
	return /* @__PURE__ */ jsx("th", {
		className: cn("h-9 px-3 text-left align-middle text-xs font-semibold whitespace-nowrap text-muted-foreground", className),
		"data-slot": "table-head",
		...props
	});
}
function TableCell({ className, ...props }) {
	return /* @__PURE__ */ jsx("td", {
		className: cn("px-3 py-2 align-middle text-sm text-foreground", className),
		"data-slot": "table-cell",
		...props
	});
}
function TableCaption({ className, ...props }) {
	return /* @__PURE__ */ jsx("caption", {
		className: cn("py-2 text-xs text-muted-foreground", className),
		"data-slot": "table-caption",
		...props
	});
}
// src/components/tabs.tsx
const TabsContext = createContext(null);
function useTabsContext() {
	const ctx = useContext(TabsContext);
	if (ctx === null) throw new Error("Tabs subcomponents must be rendered inside <Tabs>");
	return ctx;
}
const LIST_VARIANTS = {
	default: "inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-[var(--surface-inset)] p-0.5",
	line: "inline-flex flex-wrap items-center gap-1 border-b border-border bg-transparent"
};
function resolveTabValue(controlled, uncontrolled) {
	if (controlled !== null) return controlled;
	return uncontrolled;
}
function tabTriggerStateClass(isActive) {
	if (isActive) return "bg-[var(--surface-raised)] text-foreground shadow-[var(--bevel),var(--shadow-card)]";
	return "text-muted-foreground hover:text-foreground";
}
function tabStateAttr(isActive) {
	if (isActive) return "active";
	return "inactive";
}
function Tabs({ children, className, defaultValue = "", onValueChange, value: controlledValue, ...props }) {
	const [uncontrolled, setUncontrolled] = useState(defaultValue);
	const controlled = controlledValue ?? null;
	const active = resolveTabValue(controlled, uncontrolled);
	function handleChange(next) {
		if (controlled === null) setUncontrolled(next);
		if (onValueChange) onValueChange(next);
	}
	return /* @__PURE__ */ jsx(TabsContext, {
		value: {
			onValueChange: handleChange,
			value: active
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("flex flex-col gap-3", className),
			"data-slot": "tabs",
			...props,
			children
		})
	});
}
function TabsList({ className, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("w-fit", LIST_VARIANTS[variant], className),
		"data-slot": "tabs-list",
		role: "tablist",
		...props
	});
}
function TabsTrigger({ children, className, onClick, type = "button", value, ...props }) {
	const ctx = useTabsContext();
	const isActive = ctx.value === value;
	return /* @__PURE__ */ jsx("button", {
		"aria-selected": isActive,
		className: cn("inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", tabTriggerStateClass(isActive), className),
		"data-slot": "tabs-trigger",
		"data-state": tabStateAttr(isActive),
		onClick: (event) => {
			ctx.onValueChange(value);
			if (onClick) onClick(event);
		},
		role: "tab",
		type,
		...props,
		children
	});
}
function TabsContent({ children, className, value, ...props }) {
	if (useTabsContext().value !== value) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("outline-none", className),
		"data-slot": "tabs-content",
		role: "tabpanel",
		...props,
		children
	});
}
// src/components/textarea.tsx
const TEXTAREA_BASE = "flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
function Textarea({ className, ...props }) {
	return /* @__PURE__ */ jsx("textarea", {
		className: cn(TEXTAREA_BASE, className),
		"data-slot": "textarea",
		...props
	});
}
// src/lib/theme-storage.ts
const TSTACK_THEME_STORAGE_KEY = "tstack-ui:theme";
const themes = [{
	id: "projections",
	label: "Projections"
}];
const DEFAULT_THEME_ID = "projections";
const DEFAULT_THEME_MODE = "light";
const DEFAULT_STATE = {
	mode: DEFAULT_THEME_MODE,
	theme: DEFAULT_THEME_ID
};
const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";
function isRecord(value) {
	return typeof value === "object" && value !== null;
}
function isValidThemeId(value) {
	return themes.some((entry) => entry.id === value);
}
function isValidThemeMode(value) {
	return value === "light" || value === "dark" || value === "system";
}
function parseJsonObject(raw) {
	try {
		const parsed = JSON.parse(raw);
		if (isRecord(parsed)) return parsed;
		return null;
	} catch {
		return null;
	}
}
function extractStoredState(record) {
	const rawTheme = record["theme"];
	const rawMode = record["mode"];
	if (!isValidThemeId(rawTheme) || !isValidThemeMode(rawMode)) return DEFAULT_STATE;
	return {
		mode: rawMode,
		theme: rawTheme
	};
}
function parseStoredTheme(raw) {
	if (raw === null) return DEFAULT_STATE;
	const trimmed = raw.trim();
	if (trimmed === "") return DEFAULT_STATE;
	const record = parseJsonObject(trimmed);
	if (record === null) return DEFAULT_STATE;
	return extractStoredState(record);
}
function resolveDarkMode(mode, prefersDark) {
	if (mode === "dark") return true;
	if (mode === "light") return false;
	return prefersDark;
}
function readPrefersDark() {
	if (typeof globalThis.matchMedia !== "function") return false;
	return globalThis.matchMedia(DARK_MEDIA_QUERY).matches;
}
function safeLocalStorage() {
	try {
		if ("localStorage" in globalThis) return globalThis.localStorage;
		return null;
	} catch {
		return null;
	}
}
function safeDocument() {
	if ("document" in globalThis) return globalThis.document;
	return null;
}
function readStorageRaw(storage) {
	if (storage === null) return null;
	try {
		return storage.getItem(TSTACK_THEME_STORAGE_KEY);
	} catch {
		return null;
	}
}
function writeStorageState(storage, state) {
	if (storage === null) return;
	try {
		storage.setItem(TSTACK_THEME_STORAGE_KEY, JSON.stringify(state));
	} catch (error) {
		if (!(error instanceof Error)) throw error;
	}
}
function applyDomTheme(doc, state, isDark) {
	if (doc === null) return;
	const root = doc.documentElement;
	root.classList.toggle("dark", isDark);
	if (isDark) root.dataset["theme"] = "dark";
	else delete root.dataset["theme"];
	root.dataset["uiTheme"] = state.theme;
}
function applyStoredTheme(doc, storage) {
	const targetDoc = doc ?? safeDocument();
	const state = parseStoredTheme(readStorageRaw(storage ?? safeLocalStorage()));
	applyDomTheme(targetDoc, state, resolveDarkMode(state.mode, readPrefersDark()));
	return state;
}
// src/lib/theme.ts
const ThemeContext = createContext(null);
function initialThemeState(defaultTheme, defaultMode) {
	const raw = readStorageRaw(safeLocalStorage());
	if (raw === null || raw.trim() === "") return {
		mode: defaultMode,
		theme: defaultTheme
	};
	return parseStoredTheme(raw);
}
function skipDetach() {
	return false;
}
function usePrefersDark() {
	const [prefersDark, setPrefersDark] = useState(readPrefersDark);
	useEffect(() => {
		if (typeof globalThis.matchMedia !== "function") return skipDetach;
		const media = globalThis.matchMedia(DARK_MEDIA_QUERY);
		function onChange(event) {
			setPrefersDark(event.matches);
		}
		media.addEventListener("change", onChange);
		return () => {
			media.removeEventListener("change", onChange);
		};
	}, []);
	return prefersDark;
}
function useCrossTabThemeListener(setState) {
	useEffect(() => {
		function onStorage(event) {
			if (event.key !== "tstack-ui:theme") return;
			setState(parseStoredTheme(event.newValue));
		}
		globalThis.addEventListener("storage", onStorage);
		return () => {
			globalThis.removeEventListener("storage", onStorage);
		};
	}, [setState]);
}
function resolvedModeFromDark(isDark) {
	if (isDark) return "dark";
	return "light";
}
function nextToggledMode(prevMode) {
	if (resolveDarkMode(prevMode, readPrefersDark())) return "light";
	return "dark";
}
function useThemeActions(setState) {
	const updateState = useCallback((updater) => {
		setState((prev) => {
			const next = updater(prev);
			writeStorageState(safeLocalStorage(), next);
			return next;
		});
	}, [setState]);
	const setTheme = useCallback((theme) => {
		updateState((prev) => ({
			mode: prev.mode,
			theme
		}));
	}, [updateState]);
	return {
		setMode: useCallback((mode) => {
			updateState((prev) => ({
				mode,
				theme: prev.theme
			}));
		}, [updateState]),
		setTheme,
		toggleMode: useCallback(() => {
			updateState((prev) => ({
				mode: nextToggledMode(prev.mode),
				theme: prev.theme
			}));
		}, [updateState])
	};
}
function ThemeProvider({ children, defaultMode = DEFAULT_THEME_MODE, defaultTheme = DEFAULT_THEME_ID }) {
	const [state, setState] = useState(() => initialThemeState(defaultTheme, defaultMode));
	const prefersDark = usePrefersDark();
	const isDark = resolveDarkMode(state.mode, prefersDark);
	const resolvedMode = resolvedModeFromDark(isDark);
	const { setMode, setTheme, toggleMode } = useThemeActions(setState);
	useEffect(() => {
		applyDomTheme(safeDocument(), state, isDark);
	}, [isDark, state]);
	useCrossTabThemeListener(setState);
	const value = useMemo(() => ({
		mode: state.mode,
		resolvedMode,
		setMode,
		setTheme,
		theme: state.theme,
		toggleMode
	}), [
		resolvedMode,
		setMode,
		setTheme,
		state.mode,
		state.theme,
		toggleMode
	]);
	return createElement(ThemeContext.Provider, { value }, children);
}
function useTheme() {
	const ctx = useContext(ThemeContext);
	if (ctx === null) throw new Error("useTheme must be used within a ThemeProvider");
	return ctx;
}
// src/components/theme-toggle.tsx
function defaultToggleLabel(isDark) {
	if (isDark) return "Switch to light mode";
	return "Switch to dark mode";
}
function ToggleIcon({ isDark }) {
	if (isDark) return /* @__PURE__ */ jsx(Sun, {
		"aria-hidden": "true",
		className: "size-4"
	});
	return /* @__PURE__ */ jsx(Moon, {
		"aria-hidden": "true",
		className: "size-4"
	});
}
function ThemeToggle({ "aria-label": ariaLabel, className, label, onClick, type = "button", ...props }) {
	const { resolvedMode, toggleMode } = useTheme();
	const isDark = resolvedMode === "dark";
	const resolvedLabel = ariaLabel ?? label ?? defaultToggleLabel(isDark);
	function handleClick(event) {
		toggleMode();
		if (onClick) onClick(event);
	}
	return /* @__PURE__ */ jsx("button", {
		"aria-label": resolvedLabel,
		"aria-pressed": isDark,
		className: cn("inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring", className),
		"data-mode": resolvedMode,
		"data-slot": "theme-toggle",
		onClick: handleClick,
		type,
		...props,
		children: /* @__PURE__ */ jsx(ToggleIcon, { isDark })
	});
}
// src/components/toggle.tsx
const ToggleGroupContext = createContext(null);
const TOGGLE_BASE = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
const TOGGLE_VARIANTS = {
	default: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
	outline: "border border-input bg-transparent text-muted-foreground shadow-xs hover:bg-accent hover:text-foreground"
};
const TOGGLE_SIZES = {
	default: "h-8 px-2.5",
	sm: "h-7 px-2"
};
function pressedClass(pressed) {
	if (pressed) return "bg-accent text-accent-foreground shadow-[var(--bevel)]";
	return "";
}
function pressedDataState(pressed) {
	if (pressed) return "on";
	return "off";
}
function Toggle({ className, onClick, onPressedChange, pressed, size = "default", type = "button", variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("button", {
		"aria-pressed": pressed,
		className: cn(TOGGLE_BASE, TOGGLE_VARIANTS[variant], TOGGLE_SIZES[size], pressedClass(pressed), className),
		"data-slot": "toggle",
		"data-state": pressedDataState(pressed),
		onClick: (event) => {
			onPressedChange(!pressed);
			if (onClick) onClick(event);
		},
		type,
		...props
	});
}
function ToggleGroup({ children, className, onValueChange, size = "default", value, variant = "outline", ...props }) {
	return /* @__PURE__ */ jsx(ToggleGroupContext, {
		value: {
			onValueChange,
			size,
			value,
			variant
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("inline-flex w-fit items-center rounded-md [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none", className),
			"data-slot": "toggle-group",
			role: "group",
			...props,
			children
		})
	});
}
function ToggleGroupItem({ children, className, onClick, type = "button", value, ...props }) {
	const ctx = useContext(ToggleGroupContext);
	if (ctx === null) throw new Error("ToggleGroupItem must be rendered inside <ToggleGroup>");
	const pressed = ctx.value === value;
	return /* @__PURE__ */ jsx("button", {
		"aria-pressed": pressed,
		className: cn(TOGGLE_BASE, TOGGLE_VARIANTS[ctx.variant], TOGGLE_SIZES[ctx.size], pressedClass(pressed), className),
		"data-slot": "toggle-group-item",
		"data-state": pressedDataState(pressed),
		onClick: (event) => {
			ctx.onValueChange(value);
			if (onClick) onClick(event);
		},
		type,
		...props,
		children
	});
}
// src/components/tooltip.tsx
const TooltipContext = createContext(null);
function useTooltipContext() {
	const ctx = useContext(TooltipContext);
	if (ctx === null) throw new Error("Tooltip subcomponents must be rendered inside <Tooltip>");
	return ctx;
}
function Tooltip({ children, className, ...props }) {
	const [open, setOpen] = useState(false);
	const triggerRef = useRef(null);
	const contentRef = useRef(null);
	return /* @__PURE__ */ jsx(TooltipContext, {
		value: {
			contentRef,
			open,
			setOpen,
			triggerRef
		},
		children: /* @__PURE__ */ jsx("span", {
			className: cn("relative inline-flex", className),
			"data-slot": "tooltip",
			...props,
			children
		})
	});
}
function TooltipTrigger({ className, onBlur, onFocus, onMouseEnter, onMouseLeave, ...props }) {
	const { setOpen, triggerRef } = useTooltipContext();
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex", className),
		"data-slot": "tooltip-trigger",
		onBlur: (event) => {
			setOpen(false);
			if (onBlur) onBlur(event);
		},
		onFocus: (event) => {
			setOpen(true);
			if (onFocus) onFocus(event);
		},
		onMouseEnter: (event) => {
			setOpen(true);
			if (onMouseEnter) onMouseEnter(event);
		},
		onMouseLeave: (event) => {
			setOpen(false);
			if (onMouseLeave) onMouseLeave(event);
		},
		ref: triggerRef,
		...props
	});
}
function TooltipContent({ className, side = "top", style, ...props }) {
	const { contentRef, open, triggerRef } = useTooltipContext();
	const { style: floatingStyle, themeScope } = useFloatingPosition({
		align: "center",
		contentRef,
		matchTriggerWidth: false,
		open,
		side,
		triggerRef
	});
	if (!open) return null;
	return /* @__PURE__ */ jsx(FloatingPortal, {
		themeScope,
		children: /* @__PURE__ */ jsx("span", {
			className: cn("pointer-events-none z-50 w-max max-w-xs rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-sm", className),
			"data-slot": "tooltip-content",
			ref: contentRef,
			role: "tooltip",
			style: {
				...floatingStyle,
				...style
			},
			...props
		})
	});
}
// src/components/top-nav.tsx
const NAV_ITEM_BASE = "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";
function navItemStateClass(active) {
	if (active) return "bg-secondary font-semibold text-foreground";
	return "text-muted-foreground hover:bg-accent hover:text-foreground";
}
function navItemCurrentAttr(active) {
	if (active) return { "aria-current": "page" };
	return {};
}
function TopNav({ className, ...props }) {
	return /* @__PURE__ */ jsx("header", {
		className: cn("sticky top-0 z-20 flex w-full shrink-0 flex-col border-b border-border bg-background/95 backdrop-blur-xs", className),
		"data-slot": "top-nav",
		...props
	});
}
function TopNavBar({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-h-12 flex-wrap items-center justify-between gap-3 px-4 py-2 md:px-5", className),
		"data-slot": "top-nav-bar",
		...props
	});
}
function TopNavBrand({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground", className),
		"data-slot": "top-nav-brand",
		...props
	});
}
function TopNavLinks({ className, ...props }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Primary",
		className: cn("flex flex-wrap items-center gap-1", className),
		"data-slot": "top-nav-links",
		...props
	});
}
function TopNavItem({ active = false, className, ...props }) {
	return /* @__PURE__ */ jsx("a", {
		className: cn(NAV_ITEM_BASE, navItemStateClass(active), className),
		"data-active": String(active),
		"data-slot": "top-nav-item",
		...navItemCurrentAttr(active),
		...props
	});
}
function TopNavActions({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-wrap items-center gap-2", className),
		"data-slot": "top-nav-actions",
		...props
	});
}
function TopNavSubBar({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[var(--surface-subtle)] px-4 py-1.5 md:px-5", className),
		"data-slot": "top-nav-sub-bar",
		...props
	});
}
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertAction, AlertDescription, AlertTitle, Badge, Breadcrumb, BreadcrumbButton, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, DeltaCounters, Dialog, DiffBadge, Dropdown, DropdownContent, DropdownEmpty, DropdownItem, DropdownLabel, DropdownSearch, DropdownSeparator, DropdownTrigger, EmptyState, EmptyStateAction, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle, EvidenceCard, EvidenceGallery, ExpandableCard, ExpandableCardActions, ExpandableCardContent, ExpandableCardHeader, ExpandableCardTrigger, Input, Label, MultiSelect, Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger, ProjectionCanvas, ProjectionChangeList, ProjectionDiffPopover, ProjectionEntity, ProjectionFrame, ProjectionGraph, ProjectionLegend, ProjectionNode, ProjectionToolbar, Resizable, ResizableHandle, ResizablePanel, SearchInput, SegmentedControl, SegmentedControlItem, Select, Separator, Slider, TSTACK_THEME_STORAGE_KEY, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger, Textarea, ThemeProvider, ThemeToggle, Toggle, ToggleGroup, ToggleGroupItem, Tooltip, TooltipContent, TooltipTrigger, TopNav, TopNavActions, TopNavBar, TopNavBrand, TopNavItem, TopNavLinks, TopNavSubBar, applyStoredTheme, cn, parseStoredTheme, resolveDarkMode, themes, useTheme };
