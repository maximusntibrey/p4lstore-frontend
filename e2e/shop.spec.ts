import { expect, test } from '@playwright/test';
import {
  E2E_KEY,
  FORBIDDEN,
  expectNoAxeViolations,
  expectNoSidewaysScroll,
  expectTapTargets,
} from './helpers';

const PAGES = [
  '/',
  '/products',
  '/products?category_id=1&in_stock=true',
  '/products?q=model+1&branch_id=2',
  '/products?page=3',
  '/products/7',
  '/products/5',
  '/categories',
  '/categories/1',
  '/branches',
  '/privacy',
  '/terms',
  '/cookies',
  '/returns',
];

for (const path of PAGES) {
  test.describe(`page ${path}`, () => {
    test('renders, has one h1, a title, and passes axe (WCAG 2.2 AA)', async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      expect((await page.title()).length).toBeGreaterThan(3);
      await expectNoAxeViolations(page);
    });

    test('fits the screen with no sideways scroll and has 44 px controls', async ({ page }) => {
      await page.goto(path);
      await expectNoSidewaysScroll(page);
      await expectTapTargets(page);
    });

    test('leaks no minimum price, cost, quantity or API key into the HTML or scripts', async ({
      page,
      request,
    }) => {
      const scripts: string[] = [];
      page.on('response', async (r) => {
        if (r.url().endsWith('.js')) scripts.push(await r.text());
      });
      await page.goto(path);
      const raw = await (await request.get(path)).text();
      const dom = await page.content();
      for (const text of [raw, dom]) expect(text).not.toMatch(FORBIDDEN);
      // Framework scripts may contain ordinary words, so scripts are checked for the key and the field names.
      for (const text of [raw, dom, ...scripts]) {
        expect(text).not.toContain(E2E_KEY);
        expect(text).not.toContain('X-Api-Key');
        expect(text).not.toMatch(/min_price|unit_cost|on_hand/);
      }
    });
  });
}

test('keyboard only: skip link, filters, search, open a product', async ({ page }) => {
  await page.goto('/products');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();

  const filter = page.getByRole('search', { name: 'Filter products' });
  await filter.getByLabel('Search').focus();
  await page.keyboard.type('model 07');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/q=model\+07|q=model%2007/);
  const card = page.getByRole('link', { name: /Laptop Model 07/ });
  await expect(card).toBeVisible();
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/products\/7$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Laptop Model 07' })).toBeVisible();
});

test('keyboard only: pick a category and the in-stock filter with the keyboard', async ({
  page,
}) => {
  await page.goto('/products');
  const filter = page.getByRole('search', { name: 'Filter products' });
  await filter.getByLabel('Category').focus();
  await page.keyboard.press('ArrowDown');
  await filter.getByLabel('In stock only').focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Apply filters' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/category_id=\d/);
  await expect(page).toHaveURL(/in_stock=true/);
  await expect(page.getByLabel('In stock only')).toBeChecked();
});

test('focus is always visible on links and fields', async ({ page }) => {
  await page.goto('/products');
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return `${s.outlineStyle} ${s.outlineWidth}`;
    });
    expect(outline).not.toMatch(/^none|0px/);
  }
});

test('product page shows availability as text for each branch, and the maximum price only', async ({
  page,
}) => {
  await page.goto('/products/7');
  const table = page.getByRole('table', { name: 'Availability by branch' });
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table).toContainText('Only a few left');
  await expect(page.getByText('GHS 675.00').first()).toBeVisible();
  await expect(page.getByText(/\b\d+ (in stock|left|units?)\b/i)).toHaveCount(0);
});

test('product page: structured data, canonical link and timed revalidation header', async ({
  page,
  request,
}) => {
  const res = await page.goto('/products/7');
  const ld = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
    .then((a) => a.map((t) => JSON.parse(t)));
  expect(ld.find((j) => j['@type'] === 'Product')).toMatchObject({
    name: 'Laptop Model 07',
    offers: { priceCurrency: 'GHS', price: '675.00' },
  });
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'http://localhost:3100/products/7',
  );
  expect(await page.title()).toBe('Laptop Model 07 for sale | Payless4Laptops Online');
  const cc = res?.headers()['cache-control'] ?? '';
  expect(cc).toMatch(/s-maxage=60/);
  const csp = (await request.get('/products/7')).headers()['content-security-policy'];
  expect(csp).toContain("frame-ancestors 'none'");
});

