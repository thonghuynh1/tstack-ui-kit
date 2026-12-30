# Coding standards

The judgement calls that no check makes. Everything mechanical is a step of `pnpm check`; decisions are in [adr/](adr/).

## Checks

- Never loosen a lint rule, a seam rule, a `tsconfig.json` flag or a test to get the check green. Fix the code, or change the rule in its own commit and say why. A rule turned off or loosened gets its entry, with the reason, in [lint-opt-outs.md](lint-opt-outs.md).

## Modules

- A module is one idea of the domain, named with the domain's word for it. Its `index.ts` exports what callers need and nothing else.
- Data from outside the program (files, the network, the environment, user input) is parsed into a typed value at the edge that reads it. Code past that edge trusts its types.
- An ID is a branded type, not a bare `string` or `number` (`local/branded-ids`), so two kinds of ID can't be swapped.

## Names

- Name things with plain words a newcomer understands. Don't coin a word to save typing, and don't use two words for one thing.
- Name tests as behaviour ("refuses a blank title, and saves nothing"), not as functions.

## Tests

- Write the failing test first, then the code.
- A test drives a module through its entry point, the way a caller does, and checks what the caller sees. It must keep passing through a refactor that doesn't change behaviour.
- A test waits on a state the caller sees, never on a duration, and never gets a longer timeout or a retry to pass.

## Comments

- No comments (`local/no-comments`). A name or a smaller function says what the code does; a decision goes in an ADR.
