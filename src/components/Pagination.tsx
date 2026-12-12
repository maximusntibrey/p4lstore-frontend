import Link from 'next/link';
import type { CatalogueQuery } from '@/api/client';
import { catalogueHref } from '@/lib/catalogue';

export function Pagination({
  base,
  query,
  count,
  pageSize,
}: {
  base: string;
  query: CatalogueQuery;
  count: number;
  pageSize: number;
}) {
  const page = query.page ?? 1;
  const pages = Math.max(1, Math.ceil(count / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="pagination">
      {page > 1 ? (
        <Link href={catalogueHref(base, { ...query, page: page - 1 })} rel="prev">
          Previous page
        </Link>
      ) : null}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={catalogueHref(base, { ...query, page: page + 1 })} rel="next">
          Next page
        </Link>
      ) : null}
    </nav>
  );
}
