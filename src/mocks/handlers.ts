// MSW handlers shaped by contract/openapi.yaml (1.20.0). Neutral sample data only.
import { http, HttpResponse } from 'msw';
import type { Health, PublicBranches, PublicItemDetail, PublicItemPage } from '@/api/client';
import { BRANCHES, ITEMS, availabilityAt, categoryCounts, money, priceAt, slugOf } from './data.ts';

const health: Health = { status: 'ok', database: 'ok' };

const notFound = () =>
  HttpResponse.json({ code: 'not_found', message: 'Not found.', errors: [] }, { status: 404 });

// The mock backend can be told which key it accepts (e2e sets MOCK_API_KEY); unset accepts any.
function keyRejected(request: Request): boolean {
  const want = process.env.MOCK_API_KEY;
  return Boolean(want) && request.headers.get('x-api-key') !== want;
}
const unauthorized = () =>
  HttpResponse.json(
    { code: 'invalid_api_key', message: 'The API key is not valid.', errors: [] },
    { status: 401 },
  );

function positiveInt(v: string | null): number | null {
  const n = Number(v);
  return v !== null && Number.isInteger(n) && n > 0 ? n : null;
}

// Any origin: the base URL differs between local and CI.
export const handlers = [
  http.get('*/health/', () => HttpResponse.json(health)),
  http.get('*/api/v1/public/categories/', ({ request }) =>
    keyRejected(request) ? unauthorized() : HttpResponse.json(categoryCounts()),
  ),
  http.get('*/api/v1/public/branches/', ({ request }) => {
    if (keyRejected(request)) return unauthorized();
    const list: PublicBranches = BRANCHES;
    return HttpResponse.json(list);
  }),
  http.get('*/api/v1/public/items/:id/', ({ request, params }) => {
    if (keyRejected(request)) return unauthorized();
    const item = ITEMS.find((i) => String(i.id) === params.id);
    if (!item) return notFound();
    const detail: PublicItemDetail = {
      id: item.id,
      sku: item.sku,
      slug: slugOf(item.name),
      name: item.name,
      description: item.description,
      category: { id: item.categoryId, name: `Category ${item.categoryId === 1 ? 'One' : 'Two'}` },
      attributes: item.attributes,
      image_url: item.image,
      image_urls: item.image ? [item.image] : [],
      seo_title: `${item.name} for sale`,
      seo_description: `Buy ${item.name} at a Payless4Laptops branch.`,
      featured: item.featured,
      best_seller: item.bestSeller,
      new_arrival: item.newArrival,
      max_price: money(item.basePrice),
      availability: item.availability,
      branches: BRANCHES.map((b) => ({
        branch_id: b.id,
        branch_name: b.name,
        availability: availabilityAt(item, b.id),
        max_price: priceAt(item, b.id),
      })),
    };
    return HttpResponse.json(detail);
  }),
  http.get('*/api/v1/public/items/', ({ request }) => {
    if (keyRejected(request)) return unauthorized();
    const u = new URL(request.url);
    const q = (u.searchParams.get('q') ?? '').trim().toLowerCase();
    const categoryId = positiveInt(u.searchParams.get('category_id'));
    const branchId = positiveInt(u.searchParams.get('branch_id'));
    const inStock = u.searchParams.get('in_stock');
    const featured = u.searchParams.get('featured') === 'true';
    const bestSeller = u.searchParams.get('best_seller') === 'true';
    const newArrival = u.searchParams.get('new_arrival') === 'true';
    const size = Math.min(positiveInt(u.searchParams.get('page_size')) ?? 25, 100);
    const page = positiveInt(u.searchParams.get('page')) ?? 1;
    const rows = ITEMS.filter((i) => {
      const av = branchId ? availabilityAt(i, branchId) : i.availability;
      return (
        (!q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)) &&
        (!categoryId || i.categoryId === categoryId) &&
        (!featured || i.featured) &&
        (!bestSeller || i.bestSeller) &&
        (!newArrival || i.newArrival) &&
        (inStock === null || (av !== 'out_of_stock') === (inStock === 'true'))
      );
    });
    const slice = rows.slice((page - 1) * size, page * size);
    const body: PublicItemPage = {
      count: rows.length,
      page,
      page_size: size,
      next: page * size < rows.length ? `?page=${page + 1}` : null,
      previous: page > 1 ? `?page=${page - 1}` : null,
      results: slice.map((i) => {
        const av = branchId ? availabilityAt(i, branchId) : i.availability;
        return {
          id: i.id,
          sku: i.sku,
          slug: slugOf(i.name),
          name: i.name,
          category: { id: i.categoryId, name: `Category ${i.categoryId === 1 ? 'One' : 'Two'}` },
          attributes: i.attributes,
          image_url: i.image,
          image_urls: i.image ? [i.image] : [],
          availability: av,
          featured: i.featured,
          best_seller: i.bestSeller,
          new_arrival: i.newArrival,
          in_stock: av !== 'out_of_stock',
          max_price: branchId ? priceAt(i, branchId) : money(i.basePrice),
        };
      }),
    };
    return HttpResponse.json(body);
  }),
];
