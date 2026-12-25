/// <reference types="astro/client" />

// Globals for the few admin pages that pass server-rendered data into a typed
// client script via an untyped `define:vars` shim. Texts and toasts are NOT
// here: import them from src/lib/adminUi.ts.
//
// Declaring the shapes here replaces every `(window as any).x` cast across
// src/pages/admin/**/*.astro with a real, checked type.
declare global {
  interface Window {
    /** Set by admin/team/index.astro's define:vars shim. */
    __team?: { grantable: string[] };
    /** Set by admin/content/[page].astro's define:vars shim. */
    __contentEditor?: {
      pageKey: string;
      compiled: Record<string, { path: string; text: string }[]>;
      locales: string[];
    };
    /** Set by admin/blog/[id].astro's define:vars shim. */
    __blogEditor?: { paramId: string; isNew: boolean };
    /** Guards FancyDateTime.astro's document-level listener against double-binding when more than one instance is on the page. */
    __fdtBound?: boolean;
  }
}

export {};
