import Link from 'next/link';
import type { CatalogueQuery, PublicBranches, PublicCategories } from '@/api/client';

/** Plain GET form: works without JavaScript, every control has a visible label. */
export function FilterForm({
  action,
  query,
  categories,
  branches,
}: {
  action: string;
  query: CatalogueQuery;
  /** Left out on a category page, where the category is already fixed. */
  categories?: PublicCategories;
  branches: PublicBranches;
}) {
  return (
    <form
      action={action}
      method="get"
      role="search"
      aria-label="Filter products"
      className="filters"
    >
      <div className="field">
        <label htmlFor="f-q">Search</label>
        <input id="f-q" name="q" type="search" maxLength={100} defaultValue={query.q ?? ''} />
      </div>
      {categories ? (
        <div className="field">
          <label htmlFor="f-category">Category</label>
          <select id="f-category" name="category_id" defaultValue={query.category_id ?? ''}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="f-branch">Branch</label>
        <select id="f-branch" name="branch_id" defaultValue={query.branch_id ?? ''}>
          <option value="">Any branch</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>
      <label className="check" htmlFor="f-stock">
        <input
          id="f-stock"
          name="in_stock"
          type="checkbox"
          value="true"
          defaultChecked={query.in_stock === 'true'}
        />
        In stock only
      </label>
      <div className="actions">
        <button type="submit" className="button">
          Apply filters
        </button>
        <Link href={action} className="button secondary">
          Clear filters
        </Link>
      </div>
    </form>
  );
}
