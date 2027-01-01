interface TokenSwatch {
  readonly cssVar: string;
  readonly darkHex: string;
  readonly lightHex: string;
  readonly role: string;
}

const SURFACE_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--rail", darkHex: "#19191b", lightHex: "#f9f8f5", role: "Outer header & sidebar rail" },
  { cssVar: "--surface-canvas", darkHex: "#0f1012", lightHex: "#efeee9", role: "Warm-paper projection canvas" },
  { cssVar: "--surface-raised", darkHex: "#1c1d20", lightHex: "#fdfcfa", role: "Raised cards, nodes & pills" },
  { cssVar: "--surface-header", darkHex: "#26272b", lightHex: "#e6e5df", role: "Entity & section header band" },
  { cssVar: "--surface-inset", darkHex: "#131416", lightHex: "#f1f0eb", role: "Segmented control track" },
  { cssVar: "--pill-active", darkHex: "#2c2d31", lightHex: "#eceae3", role: "Active sidebar & chip fill" },
];

const INK_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--ink", darkHex: "#f3f2ed", lightHex: "#1f1e1c", role: "Primary text & headings" },
  { cssVar: "--ink-2", darkHex: "#b9b7b0", lightHex: "#57554f", role: "Secondary subtitles & labels" },
  { cssVar: "--ink-3", darkHex: "#8a8882", lightHex: "#848178", role: "Line numbers & hints" },
  { cssVar: "--edge-muted", darkHex: "#7c786f", lightHex: "#939086", role: "Graph connectors & ticks" },
];

const BORDER_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--border", darkHex: "#313236", lightHex: "#dfddd6", role: "Hairline card & panel divider" },
  { cssVar: "--border-strong", darkHex: "#494a50", lightHex: "#c5c2b9", role: "Input & interactive control border" },
  { cssVar: "--lens", darkHex: "#67b7d6", lightHex: "#2b7a9b", role: "Projections lens & focus ring" },
];

const SEMANTIC_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--added", darkHex: "#4ade80", lightHex: "#15803d", role: "Added node / declaration text" },
  { cssVar: "--added-muted", darkHex: "#172e1e", lightHex: "#e0f7e4", role: "Added diff row & banner fill" },
  { cssVar: "--modified", darkHex: "#fbbf24", lightHex: "#b07415", role: "Modified / warning ink" },
  { cssVar: "--modified-muted", darkHex: "#312512", lightHex: "#ffecd8", role: "Modified diff banner fill" },
  { cssVar: "--removed", darkHex: "#f87171", lightHex: "#b91c1c", role: "Removed / breaking ink" },
  { cssVar: "--removed-muted", darkHex: "#331919", lightHex: "#ffe8e4", role: "Removed dashed box & row fill" },
  { cssVar: "--moved", darkHex: "#c4b5fd", lightHex: "#6d28d9", role: "Moved / relocated entity ink" },
  { cssVar: "--moved-muted", darkHex: "#271f3b", lightHex: "#f1ecff", role: "Moved diff highlight fill" },
];

export { BORDER_TOKENS, INK_TOKENS, SEMANTIC_TOKENS, SURFACE_TOKENS };
export type { TokenSwatch };
