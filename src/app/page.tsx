import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicCategories, getPublicItems, type PublicItem } from '@/api/client';
import { JsonLd } from '@/components/JsonLd';
import { ProductCard } from '@/components/ProductCard';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { absolute: 'Payless4Laptops: laptops at honest prices' },
  description:
    'Laptops and accessories from Payless4Laptops. Check what is in stock and collect at a branch.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const categories = await getPublicCategories();
  let featured: PublicItem[] = [];
  try {
    featured = (await getPublicItems({ featured: 'true', page_size: 4 })).results ?? [];
  } catch {
    // The featured row is optional: the page still works without it.
  }
  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Payless4Laptops',
    url: siteUrl(),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl()}/products?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
  return (
    <>
      <JsonLd data={site} />
      <h1>Laptops at honest prices</h1>
      <p>Check what is in stock at each branch, then collect in store.</p>
      <p>
        <Link className="button" href="/products">
          Shop all laptops
        </Link>
      </p>
      {featured.length > 0 ? (
        <section aria-labelledby="featured-h">
          <h2 id="featured-h">Featured</h2>
          <ul className="product-grid" aria-label="Featured products">
            {featured.map((item) => (
              <ProductCard key={item.id} item={item} headingLevel={3} />
            ))}
          </ul>
        </section>
      ) : null}
      {categories.length > 0 ? (
        <section aria-labelledby="cats-h">
          <h2 id="cats-h">Shop by category</h2>
          <ul className="category-list" aria-label="Categories">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/categories/${c.id}`}>
                  <span className="name">{c.name}</span>
                  <span className="muted">
                    {c.item_count} {c.item_count === 1 ? 'product' : 'products'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
