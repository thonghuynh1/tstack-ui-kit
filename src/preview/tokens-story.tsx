import { BORDER_TOKENS, INK_TOKENS, SEMANTIC_TOKENS, SURFACE_TOKENS } from "./tokens-data.ts";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  TSTACK_THEME_STORAGE_KEY,
  themes,
  useTheme,
} from "../index.ts";
import type { ButtonVariant, ThemeMode } from "../index.ts";
import type { JSX } from "react";
import type { TokenSwatch } from "./tokens-data.ts";

const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "system"];

function modeButtonVariant(isActive: boolean): ButtonVariant {
  if (isActive) {
    return "default";
  }
  return "outline";
}

function SwatchCard({ swatch }: { readonly swatch: TokenSwatch }): JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-md border border-border bg-card p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="size-9 shrink-0 rounded-md border border-border"
          style={{ backgroundColor: `var(${swatch.cssVar})` }}
        />
        <div className="flex min-w-0 flex-col">
          <code className="truncate text-xs font-semibold text-foreground">{swatch.cssVar}</code>
          <span className="truncate text-xs text-muted-foreground">{swatch.role}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge className="font-mono text-[11px]" variant="outline">
          L {swatch.lightHex}
        </Badge>
        <Badge className="font-mono text-[11px]" variant="secondary">
          D {swatch.darkHex}
        </Badge>
      </div>
    </div>
  );
}

function TokenGroupCard({
  description,
  title,
  tokens,
}: {
  readonly description: string;
  readonly title: string;
  readonly tokens: readonly TokenSwatch[];
}): JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tokens.map((swatch) => (
          <SwatchCard key={swatch.cssVar} swatch={swatch} />
        ))}
      </CardContent>
    </Card>
  );
}

function comparisonScope(dark: boolean): { readonly scopeClass: string; readonly themeAttr: string } {
  if (dark) {
    return { scopeClass: "dark", themeAttr: "dark" };
  }
  return { scopeClass: "", themeAttr: "light" };
}

function ThemeComparisonCard({ dark, label }: { readonly dark: boolean; readonly label: string }): JSX.Element {
  const { scopeClass, themeAttr } = comparisonScope(dark);
  return (
    <div
      className={`rounded-lg border border-border bg-background p-4 text-foreground ${scopeClass}`}
      data-theme={themeAttr}
    >
      <div className="flex flex-col gap-3 rounded-md border border-border bg-card p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          <Badge variant="success">Synced</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Warm paper and stone contrast across canvas, card, muted ink, and semantic accents.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Primary</Button>
          <Button size="sm" variant="outline">
            Outline
          </Button>
          <Badge variant="warning">Pending</Badge>
        </div>
      </div>
    </div>
  );
}

function TokensStory(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <TokenGroupCard
        description="Warm paper/stone canvas, rail, card, and action fills."
        title="Surface & Canvas Tokens"
        tokens={SURFACE_TOKENS}
      />
      <TokenGroupCard
        description="Text hierarchy and muted graph/stroke ink tokens."
        title="Ink & Typography Tokens"
        tokens={INK_TOKENS}
      />
      <TokenGroupCard
        description="Hairline borders, form strokes, and keyboard focus rings."
        title="Border & Focus Tokens"
        tokens={BORDER_TOKENS}
      />
      <TokenGroupCard
        description="Status foreground and soft tint surfaces for success, warning, info, and danger."
        title="Semantic Status Tokens"
        tokens={SEMANTIC_TOKENS}
      />
    </div>
  );
}

function ThemeSection(): JSX.Element {
  const { mode, resolvedMode, setMode, theme } = useTheme();
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Theme Engine</CardTitle>
          <CardDescription>
            Persists to localStorage[&quot;{TSTACK_THEME_STORAGE_KEY}&quot;] and syncs across same-origin iframes.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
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
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Badge variant="info">theme: {theme}</Badge>
              <Badge variant="outline">mode: {mode}</Badge>
              <Badge variant="secondary">resolved: {resolvedMode}</Badge>
              <Badge variant="outline">registered: {String(themes.length)}</Badge>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ThemeComparisonCard dark={false} label="Projections — Light" />
            <ThemeComparisonCard dark={true} label="Projections — Dark" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export { ThemeSection, TokensStory };
