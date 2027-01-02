import { expect, it } from "vitest";
import { JsonMockupRenderer } from "../src/preview/mockups/json-renderer.tsx";
import { PRIMITIVE_USAGE } from "../src/preview/usage-snippets.ts";
import { ThemeProvider } from "../src/index.ts";
import { parseMockupJson } from "../src/preview/mockups/json-parser.ts";
import { renderIntoDom } from "./components-harness.tsx";

const EXPECTED_SNIPPET_COUNT = 20;

function validateAndRenderAllSnippets(): readonly [number, readonly string[]] {
  const entries = Object.entries(PRIMITIVE_USAGE);
  const failures: string[] = [];

  for (const [key, snippet] of entries) {
    const parsed = parseMockupJson(snippet.json);
    if (parsed.ok) {
      const rendered = renderIntoDom(
        <ThemeProvider>
          <JsonMockupRenderer spec={parsed.spec} />
        </ThemeProvider>,
      );
      rendered.unmount();
    } else {
      failures.push(`${key}: ${parsed.error}`);
    }
  }
  return [entries.length, failures];
}

it("parses and renders every primitive Storybook JSON usage snippet cleanly", { timeout: 10_000 }, () => {
  expect.hasAssertions();

  expect(validateAndRenderAllSnippets()).toStrictEqual([EXPECTED_SNIPPET_COUNT, []]);
});
