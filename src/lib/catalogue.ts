import type { CatalogueQuery } from '@/api/client';

export const PAGE_SIZE = 12;
const MAX_PAGE = 1000;
const MAX_Q = 100;

export type SearchParams = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined): string | undefined =>
  typeof v === 'string' ? v : undefined;

function positiveInt(v: string | undefined, max = Number.MAX_SAFE_INTEGER): number | undefined {
  if (!v || !/^\d{1,9}$/.test(v)) return undefined;
  const n = Number(v);
  return n >= 1 && n <= max ? n : undefined;
}

/** Turns what a visitor typed into a query the API accepts. Anything odd is dropped, never forwarded. */
export function parseCatalogueQuery(sp: SearchParams): CatalogueQuery {
  const q = one(sp.q)?.trim().slice(0, MAX_Q);
  const query: CatalogueQuery = {};
  if (q) query.q = q;
  const category = positiveInt(one(sp.category_id));
  if (category) query.category_id = category;
  const branch = positiveInt(one(sp.branch_id));
  if (branch) query.branch_id = branch;
  if (one(sp.in_stock) === 'true') query.in_stock = 'true';
  query.page = positiveInt(one(sp.page), MAX_PAGE) ?? 1;
  query.page_size = PAGE_SIZE;
  return query;
}

/** A link to a catalogue path with the filters kept (page 1 and empty values left out). */
export function catalogueHref(base: string, query: CatalogueQuery): string {
  const p = new URLSearchParams();
  if (query.q) p.set('q', query.q);
  if (query.category_id) p.set('category_id', String(query.category_id));
  if (query.branch_id) p.set('branch_id', String(query.branch_id));
  if (query.in_stock) p.set('in_stock', 'true');
  if (query.page && query.page > 1) p.set('page', String(query.page));
  const qs = p.toString();
  return qs ? `${base}?${qs}` : base;
}
