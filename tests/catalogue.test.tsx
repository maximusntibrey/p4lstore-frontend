import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { ITEMS } from '@/mocks/data';
import ProductsPage from '@/app/products/page';
import ProductPage, { generateMetadata as productMeta } from '@/app/products/[id]/page';
import CategoriesPage from '@/app/categories/page';
import CategoryPage from '@/app/categories/[id]/page';
import BranchesPage from '@/app/branches/page';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { brand } from '@/brand';
import { SiteHeader } from '@/components/SiteHeader';
import { getPublicItem, getPublicItems } from '@/api/client';

const sp = (o: Record<string, string> = {}) => Promise.resolve(o);
const par = (id: string) => Promise.resolve({ id });
const FORBIDDEN = /min_price|minimum|cost|quantity|on_hand|reserved|reorder|unit_cost/i;

describe('typed client: catalogue', () => {
  it('sends only the filters given and reads a page', async () => {
    const page = await getPublicItems({ q: 'model 01', page_size: 5 });
    expect(page.count).toBe(1);
    expect(page.results?.[0]?.name).toBe('Laptop Model 01');
  });
  it('returns null for an unpublished or unknown product, and throws on other failures', async () => {
    expect(await getPublicItem(99999)).toBeNull();
    server.use(
      http.get('*/api/v1/public/items/:id/', () => new HttpResponse(null, { status: 500 })),
    );
    await expect(getPublicItem(1)).rejects.toMatchObject({ status: 500 });
  });
});

