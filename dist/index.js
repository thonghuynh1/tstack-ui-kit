import { twMerge } from "tailwind-merge";
import { jsx, jsxs } from "react/jsx-runtime";
import { Dialog as Dialog$1, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { Combobox, ComboboxChip, ComboboxChipRemove, ComboboxChips, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, ComboboxTrigger, ComboboxValue } from "@ui-sdk/react/combobox";
import { Select as Select$1, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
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
// src/components/badge.tsx
const BADGE_BASE = "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";
const BADGE_VARIANTS = {
	default: "border-transparent bg-primary text-primary-foreground",
	destructive: "border-[color:var(--red-border)] bg-[color:var(--red-bg)] text-[color:var(--red)]",
	info: "border-[color:var(--blue-border)] bg-[color:var(--blue-bg)] text-[color:var(--blue)]",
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
// src/lib/props.ts
function definedProps(props, absent) {
	const result = {};
	for (const [key, value] of Object.entries(props)) if (value !== absent) Reflect.set(result, key, value);
	return result;
}
// src/components/dialog.tsx
const DIALOG_BACKDROP_BASE = "fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";
const DIALOG_CONTENT_BASE = "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";
function DialogFooter({ footer = null }) {
	if (footer === null || footer === false) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "mt-5 flex items-center justify-end gap-2 border-t border-border pt-4",
		"data-slot": "dialog-footer",
		children: footer
	});
}
function DialogBodyDescription({ description = "" }) {
	if (description === "") return null;
	return /* @__PURE__ */ jsx(DialogDescription, {
		className: "text-sm text-muted-foreground",
		children: description
	});
}
function Dialog({ children, className, description, footer, onOpenChange, open, title }) {
	return /* @__PURE__ */ jsxs(Dialog$1, {
		onOpenChange,
		open,
		children: [/* @__PURE__ */ jsx(DialogBackdrop, { className: DIALOG_BACKDROP_BASE }), /* @__PURE__ */ jsxs(DialogContent, {
			className: cn(DIALOG_CONTENT_BASE, className),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-start justify-between gap-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col gap-1",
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
					className: "mt-4",
					children
				}),
				/* @__PURE__ */ jsx(DialogFooter, { ...definedProps({ footer }) })
			]
		})]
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
// src/components/select-styles.ts
const SELECT_CONTENT_BASE = "z-50 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-[var(--shadow-float)] outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0";
const SELECT_ITEM_BASE = "relative flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:pointer-events-none data-disabled:opacity-50";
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
export { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Dialog, Input, MultiSelect, Select, TSTACK_THEME_STORAGE_KEY, Textarea, ThemeProvider, ThemeToggle, applyStoredTheme, cn, parseStoredTheme, resolveDarkMode, themes, useTheme };
