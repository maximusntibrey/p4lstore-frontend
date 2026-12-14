import type { Metadata } from 'next';
import { CatalogueView, loadCatalogue } from '@/components/CatalogueView';
import { catalogueHref, parseCatalogueQuery, type SearchParams } from '@/lib/catalogue';

// Rendered per request (it reads the query string); the API answers are cached and revalidated
// every REVALIDATE_SECONDS by the client.
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parseCatalogueQuery(await searchParams);
  // Searches and branch or stock views are not worth indexing; the plain list and category pages are.
  const filtered = Boolean(query.q || query.branch_id || query.in_stock || query.category_id);
  return {
    title: 'Laptops',
    description:
      'Browse laptops and accessories, check availability at each branch and collect in store.',
    alternates: { canonical: catalogueHref('/products', { page: query.page }) },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const query = parseCatalogueQuery(await searchParams);
  const data = await loadCatalogue(query);
  return (
    <>
      <h1>Laptops</h1>
      <CatalogueView base="/products" query={query} data={data} />
    </>
  );
}
