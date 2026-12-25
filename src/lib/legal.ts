import { BUSINESS, CONTACT, LEGAL_UPDATED } from '../config/business';
import { HOURLY_RATE } from '../config/prices.js';
import { en } from '../i18n/legal/en';
import { es } from '../i18n/legal/es';
import { fr } from '../i18n/legal/fr';
import { it } from '../i18n/legal/it';
import type { LegalTexts } from '../i18n/legal/types';

export const LEGAL_TEXTS = { en, fr, es, it } satisfies Record<string, LegalTexts>;
export const LEGAL_KEYS = ['legalNotice', 'terms', 'privacy'] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];
export type Locale = keyof typeof LEGAL_TEXTS;

/** One legal page, details filled in. A missing detail reads "[to be completed]". */
export function legalPage(key: LegalKey, locale: Locale) {
  const texts = LEGAL_TEXTS[locale];
  const values: Record<string, string> = { ...BUSINESS, ...CONTACT, hourlyRate: String(HOURLY_RATE) };
  const fill = (s: string) => {
    const out = s.replace(/\{(\w+)\}/g, (_, k: string) => values[k] || `[${texts.todo}]`);
    // French puts a non-breaking space before double punctuation.
    return locale === 'fr' ? out.replace(/ ([:;?!»€])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : out;
  };
  const doc = texts[key];
  return {
    title: doc.title,
    description: doc.description,
    updated: `${fill(texts.updated)} ${new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(LEGAL_UPDATED))}`,
    sections: doc.sections.map(({ h, p }) => ({
      h,
      // Consecutive "- " lines form one list.
      blocks: p.reduce<{ list: boolean; items: string[] }[]>((acc, line) => {
        const list = line.startsWith('- ');
        const text = fill(list ? line.slice(2) : line);
        const last = acc.at(-1);
        if (list && last?.list) last.items.push(text);
        else acc.push({ list, items: [text] });
        return acc;
      }, []),
    })),
  };
}
