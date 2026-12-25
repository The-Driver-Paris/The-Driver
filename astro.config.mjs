// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { ROUTES } from './src/i18n/routes.js';

// The legal pages are noindex, like the thank-you page.
const legalPaths = [ROUTES.legalNotice, ROUTES.terms, ROUTES.privacy].flatMap((r) => Object.values(r));

// https://astro.build/config
export default defineConfig({
  site: 'https://thedriver.fr',

  // Every marketing page still prerenders to static HTML (unchanged). The
  // adapter only kicks in for routes that opt out with `export const
  // prerender = false` — the admin dashboard and the Supabase-backed blog.
  adapter: vercel(),

  // One canonical URL shape for every page: always a trailing slash.
  // The static build emits directories (`dist/flotte/index.html`), the sitemap
  // emits `/flotte/`, and `vercel.json` 308-redirects `/flotte` → `/flotte/`.
  // All three must agree or Google sees two URLs for one page.
  trailingSlash: 'always',

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr', 'es', 'it'],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    sitemap({
      // `/thank-you/` ships `<meta name="robots" content="noindex">`. Listing a
      // noindex URL in the sitemap makes Search Console report
      // "Submitted URL marked 'noindex'", so keep it out. `/admin` is private.
      // The FR/ES/IT blogs are listed by /blog/sitemap.xml once they have articles.
      filter: (page) => !legalPaths.includes(new URL(page).pathname) && !/\/thank-you|\/admin|\/404|\/(fr|es|it)\/blog/.test(page),
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          fr: 'fr-FR',
          es: 'es-ES',
          it: 'it-IT',
        },
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});