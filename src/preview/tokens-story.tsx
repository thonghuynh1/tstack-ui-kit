import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  TSTACK_THEME_STORAGE_KEY,
  useTheme,
} from "../index.ts";
import type { ButtonVariant, ThemeMode } from "../index.ts";
import type { JSX } from "react";

const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

function modeButtonVariant(isActive: boolean): ButtonVariant {
  if (isActive) {
    return "default";
  }
  return "outline";
}

interface TokenSwatch {
  readonly className: string;
  readonly darkHex: string;
  readonly lightHex: string;
  readonly name: string;
  readonly role: string;
}

const SURFACE_TOKENS: readonly TokenSwatch[] = [
  { className: "bg-background", darkHex: "#181816", lightHex: "#efeee9", name: "--color-background", role: "Canvas" },
  { className: "bg-card", darkHex: "#262522", lightHex: "#ffffff", name: "--color-card", role: "Card surface" },
  { className: "bg-muted", darkHex: "#1e1d1b", lightHex: "#f7f6f2", name: "--color-muted", role: "Rail / subtle" },
  { className: "bg-accent", darkHex: "#2f2e2a", lightHex: "#eae8e1", name: "--color-accent", role: "Hover / active" },
  { className: "bg-primary", darkHex: "#f1efea", lightHex: "#1c1b18", name: "--color-primary", role: "Primary action" },
  { className: "bg-destructive", darkHex: "#ef4444", lightHex: "#dc2626", name: "--color-destructive", role: "Danger" },
];

const BORDER_TOKENS: readonly TokenSwatch[] = [
  { className: "bg-border", darkHex: "#35332e", lightHex: "#d8d6cf", name: "--color-border", role: "Default border" },
  { className: "bg-input", darkHex: "#44413a", lightHex: "#c9c6bd", name: "--color-input", role: "Input border" },
  { className: "bg-ring", darkHex: "#8c877c", lightHex: "#6f6c64", name: "--color-ring", role: "Focus ring" },
];

function SwatchRow({ swatch }: { readonly swatch: TokenSwatch }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-card p-2.5">
      <div className="flex items-center gap-3">
        <span className={`size-8 shrink-0 rounded-md border border-border ${swatch.className}`} />
        <div className="flex flex-col">
          <code className="text-xs font-medium text-foreground">{swatch.name}</code>
          <span className="text-xs text-muted-foreground">{swatch.role}</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Badge variant="outline">L {swatch.lightHex}</Badge>
        <Badge variant="secondary">D {swatch.darkHex}</Badge>
      </div>
    </div>
  );
}

function TokensStory(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Surface &amp; Action Tokens</CardTitle>
          <CardDescription>
            Projections warm paper/stone palette mapped to Tailwind v4 semantic utilities.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5 md:grid-cols-2">
          {SURFACE_TOKENS.map((swatch) => (
            <SwatchRow key={swatch.name} swatch={swatch} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Border &amp; Focus Tokens</CardTitle>
          <CardDescription>Hairline borders, form strokes, and keyboard focus rings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5 md:grid-cols-3">
          {BORDER_TOKENS.map((swatch) => (
            <SwatchRow key={swatch.name} swatch={swatch} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ThemeSection(): JSX.Element {
  const { mode, resolvedMode, setMode, theme } = useTheme();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme Engine</CardTitle>
        <CardDescription>
          Persists to localStorage[&quot;{TSTACK_THEME_STORAGE_KEY}&quot;] and syncs across same-origin iframes.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {THEME_MODES.map((candidate) => (
            <Button
              key={candidate}
              onClick={() => {
                setMode(candidate);
              }}
              size="sm"
              variant={modeButtonVariant(mode === candidate)}
            >
              {candidate}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="info">theme: {theme}</Badge>
          <Badge variant="outline">mode: {mode}</Badge>
          <Badge variant="secondary">resolved: {resolvedMode}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export { ThemeSection, TokensStory };
