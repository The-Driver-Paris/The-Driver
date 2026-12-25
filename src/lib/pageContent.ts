// Admin-editable marketing copy — the "overrides" resolver (Phase G).
//
// The site compiles its copy from src/i18n/*.json. This layer lets staff with
// the `content` section override specific text fields from the dashboard,
// per language, WITHOUT a deploy. An absent row, or a row with value === null,
// means "use the compiled text" — so the compiled JSON stays the source of
// truth and a cleared field restores the original.
//
// The three landing pages are server-rendered and call `editedCopy()`. The
// result is cached by Vercel's CDN (see `cacheOnCdn`), so visitors still get a
// ready page and an edit shows up within a few minutes.

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Locale } from './database.types';
import { getServerClient } from './supabase';
import { t } from '../i18n';

type Client = SupabaseClient<Database>;

/** field_key ("hero.title") → override string. Only non-null values are kept. */
export type OverrideMap = Map<string, string>;

/** Pages whose text can be edited in the dashboard (same keys as src/i18n/*.json). */
export const EDITABLE_PAGES = ['disneyland', 'parisTransfer', 'parisChauffeur'] as const;
export type EditablePage = (typeof EDITABLE_PAGES)[number];
/** The text of one page, as in src/i18n/en.json. */
export type PageCopy<P extends EditablePage> = ReturnType<typeof t>[P];

/** Not wording: route codes the price lookup needs, and icon names. */
const TECHNICAL_KEYS = new Set(['from', 'to', 'icon']);

/** Fresh for 5 minutes, never older than 15: an edit in the dashboard must appear soon. */
export function cacheOnCdn(headers: Headers): void {
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('Vercel-CDN-Cache-Control', 'max-age=300, stale-while-revalidate=600');
}

/**
 * The page's compiled text with the dashboard's edits applied. Never throws.
 * Also sets the page's caching: when the edits can't be read, the original text
 * is shown once but NOT cached, or it would replace the edited page for everyone.
 */
export async function editedCopy<P extends EditablePage>(page: P, locale: Locale, headers: Headers): Promise<PageCopy<P>> {
  const compiled: PageCopy<P> = t(locale)[page];
  try {
    const overrides = await loadOverrides(getServerClient(), page, locale);
    cacheOnCdn(headers);
    return applyOverrides(compiled, overrides);
  } catch {
    headers.set('Cache-Control', 'no-store');
    return compiled;
  }
}

/** Every non-null override for one page + locale. Throws when the table can't be read. */
export async function loadOverrides(
  db: Client,
  pageKey: string,
  locale: Locale,
): Promise<OverrideMap> {
  const map: OverrideMap = new Map();
  const { data, error } = await db
    .from('page_overrides')
    .select('field_key, value')
    .eq('page_key', pageKey)
    .eq('locale', locale)
    .abortSignal(AbortSignal.timeout(2500));
  if (error) throw error;
  for (const row of data) {
    if (typeof row.value === 'string' && row.value.trim() !== '') map.set(row.field_key, row.value);
  }
  return map;
}

/**
 * Return a deep clone of `compiled` with every leaf string replaced by its
 * override, matched on the dotted path. Arrays are indexed numerically
 * ("faq.items.0.q"). `prefix` is prepended to every path (usually "").
 */
export function applyOverrides<T>(compiled: T, overrides: OverrideMap, prefix = ''): T {
  if (overrides.size === 0) return compiled;

  const walk = (node: unknown, path: string): unknown => {
    if (typeof node === 'string') {
      const hit = overrides.get(path);
      return hit ?? node;
    }
    if (Array.isArray(node)) {
      return node.map((item, i) => walk(item, path ? `${path}.${i}` : String(i)));
    }
    if (node && typeof node === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node)) {
        out[k] = TECHNICAL_KEYS.has(k) ? v : walk(v, path ? `${path}.${k}` : k);
      }
      return out;
    }
    return node;
  };

  return walk(compiled, prefix) as T;
}

/**
 * Flatten a compiled copy object into [{ path, text }] leaves, so the admin
 * editor can render one input per editable string with the compiled value as
 * its placeholder.
 */
export function flattenCopy(compiled: unknown, prefix = ''): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  const walk = (node: unknown, path: string) => {
    if (typeof node === 'string') {
      out.push({ path, text: node });
    } else if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, path ? `${path}.${i}` : String(i)));
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (!TECHNICAL_KEYS.has(k)) walk(v, path ? `${path}.${k}` : k);
      }
    }
  };
  walk(compiled, prefix);
  return out;
}
