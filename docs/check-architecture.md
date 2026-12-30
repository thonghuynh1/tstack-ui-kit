# Check and test architecture

This repository separates fast worker verification, full slice verification (`indicate`), and merge verification into three tiers behind one `pnpm check` entry point.

## Three tiers behind `pnpm check`

1. **Tier 1 (`pnpm check`, worker and edit-loop gate):**
   - Static checks (`lint`, `types`, `seams`, `api`, `knip`, `format`, `canaries`, and `web`) run in parallel using local binaries from `node_modules/.bin`. They catch cross-module type, import, seam, and unused-export breakage in seconds.
   - Unit tests run through `scripts/test-scope.ts --unit` without V8 `--coverage`, selecting only directly edited `*.test.ts` files and unit tests inside directly touched `app/modules/<name>/tests/` (or matching `scripts/tests/` / `lint/` tests). No transitive `vitest related` fan-out and no branch-wide escalation happen in Tier 1.
   - Simulation tests run through `scripts/test-scope.ts --sim` with the `smoke` profile (`DST_PROFILE=smoke`, `DST_NO_SHRINK=1`, 15s timeout), selecting only directly edited `*.sim.ts` files and `.sim.ts` files inside directly touched modules.
   - Diff base priority is `--base <ref>`, then `TSTACK_CHECK_BASE` (injected by `tstack` from the worker's assignment base), then dirty working tree files, then `HEAD~1`.
2. **Tier 2 (`pnpm check --all`, `indicate` slice gate):**
   - Runs all static checks, full unit tests with V8 `--coverage`, and full deep DST (`DST_PROFILE=deep`) serialized behind the host heavy-run lock (`scripts/resource-budget.ts`).
   - On a clean `HEAD` pass, stamps `node_modules/.cache/full-pass-sha` (plus `test-pass-sha` and `sim-pass-sha`).
3. **Tier 3 (`pnpm check --merge` and `pre-push` on `main`):**
   - If clean `HEAD` matches `full-pass-sha`, exits `0` immediately without re-running work `indicate` already proved.
   - If `HEAD` moved (for example a merge commit or new commit), runs the full `--all` suite under the host heavy-run lock and blocks merge/push on failure.

During active DST debugging, use `pnpm dst smoke [file]`, `pnpm dst replay <file> --seed=<n>`, `pnpm dst changed`, or `pnpm dst deep [file] [--trace=<path>] [--json=<path>]`. Vitest concurrency is sized from live `os.freemem()` via `scripts/resource-budget.ts` (overridable with `TEST_WORKERS`).

## Why `.tstack/checks.json` runs one command

When `tstack` orchestrates worker agents, its check-gate runs every command in `required` plus a test runner when `tests.required` is `true`. Because `pnpm check` already runs static checks, direct-module unit tests, and direct-module smoke DST, `.tstack/checks.json` lists only `pnpm check` in `required` and sets `tests.required` to `false`.

`tstack`'s `worker.ts run-check` passes `TSTACK_CHECK_BASE` from the worker's observed assignment base and records check proof against a clean `HEAD` commit. Commit changes before running `pnpm check`.

## Why `app/modules/testing` must stay pure

Two `dependency-cruiser` rules in `.dependency-cruiser.mjs` keep test startup fast and module boundaries clean:

- `testing-is-pure` forbids `app/modules/testing/` from importing any other module under `app/modules/`.
- `testing-entry-only-from-tests` restricts `app/modules/<name>/testing.ts` so only `tests/` folders and sibling `testing.ts` files can import module-owned fakes.

Put generic, domain-free helpers in `app/modules/testing/`. Put domain fakes and fixtures in `app/modules/<name>/testing.ts`.

## How SHA caching stays safe

Checks cache per-step passes by **content-addressed input hashes** in `<git-common-dir>/check-cache/` (`scripts/check-cache.ts`, bounded to 64 recent hashes per step and shared across worktrees), while legacy `node_modules/.cache/*-pass-sha` stamps continue tracking `last-green-sha` commit ancestry:

- Every step hash includes the schema version, `process.version`, `package.json`, `pnpm-lock.yaml`, and check harness scripts (`scripts/check.ts`, `scripts/check-cache.ts`, `scripts/sim-stamp.ts`, `scripts/test-scope.ts`) plus Git blob SHAs (and dirty working-tree file hashes when modified) for its input bucket.
- **Fail-closed non-code allowlist:** `.scratch/` and `.verification-evidence/` are skipped completely; `docs/` and `*.md`/`*.mdx`/`*.txt` (excluding executable contracts like `api/*.api.md`) are excluded from `code` so doc/scratch commits keep `lint`, `types`, `seams`, `api`, `knip`, `canaries`, `web`, `tests:full`, and `sim:full` cached while still running `format` on real doc edits.
- **Scoped heavy static buckets:** `canaries` hashes only lint/canary configs and scripts; `web` hashes `src/`, web configs, and non-test/non-server module code.
- **Per-file / per-module test & sim caching (`scripts/test-cache.ts` + `scripts/test-cache-runner.ts`):** Walks each test/sim file's static import closure (expanding imported modules fail-closed), salts with `process.version` + `process.platform`, and stores passed file hashes in `<git-common-dir>/check-cache/{unit,sim}-files.json`. Uses Vitest JSON reporting to record passing files even on partial suite failures so retries only re-run failed files. (Repos with repo-wide coverage thresholds keep global `--coverage` runs unsplit while still caching `sim` and non-coverage unit runs per file.)
- **Strict tier separation:** `tests:scoped` and `sim:scoped` can only satisfy Tier 1 (`pnpm check`). Tier 2 (`pnpm check --all`) and Tier 3 (`pnpm check --merge` / `pre-push`) accept only `tests:full` and `sim:full`. Pass `--no-cache` to bypass cache reads.
- `scripts/artifact-freshness.ts` accepts `codeHash` alongside `headSha` so committing post-verification docs does not falsely mark verified reports stale while any code change still flags `STALE`.

## Verification and coordination mental model

Every repository built from this template follows these operating habits:

1. **Name where every check stops:** Never claim "100% verified." State the boundary of each check and distinguish **`MUST-CLOSE`** seams (changed behavior or safety/security/data-loss invariants — must be closed or human-waived) from **`ACCEPTABLE-STOP`** assumptions (out-of-scope runtime/external assumptions).
2. **Every guard proves it catches a planted fault:** New lint/seam rules ship with a unit test in `lint/tests/` and a canary in `lint/canary/` (`pnpm canaries`). New DST invariants ship with a mutant or planted control.
3. **Stamp evidence with `headSha` + `codeHash`:** Verification receipts are checked mechanically via `scripts/artifact-freshness.ts` so code drift flags `STALE` while post-verification doc commits stay fresh.
4. **Windows-safe temp cleanup:** Recursive directory cleanup in tests/sims uses `removeTempDirSync` (`scripts/temp-dir.ts`, `maxRetries >= 20`, `retryDelay >= 100`), enforced by `local/no-raw-rm-sync`.
5. **Cooperative expiring file claims:** Parallel sessions on one host declare target files via `pnpm claim acquire <id> --files <paths>` (2h TTL in `<git-common-dir>/agent-claims/`). Overlapping files hard-block (`CONFLICT`); disjoint files in the same working directory warn (`WORKTREE_WARNING`) and proceed. Append shared index/journal entries only right before merging to `main`.
6. **Honest handoffs and Priority-1 safety:** Any handoff names what remains `Unverified:`, and the Priority-1 Security/Secrets/PII Stop-Rule at line 1 of `AGENTS.md` overrides every other instruction.
