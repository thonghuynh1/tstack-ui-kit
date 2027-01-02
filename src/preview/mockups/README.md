# Mockups Studio (Single-File JSON Specs + Fabric Sync)

Every mockup lives as **one `.json` file** under `src/preview/mockups/specs/<slug>.json`, storing both the active spec and its full revision history (`{ current, history }`) — no duplicate `.tsx` mockup files and no `v1`/`v2`/`v3` file explosion.

## Workflow (Local Dev & Web Fabric)

1. **Auto-discovery:** Vite loads all `specs/*.json` automatically via `import.meta.glob` and validates each with `parseMockupSpec`.
2. **Versioned in-place:** Clicking **Save vN** snapshots the previous revision into `history` inside the same mockup record; the top-bar version dropdown lets you switch between revisions without opening the JSON editor.
3. **Zero-pull Fabric API contract** (shared by both local Vite dev middleware and Fabric web backend):
   - `GET ./api/mockups` -> `{ items: [{ slug }] }`
   - `GET ./api/mockups/:slug` -> `{ current, history }` (or `{ body, history }`)
   - `PUT ./api/mockups/:slug` -> persists `{ app, body, current, history, revision, status, title }`
   - `DELETE ./api/mockups/:slug` -> removes the mockup
4. **Transfer to real production code:** Click **Copy React TSX** to generate ready-to-paste `tstack-ui-kit` JSX with `useState` hooks and all `className` overrides preserved, or use **Export .json** / **Import .json** to share specs anywhere.
5. **Hot-swap live on local Fabric:** Run `pnpm run fabric:publish` to rebuild `dist-preview` and hot-swap `/ui-kit` (UI + Mockups API) on `http://127.0.0.1:8790` (supports `--url <base>` and `--oidc`).
