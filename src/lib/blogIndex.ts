// What a blog list page needs, plus its status and caching. Call it from the
// ROUTE file: inside a component the answer has already started, and a status or
// header set there is silently ignored.
import { getBlogSettings, getPublishedTags, listPublishedPosts, type BlogListPage } from './blog';
import type { Locale } from './database.types';
import { cacheOnCdn } from './pageContent';
import { getServerClient } from './supabase';

export interface BlogIndexData {
  settings: Awaited<ReturnType<typeof getBlogSettings>> | null;
  list: BlogListPage;
  tags: string[];
  tag: string | undefined;
  loadError: boolean;
}

export async function loadBlogIndex(url: URL, locale: Locale, response: { status?: number; headers: Headers }): Promise<BlogIndexData> {
  const page = Math.min(1000, Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10) || 1));
  const tag = url.searchParams.get('tag')?.slice(0, 60) || undefined;
  try {
    const db = getServerClient();
    const settings = await getBlogSettings(db);
    const [list, tags] = await Promise.all([
      listPublishedPosts(db, { locale, page, pageSize: settings?.posts_per_page ?? 9, tag }),
      getPublishedTags(db, locale),
    ]);
    if (page > 1 && list.posts.length === 0) response.status = 404;
    else cacheOnCdn(response.headers);
    return { settings, list, tags, tag, loadError: false };
  } catch {
    response.status = 503;
    return { settings: null, list: { posts: [], total: 0, page: 1, pageSize: 9, pageCount: 1 }, tags: [], tag, loadError: true };
  }
}