describe('products page', () => {
  it('lists published items with price, availability text and a link, 12 per page', async () => {
    const { container } = render(await ProductsPage({ searchParams: sp() }));
    expect(screen.getByRole('heading', { level: 1, name: 'Laptops' })).toBeTruthy();
    const list = screen.getByRole('list', { name: 'Products' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(12);
    expect(screen.getByRole('link', { name: /Laptop Model 01/ }).getAttribute('href')).toBe(
      '/products/1',
    );
    expect(screen.getAllByText('GHS 525.00').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/In stock/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Showing 1 to 12 of 26/)).toBeTruthy();
    expect(container.innerHTML).not.toMatch(FORBIDDEN);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('filters by search, category, stock and branch through labelled controls', async () => {
    render(await ProductsPage({ searchParams: sp({ q: 'model 1', in_stock: 'true' }) }));
    expect(screen.getByRole('search', { name: 'Filter products' })).toBeTruthy();
    expect((screen.getByLabelText('Search') as HTMLInputElement).value).toBe('model 1');
    expect((screen.getByLabelText('In stock only') as HTMLInputElement).checked).toBe(true);
    expect(screen.getByLabelText('Category')).toBeTruthy();
    expect(screen.getByLabelText('Branch')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Clear filters' }).getAttribute('href')).toBe(
      '/products',
    );
    // "model 1" matches 10-19 and 01? no: "model 1" is a substring of 'model 10'..'model 19'
    for (const li of screen.getAllByRole('listitem')) {
      expect(li.textContent).not.toMatch(/Out of stock/);
    }
  });

  it('links to the next page keeping the filters, with the current page marked', async () => {
    render(await ProductsPage({ searchParams: sp({ page: '2', category_id: '1' }) }));
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    expect(within(nav).getByRole('link', { name: 'Previous page' }).getAttribute('href')).toBe(
      '/products?category_id=1',
    );
    expect(within(nav).queryByRole('link', { name: 'Next page' })).toBeNull();
    expect(within(nav).getByText('Page 2 of 2')).toBeTruthy();
  });

  it('says when nothing matches, and offers to clear the filters', async () => {
    render(await ProductsPage({ searchParams: sp({ q: 'zzzz-no-match' }) }));
    expect(screen.getByText('No products match these filters.')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Clear filters' }).length).toBeGreaterThan(0);
  });

  it('ignores junk in the query string instead of failing', async () => {
    render(
      await ProductsPage({ searchParams: sp({ page: 'abc', category_id: '-4', q: '<b>x</b>' }) }),
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    expect(document.body.innerHTML).not.toContain('<b>x</b>');
  });

  it('keyboard: the filter controls come before the products in tab order', async () => {
    render(await ProductsPage({ searchParams: sp() }));
    const user = userEvent.setup();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('Search'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('Category'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('Branch'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('In stock only'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Apply filters' }));
  });

  it('fails visibly (not with empty data) when the API is down', async () => {
    server.use(http.get('*/api/v1/public/items/', () => new HttpResponse(null, { status: 503 })));
    await expect(ProductsPage({ searchParams: sp() })).rejects.toMatchObject({ status: 503 });
  });
});

describe('product page', () => {
  it('shows the product, availability per branch as text, max price, and structured data', async () => {
    const { container } = render(await ProductPage({ params: par('7') }));
    expect(screen.getByRole('heading', { level: 1, name: 'Laptop Model 07' })).toBeTruthy();
    expect(screen.getAllByText('GHS 675.00').length).toBeGreaterThan(0);
    const table = screen.getByRole('table', { name: 'Availability by branch' });
    expect(within(table).getByRole('columnheader', { name: 'Branch' })).toBeTruthy();
    expect(within(table).getByText('Branch One')).toBeTruthy();
    expect(within(table).getByText('Branch Two')).toBeTruthy();
    expect(within(table).getByText('GHS 725.00')).toBeTruthy();
    expect(within(table).getAllByText(/Only a few left|In stock|Out of stock/).length).toBe(2);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
    expect(screen.getByText('Brand A')).toBeTruthy();
    expect(container.innerHTML).not.toMatch(FORBIDDEN);
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent ?? ''),
    );
    const product = scripts.find((j) => j['@type'] === 'Product');
    expect(product).toMatchObject({
      '@context': 'https://schema.org',
      name: 'Laptop Model 07',
      sku: 'SKU-0007',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'GHS',
        price: '675.00',
        availability: 'https://schema.org/LimitedAvailability',
      },
    });
    expect(scripts.some((j) => j['@type'] === 'BreadcrumbList')).toBe(true);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('marks out of stock in text and in structured data, and the image has alt text', async () => {
    const { container } = render(await ProductPage({ params: par('5') }));
    expect(screen.getAllByText(/Out of stock/).length).toBeGreaterThan(0);
    const ld = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(JSON.stringify(ld)).toContain('https://schema.org/OutOfStock');
    expect(screen.getByRole('img', { name: 'Laptop Model 05' })).toBeTruthy();
  });

  it('is a 404 for an unknown, unpublished or malformed id', async () => {
    for (const id of ['99999', 'abc', '-1', '1.5']) {
      await expect(ProductPage({ params: par(id) })).rejects.toMatchObject({
        digest: expect.stringContaining('404'),
      });
    }
  });

  it('uses the SEO title and description for the page metadata, and a canonical link', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example');
    const meta = await productMeta({ params: par('2') });
    expect(meta.title).toBe('Laptop Model 02 for sale');
    expect(meta.description).toBe('Buy Laptop Model 02 at a Payless4Laptops branch.');
    expect(meta.alternates?.canonical).toBe('https://shop.example/products/2');
    vi.unstubAllEnvs();
  });

  it('metadata for a missing product is a plain not-found title', async () => {
    const meta = await productMeta({ params: par('99999') });
    expect(meta.title).toBe('Product not found');
    expect(meta.robots).toMatchObject({ index: false });
  });

  it('shows only allow-listed attributes, never cost, minimum, quantity or reorder data', async () => {
    server.use(
      http.get('*/api/v1/public/items/:id/', () =>
        HttpResponse.json({
          id: 1,
          sku: 'S',
          name: 'X',
          description: '',
          category: { id: 1, name: 'C' },
          attributes: {
            brand: 'Brand A',
            ram: '8 GB',
            unit_cost: '300.00',
            min_price: '400.00',
            qty: 7,
            reorder_level: 3,
            supplier_note: 'secret-supplier',
          },
          image_url: null,
          image_urls: [],
          seo_title: '',
          seo_description: '',
          featured: false,
          max_price: '10.00',
          availability: 'in_stock',
          branches: [],
        }),
      ),
    );
    const { container } = render(await ProductPage({ params: par('1') }));
    expect(container.textContent).toContain('Brand A');
    expect(container.textContent).toContain('8 GB');
    expect(container.innerHTML).not.toMatch(
      /unit.?cost|min.?price|300\.00|400\.00|reorder|qty|secret-supplier/i,
    );
  });

  it('never renders a hostile description as markup', async () => {
    server.use(
      http.get('*/api/v1/public/items/:id/', () =>
        HttpResponse.json({
          id: 1,
          sku: 'S',
          name: 'X <img src=x onerror=alert(1)>',
          description: '<script>alert(1)</script>',
          category: { id: 1, name: 'C' },
          attributes: { evil: '<b>x</b>' },
          image_url: 'javascript:alert(1)',
          image_urls: ['javascript:alert(1)'],
          seo_title: '',
          seo_description: '',
          featured: false,
          max_price: '10.00',
          availability: 'in_stock',
          branches: [],
        }),
      ),
    );
    const { container } = render(await ProductPage({ params: par('1') }));
    expect(container.querySelector('img[onerror]')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelectorAll('script:not([type="application/ld+json"])')).toHaveLength(0);
    expect(container.querySelector('b')).toBeNull();
    for (const s of container.querySelectorAll('script[type="application/ld+json"]')) {
      expect(s.textContent).not.toContain('<');
    }
  });
});

describe('busy API (429)', () => {
  const busy = () => http.get('*/api/v1/public/*', () => new HttpResponse(null, { status: 429 }));

  it('products page shows a clear busy message instead of failing', async () => {
    server.use(busy());
    const { container } = render(await ProductsPage({ searchParams: sp() }));
    expect(screen.getByRole('alert').textContent).toMatch(/busy.*try again/i);
    expect(container.querySelector('.product-grid')).toBeNull();
    expect(screen.queryByText(/No products match/)).toBeNull();
  });

  it('branches page shows the busy message', async () => {
    server.use(busy());
    render(await BranchesPage());
    expect(screen.getByRole('alert').textContent).toMatch(/busy.*try again/i);
    expect(screen.queryByText(/no branches to show/i)).toBeNull();
  });

  it('other API failures still throw', async () => {
    server.use(http.get('*/api/v1/public/*', () => new HttpResponse(null, { status: 500 })));
    await expect(BranchesPage()).rejects.toMatchObject({ status: 500 });
  });
});

describe('categories and branches', () => {
  it('lists categories with counts as text and links to each', async () => {
    const { container } = render(await CategoriesPage());
    expect(screen.getByRole('heading', { level: 1, name: 'Categories' })).toBeTruthy();
    const link = screen.getByRole('link', { name: /Category One/ });
    expect(link.getAttribute('href')).toBe('/categories/1');
    expect(link.textContent).toMatch(/13 products/);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('category page shows its name, only its products, and keeps filters on its own path', async () => {
    const { container } = render(
      await CategoryPage({ params: par('2'), searchParams: sp({ in_stock: 'true' }) }),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Category Two' })).toBeTruthy();
    expect(screen.queryByLabelText('Category')).toBeNull();
    expect(screen.getByRole('link', { name: 'Clear filters' }).getAttribute('href')).toBe(
      '/categories/2',
    );
    expect(screen.queryByRole('link', { name: /Laptop Model 01$/ })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('category page is a 404 for a category that has no published items', async () => {
    await expect(CategoryPage({ params: par('42'), searchParams: sp() })).rejects.toMatchObject({
      digest: expect.stringContaining('404'),
    });
  });

  it('branch locator lists branches and links each to its in-stock products', async () => {
    const { container } = render(await BranchesPage());
    expect(screen.getByRole('heading', { level: 1, name: 'Find a branch' })).toBeTruthy();
    const link = screen.getByRole('link', { name: /Branch Two/ });
    expect(link.getAttribute('href')).toBe('/products?branch_id=2&in_stock=true');
    expect(container.innerHTML).not.toMatch(FORBIDDEN);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('header', () => {
  it('has a labelled search form and the shop links; every link is keyboard reachable in order', async () => {
    const { container } = render(<SiteHeader />);
    expect(screen.getByRole('search', { name: 'Site search' })).toBeTruthy();
    const user = userEvent.setup();
    const order: [string, string][] = [
      ['button', 'Open menu'],
      ['link', brand.name],
      ['link', 'Laptops'],
      ['button', 'Categories'],
      ['link', 'Find a branch'],
      ['searchbox', 'Search products'],
      ['button', 'Search'],
      ['link', 'Account'],
      ['link', /^Wishlist/ as unknown as string],
      ['link', /^Cart/ as unknown as string],
    ];
    for (const [role, name] of order) {
      await user.tab();
      expect(document.activeElement).toBe(
        screen.getByRole(role as 'link', { name: name as string }),
      );
    }
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('sitemap and robots', () => {
  it('sitemap lists the fixed pages, every category, and every product (all pages of the API)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example/');
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain('https://shop.example/');
    expect(urls).toContain('https://shop.example/products');
    expect(urls).toContain('https://shop.example/branches');
    expect(urls).toContain('https://shop.example/categories/2');
    for (const i of ITEMS) expect(urls).toContain(`https://shop.example/products/${i.id}`);
    expect(urls.some((u) => u.includes('/status'))).toBe(false);
    vi.unstubAllEnvs();
  });

  it('sitemap still lists the fixed pages when the API is down', async () => {
    server.use(http.get('*/api/v1/public/*', () => new HttpResponse(null, { status: 503 })));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((u) => u.endsWith('/products'))).toBe(true);
  });

  it('robots allows the shop, hides status and points at the sitemap', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shop.example');
    const r = robots();
    expect(r.sitemap).toBe('https://shop.example/sitemap.xml');
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.allow).toBe('/');
    expect(rule.disallow).toEqual(expect.arrayContaining(['/status', '/healthz']));
    vi.unstubAllEnvs();
  });
});
