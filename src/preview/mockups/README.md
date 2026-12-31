# Mockups & Prototype Studio

A lightweight Figma-style workspace built directly on `tstack-ui-kit` so humans and agents can rapidly prototype screens and inspect them across Desktop (`100%`), Tablet (`768px`), and Mobile (`390px`) viewports in both light and dark themes.

## Adding a new prototype (human or agent)

1. Create `src/preview/mockups/<slug>.tsx` importing components from `../../index.ts`.
2. Register `{ id, title, app, status, description, component }` in `src/preview/mockups/registry.ts`.
3. Open `pnpm dev` (or `/ui-kit#mockups` in Dynamic Fabric) to interact with it live.
