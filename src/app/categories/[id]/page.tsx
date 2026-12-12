import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicCategories } from '@/api/client';
import { CatalogueView, loadCatalogue } from '@/components/CatalogueView';
import { catalogueHref, parseCatalogueQuery, type SearchParams } from '@/lib/catalogue';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

async function load(params: Props['params']) {
  const raw = (await params).id;
  if (!/^[1-9]\d{0,8}$/.test(raw)) return null;
  const id = Number(raw);
  // Only categories that hold a published item are public; any other id is a 404.
  const category = (await getPublicCategories()).find((c) => c.id === id);
  return category ? { id, name: category.name } : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await load(params);
  if (!category) return { title: 'Category not found', robots: { index: false, follow: false } };
  const query = parseCatalogueQuery(await searchParams);
  const filtered = Boolean(query.q || query.branch_id || query.in_stock);
  return {
    title: category.name,
    description: `${category.name}: laptops and accessories at Payless4Laptops.`,
    alternates: { canonical: catalogueHref(`/categories/${category.id}`, { page: query.page }) },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await load(params);
  if (!category) notFound();
  const { category_id: _ignored, ...query } = parseCatalogueQuery(await searchParams);
  void _ignored;
  const data = await loadCatalogue(query, category.id);
  return (
    <>
      <h1>{category.name}</h1>
      <CatalogueView base={`/categories/${category.id}`} query={query} data={data} />
    </>
  );
}
