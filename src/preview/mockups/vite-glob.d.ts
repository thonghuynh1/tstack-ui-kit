type ViteGlobMap = Readonly<Record<string, unknown>>;

declare global {
  interface ImportMeta {
    readonly glob: (pattern: string, options: { readonly eager: true; readonly import: "default" }) => ViteGlobMap;
  }
}

export type { ViteGlobMap };
