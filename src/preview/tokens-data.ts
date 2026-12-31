interface TokenSwatch {
  readonly cssVar: string;
  readonly darkHex: string;
  readonly lightHex: string;
  readonly role: string;
}

const SURFACE_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--canvas", darkHex: "#181816", lightHex: "#efeee9", role: "Canvas / --color-background" },
  { cssVar: "--rail", darkHex: "#1e1d1b", lightHex: "#f7f6f2", role: "Rail / --color-muted" },
  { cssVar: "--surface", darkHex: "#262522", lightHex: "#ffffff", role: "Card & Popover / --color-card" },
  { cssVar: "--surface-subtle", darkHex: "#21201d", lightHex: "#fbfbf9", role: "Subtle panel surface" },
  { cssVar: "--pill-active", darkHex: "#32302b", lightHex: "#eae8e2", role: "Accent & Secondary pill" },
  { cssVar: "--color-primary", darkHex: "#f1efea", lightHex: "#1c1b18", role: "Primary action fill" },
];

const INK_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--ink", darkHex: "#f1efea", lightHex: "#1c1b18", role: "Primary text / --color-foreground" },
  { cssVar: "--ink-2", darkHex: "#beb9af", lightHex: "#55534d", role: "Muted text / --color-muted-foreground" },
  { cssVar: "--ink-3", darkHex: "#8f8b82", lightHex: "#848178", role: "Subtle labels & hints" },
  { cssVar: "--edge-muted", darkHex: "#7c786f", lightHex: "#939086", role: "Graph & muted strokes" },
];

const BORDER_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--border", darkHex: "#35332e", lightHex: "#d8d6cf", role: "Default hairline / --color-border" },
  { cssVar: "--border-strong", darkHex: "#4a4740", lightHex: "#c5c2b9", role: "Input stroke / --color-input" },
  { cssVar: "--color-ring", darkHex: "#60a5fa", lightHex: "#1d4ed8", role: "Keyboard focus ring" },
];

const SEMANTIC_TOKENS: readonly TokenSwatch[] = [
  { cssVar: "--green", darkHex: "#4ade80", lightHex: "#15803d", role: "Success foreground" },
  { cssVar: "--green-bg", darkHex: "#16291d", lightHex: "#eef8f1", role: "Success soft surface" },
  { cssVar: "--amber", darkHex: "#fbbf24", lightHex: "#b45309", role: "Warning foreground" },
  { cssVar: "--amber-bg", darkHex: "#2b2313", lightHex: "#fffbeb", role: "Warning soft surface" },
  { cssVar: "--blue", darkHex: "#60a5fa", lightHex: "#1d4ed8", role: "Info foreground" },
  { cssVar: "--blue-bg", darkHex: "#172338", lightHex: "#eff6ff", role: "Info soft surface" },
  { cssVar: "--red", darkHex: "#f87171", lightHex: "#b91c1c", role: "Destructive foreground" },
  { cssVar: "--red-bg", darkHex: "#2d1818", lightHex: "#fef2f2", role: "Destructive soft surface" },
];

export { BORDER_TOKENS, INK_TOKENS, SEMANTIC_TOKENS, SURFACE_TOKENS };
export type { TokenSwatch };
