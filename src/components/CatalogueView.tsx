import Link from 'next/link';
import {
  getPublicBranches,
  isBusy,
  getPublicCategories,
  getPublicItems,
  type CatalogueQuery,
  type PublicBranches,
  type PublicCategories,
  type PublicItem,
} from '@/api/client';
import { BusyNotice } from './BusyNotice';
import { FilterForm } from './FilterForm';
import { Pagination } from './Pagination';
import { ProductCard } from './ProductCard';

export interface CatalogueData {
  items: PublicItem[];
  count: number;
  page: number;
  pageSize: number;
  categories?: PublicCategories;
  branches: PublicBranches;
  /** The API answered 429: nothing to list, show the busy message. */
  busy?: boolean;
}

/** Fetches everything a catalogue page needs. Runs on the server; the API answers are cached. */
export async function loadCatalogue(
  query: CatalogueQuery,
  categoryId?: number,
): Promise<CatalogueData> {
  let results;
  try {
    results = await Promise.all([
      getPublicItems(categoryId ? { ...query, category_id: categoryId } : query),
      categoryId === undefined ? getPublicCategories() : Promise.resolve(undefined),
      getPublicBranches(),
    ]);
  } catch (e) {
    if (!isBusy(e)) throw e;
    return { items: [], count: 0, page: 1, pageSize: 1, branches: [], busy: true };
  }
  const [page, categories, branches] = results;
  const items = page.results ?? [];
  return {
    items,
    count: page.count,
    page: page.page,
    pageSize: page.page_size || query.page_size || items.length || 1,
    categories,
    branches,
  };
}

/** Filters, product grid and paging for /products and /categories/[id]. */
export function CatalogueView({
  base,
  query,
  data,
}: {
  base: string;
  /** What the visitor chose (used for the form and the links). */
  query: CatalogueQuery;
  data: CatalogueData;
}) {
  const first = (data.page - 1) * data.pageSize + 1;
  if (data.busy) return <BusyNotice />;
  return (
    <>
      <FilterForm
        action={base}
        query={query}
        categories={data.categories}
        branches={data.branches}
      />
      <p role="status" className="muted">
        {data.count === 0
          ? 'No products match these filters.'
          : `Showing ${first} to ${first + data.items.length - 1} of ${data.count} products`}
      </p>
      {data.items.length === 0 ? (
        <p>
          <Link href={base}>Clear filters</Link> to see every product.
        </p>
      ) : (
        <ul className="product-grid" aria-label="Products">
          {data.items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </ul>
      )}
      <Pagination base={base} query={query} count={data.count} pageSize={data.pageSize} />
    </>
  );
}