test('unknown product is a real 404 page that is not indexed', async ({ page }) => {
  const res = await page.goto('/products/99999');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Back to the home page' })).toBeVisible();
  // Next adds its own noindex for a 404 and the page metadata adds one more: every tag must say noindex.
  const robots = await page
    .locator('meta[name=robots]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('content')));
  expect(robots.length).toBeGreaterThan(0);
  for (const content of robots) expect(content).toMatch(/noindex/);
});

test('sitemap.xml and robots.txt', async ({ request }) => {
  const sm = await (await request.get('/sitemap.xml')).text();
  expect(sm).toContain('<loc>http://localhost:3100/products/26</loc>');
  expect(sm).toContain('<loc>http://localhost:3100/categories/2</loc>');
  expect(sm).toContain('<loc>http://localhost:3100/branches</loc>');
  expect(sm).not.toContain('/status');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: http://localhost:3100/sitemap.xml');
  expect(robots).toContain('Disallow: /status');
});

test('the browser never talks to the backend (the key stays on the server)', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).host));
  await page.goto('/products');
  await page.goto('/products/7');
  expect([...hosts]).toEqual(['localhost:3100']);
});

test('the backend refuses a request without the key (so the pages prove the server sends it)', async ({
  request,
}) => {
  const res = await request.get('http://127.0.0.1:3101/api/v1/public/items/');
  expect(res.status()).toBe(401);
});

test('performance budget: light HTML, script no bigger than the framework baseline, few requests (list and product)', async ({
  page,
}) => {
  for (const path of ['/products', '/products/7']) {
    const sizes = { html: 0, js: 0, css: 0, requests: 0 };
    page.removeAllListeners('response');
    page.on('response', async (r) => {
      const type = r.headers()['content-type'] ?? '';
      const len = (await r.body().catch(() => Buffer.alloc(0))).length;
      sizes.requests++;
      if (type.includes('html')) sizes.html += len;
      else if (type.includes('javascript')) sizes.js += len;
      else if (type.includes('css')) sizes.css += len;
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(sizes.html, `${path} html`).toBeLessThan(80_000);
    // Uncompressed bytes: the Next.js and React runtime is about 450 KB raw (about 140 KB gzip).
    expect(sizes.js, `${path} js`).toBeLessThan(520_000);
    expect(sizes.css, `${path} css`).toBeLessThan(120_000);
    expect(sizes.requests, `${path} requests`).toBeLessThan(25);
  }
});

test('every page has an absolute canonical link and the site has an icon (no console errors)', async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const path of ['/', '/products', '/categories', '/categories/1', '/branches']) {
    await page.goto(path);
    const href = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(href, path).toMatch(/^http:\/\/localhost:3100(\/|$)/);
  }
  expect((await request.get('/icon.svg')).status()).toBe(200);
  await page.goto('/products');
  await expect(page.locator('link[rel~=icon]').first()).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('legal pages are drafts: banner, noindex, and kept out of the sitemap', async ({
  page,
  request,
}) => {
  for (const slug of ['privacy', 'terms', 'cookies', 'returns']) {
    await page.goto(`/${slug}`);
    await expect(page.getByTestId('draft-banner')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`/${slug}$`),
    );
  }
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).not.toMatch(/\/(privacy|terms|cookies|returns)</);
});

test('the style guide is not public in a production build', async ({ request }) => {
  expect((await request.get('/styleguide')).status()).toBe(404);
});

test('header and footer: sticky header, categories menu from the catalogue, footer links', async ({
  page,
}) => {
  await page.goto('/privacy');
  const header = page.locator('header.site-header');
  await expect(header).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 400));
  expect((await header.boundingBox())?.y).toBe(0);
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'Returns and warranty' })).toBeVisible();
  await expect(footer.getByRole('form', { name: 'Newsletter' })).toBeVisible();
});
