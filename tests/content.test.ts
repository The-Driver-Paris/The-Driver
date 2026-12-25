import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ADMIN_STRINGS } from '../src/lib/adminI18n';
import { isLive, postPath } from '../src/lib/blog';
import { csvCell, toCsv } from '../src/lib/csv';
import { applyOverrides, editedCopy, flattenCopy } from '../src/lib/pageContent';
import { renderMarkdown } from '../src/lib/markdown';
import { t } from '../src/i18n';
import { LEGAL_KEYS, LEGAL_TEXTS, legalPage, type Locale } from '../src/lib/legal';
import { disneylandData } from '../src/utils/disneyland.js';

const keys = (o: unknown, p = ''): string[] =>
  o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}.${k}`)) : [p];

describe('translations', () => {
  it.each(['fr', 'es', 'it'])('%s has the same keys as English', (l) => {
    expect(keys(t(l)).sort()).toEqual(keys(t('en')).sort());
  });
  it.each(['fr', 'es', 'it'] as const)('admin %s has the same keys as English', (l) => {
    expect(Object.keys(ADMIN_STRINGS[l]).sort()).toEqual(Object.keys(ADMIN_STRINGS.en).sort());
  });
});

describe('legal pages', () => {
  it.each(['fr', 'es', 'it'] as const)('%s has the same sections as English', (l) => {
    const shape = (x: Locale) => LEGAL_KEYS.map((k) => LEGAL_TEXTS[x][k].sections.map((s) => s.p.length));
    expect(shape(l)).toEqual(shape('en'));
  });
  it('leaves no raw {token} on any page', () => {
    for (const l of Object.keys(LEGAL_TEXTS) as Locale[]) {
      for (const k of LEGAL_KEYS) expect(JSON.stringify(legalPage(k, l).sections)).not.toMatch(/\{\w+\}/);
    }
  });
  it('never loads Google Tag Manager outside the consent script', () => {
    expect(readFileSync('src/layouts/BaseLayout.astro', 'utf8')).not.toContain('googletagmanager.com');
  });
});

describe('page text editor', () => {
  it('never lets the CDN keep the original text when the edits could not be read', async () => {
    const headers = new Headers();
    // No database is configured under test, so the read fails.
    expect(await editedCopy('disneyland', 'en', headers)).toEqual(t('en').disneyland);
    expect(headers.get('Cache-Control')).toBe('no-store');
    expect(headers.has('Vercel-CDN-Cache-Control')).toBe(false);
  });
  it('shows an edited title on the page and keeps the rest', () => {
    const copy = applyOverrides(t('en').disneyland, new Map([['hero.title', 'New title']]));
    const { d, routeItems } = disneylandData('en', copy);
    expect(d.hero.title).toBe('New title');
    expect(d.hero.sub).toBe(t('en').disneyland.hero.sub);
    expect(routeItems[0].carFrom).toBe(65);
  });
  it('never offers or applies route codes and icon names', () => {
    expect(flattenCopy(t('en').disneyland).some((l) => /\.(from|to|icon)$/.test(l.path))).toBe(false);
    const copy = applyOverrides(t('en').disneyland, new Map([['routes.items.0.from', 'Airport']]));
    expect(copy.routes.items[0].from).toBe('CDG');
  });
});

describe('dashboard scripts', () => {
  // The browser runs a page's script before the shell's: anything read from
  // `window.admin…` is undefined there, and the bookings list crashed.
  it('import the shared functions instead of reading them from window', () => {
    const files = readdirSync('src/pages/admin', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.astro'));
    expect(files.length).toBeGreaterThan(8);
    for (const f of files) expect(readFileSync(`src/pages/admin/${f}`, 'utf8'), f).not.toMatch(/window\.admin/);
  });
});

describe('blog', () => {
  const now = Date.parse('2027-01-10T12:00:00Z');
  it.each([
    ['published', null, true], ['published', '2027-01-01T00:00:00Z', true], ['published', '2027-02-01T00:00:00Z', false],
    ['scheduled', '2027-01-01T00:00:00Z', true], ['scheduled', '2027-02-01T00:00:00Z', false], ['scheduled', null, false],
    ['draft', '2027-01-01T00:00:00Z', false],
  ] as const)('%s with date %s → live %s', (status, published_at, live) => {
    expect(isLive({ status, published_at }, now)).toBe(live);
  });
  it('links to the article in its own language', () => {
    expect([postPath('en', 'a'), postPath('fr', 'b')]).toEqual(['/blog/a/', '/fr/blog/b/']);
  });
  it('escapes scripts and refuses javascript: links', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)> [x](javascript:alert(1)) ![a" onload="x](https://e.co/a.png)');
    expect(html).not.toMatch(/<img src=x|javascript:|" onload="/);
  });
});

describe('CSV export', () => {
  it('neutralises formulas but keeps phone numbers', () => {
    expect(csvCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
    expect(csvCell('+33 6 34 30 12 92')).toBe('"+33 6 34 30 12 92"');
  });
  it('starts with the UTF-8 mark', () => {
    expect(toCsv(['a'], [{ a: 'é' }])).toBe('\uFEFFa\r\n"é"');
  });
});

describe('redirects of the old addresses', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { redirects: { source: string; destination: string }[] };
  const go = (path: string) => {
    for (const r of redirects) {
      const m = new RegExp(`^${r.source}$`).exec(path);
      if (m) return r.destination.replace('$1', m[1] ?? '');
    }
    return null;
  };
  it.each([
    ['/en/', '/'], ['/en/rates/', '/rates/'], ['/en/blog/x/', '/blog/x/'],
    ['/flotte/', '/fr/flotte/'], ['/tarifs/', '/fr/tarifs/'], ['/transfert-paris/', '/fr/transfert-paris/'],
  ])('%s → %s', (from, to) => { expect(go(from)).toBe(to); });
  it('leaves the site only for its own pages, never //evil.com', () => {
    expect(go('/en//evil.com/')).toBeNull();
  });
  it('points to pages that exist', () => {
    for (const r of redirects.filter((x) => x.destination.startsWith('/fr/')))
      expect(existsSync(`src/pages${r.destination.slice(0, -1)}.astro`), r.destination).toBe(true);
  });
});
