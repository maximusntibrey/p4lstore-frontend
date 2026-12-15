import type { MetadataRoute } from 'next';
import { getPublicCategories, getPublicItems } from '@/api/client';
import { LEGAL_PAGES, isApproved } from '@/content/legal';
import { siteUrl } from '@/lib/site';

// Built per request from the API (answers cached for a minute); never at build time.
export const dynamic = 'force-dynamic';

const MAX_PAGES = 50; // 5,000 products at 100 per page: the sitemap protocol limit is 50,000 URLs.

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/categories`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/branches`, changeFrequency: 'monthly', priority: 0.6 },
    // Legal pages are listed only once the owner has approved them (drafts are noindex).
    ...LEGAL_PAGES.filter(isApproved).map((p) => ({
      url: `${base}/${p.slug}`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ];
  try {
    for (const c of await getPublicCategories()) {
      entries.push({ url: `${base}/categories/${c.id}`, changeFrequency: 'daily', priority: 0.7 });
    }
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await getPublicItems({ page, page_size: 100 });
      for (const i of res.results ?? []) {
        entries.push({ url: `${base}/products/${i.id}`, changeFrequency: 'daily', priority: 0.8 });
      }
      if (!res.next) break;
    }
  } catch {
    // The API is down: still serve the fixed pages rather than a broken sitemap.
  }
  return entries;
}
