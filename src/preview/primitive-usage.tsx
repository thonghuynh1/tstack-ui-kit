import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../index.ts";
import type { JSX } from "react";
import { PRIMITIVE_USAGE } from "./usage-snippets.ts";
import type { UsageSnippet } from "./usage-snippets-a.ts";
import { useState } from "react";

const COPY_TASKS = new WeakSet<Promise<void>>();
const EMPTY_LEN = 0;

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    const { clipboard } = globalThis.navigator;
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function copySnippet(text: string, onResult: (msg: string) => void): void {
  async function run(): Promise<void> {
    const ok = await writeToClipboard(text);
    if (ok) {
      onResult("Copied");
    } else {
      onResult("Copy blocked");
    }
  }
  COPY_TASKS.add(run());
}

function CopiedBadge({ status }: { readonly status: string }): JSX.Element | null {
  if (status.length === EMPTY_LEN) {
    return null;
  }
  return <Badge variant="info">{status}</Badge>;
}

function selectSnippetCode(snippet: UsageSnippet, tab: string): string {
  if (tab === "json") {
    return snippet.json;
  }
  return snippet.tsx;
}

function UsageTabsBody({
  onTabChange,
  snippet,
  tab,
}: {
  readonly onTabChange: (next: string) => void;
  readonly snippet: UsageSnippet;
  readonly tab: string;
}): JSX.Element {
  return (
    <Tabs onValueChange={onTabChange} value={tab}>
      <TabsList>
        <TabsTrigger value="tsx">React / TSX</TabsTrigger>
        <TabsTrigger value="json">JSON Spec (v1.0)</TabsTrigger>
      </TabsList>
      <TabsContent value="tsx">
        <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-[var(--surface-inset)] p-3 font-mono text-xs text-foreground">
          {snippet.tsx}
        </pre>
      </TabsContent>
      <TabsContent value="json">
        <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-[var(--surface-inset)] p-3 font-mono text-xs text-foreground">
          {snippet.json}
        </pre>
      </TabsContent>
    </Tabs>
  );
}

function PrimitiveUsage({ storyKey }: { readonly storyKey: string }): JSX.Element | null {
  const snippet = PRIMITIVE_USAGE[storyKey];
  const [tab, setTab] = useState("tsx");
  const [copied, setCopied] = useState("");

  if (!snippet) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-sm">How to use — {snippet.title}</CardTitle>
        <div className="flex items-center gap-2">
          <CopiedBadge status={copied} />
          <Button
            onClick={() => {
              copySnippet(selectSnippetCode(snippet, tab), setCopied);
            }}
            size="sm"
            variant="outline"
          >
            Copy {tab.toUpperCase()}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <UsageTabsBody
          onTabChange={(next) => {
            setTab(next);
            setCopied("");
          }}
          snippet={snippet}
          tab={tab}
        />
      </CardContent>
    </Card>
  );
}

export { PrimitiveUsage };
