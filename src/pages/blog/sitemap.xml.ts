// Sitemap of the articles. The build-time sitemap can't know them: they are
// written in the dashboard after the build. Listed in public/robots.txt.
export const prerender = false;

import type { APIRoute } from 'astro';
import { listSitemapPosts, postPath } from '../../lib/blog';
import { pathForRoute } from '../../i18n/routes.js';
import { getServerClient } from '../../lib/supabase';

const SITE = 'https://thedriver.fr';

export const GET: APIRoute = async () => {
  try {
    const posts = await listSitemapPosts(getServerClient());
    // English is already in the main sitemap; the others only once they have an article.
    const indexes = [...new Set(posts.map((p) => p.locale))]
      .filter((l) => l !== 'en')
      .map((l) => `<url><loc>${SITE}${pathForRoute('blog', l)}</loc></url>`);
    const urls = posts.map(
      (p) => `<url><loc>${SITE}${postPath(p.locale, p.slug)}</loc><lastmod>${p.updated_at.slice(0, 10)}</lastmod></url>`,
    );
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...indexes, ...urls].join('\n')}\n</urlset>\n`,
      {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=600, s-maxage=3600',
        },
      },
    );
  } catch {
    return new Response('Temporarily unavailable', { status: 503 });
  }
};
