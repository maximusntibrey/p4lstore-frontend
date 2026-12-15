import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/status', '/healthz', '/styleguide', '/account', '/wishlist', '/cart'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
