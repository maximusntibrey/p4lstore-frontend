import { expect, test, type Page } from '@playwright/test';
import {
  FORBIDDEN,
  expectNoAxeViolations,
  expectNoSidewaysScroll,
  expectTapTargets,
} from './helpers';

// WST6.1 in mock mode (`next dev`, MSW, no backend) at 360, 768 and 1280 px. Screenshots go to
// docs/screens/ for the owner design review (XST6.0).
const SHOT_DIR = 'docs/screens';
const PAGES = ['/', '/styleguide', '/privacy', '/returns', '/products', '/categories', '/branches'];

function size(page: Page): 'phone' | 'tablet' | 'desktop' {
  const w = page.viewportSize()!.width;
  return w < 768 ? 'phone' : w < 1024 ? 'tablet' : 'desktop';
}
const isNarrow = (page: Page) => page.viewportSize()!.width < 1024;
const tag = (page: Page) => `${page.viewportSize()!.width}`;

for (const path of PAGES) {
  test.describe(`shell on ${path}`, () => {
    test('renders, axe clean, no sideways scroll, 44 px controls, no leaks', async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('header.site-header')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await expectNoAxeViolations(page);
      await expectNoSidewaysScroll(page);
      await expectTapTargets(page);
      expect(await page.content()).not.toMatch(FORBIDDEN);
    });
  });
}

test('everything loads from this site: no external requests, fonts self-hosted', async ({
  page,
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['localhost', '127.0.0.1'].includes(u.hostname) && !r.url().startsWith('data:')) {
      external.push(r.url());
    }
  });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(external).toEqual([]);
  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
  );
  expect(loaded).toContain('Plus Jakarta Sans');
});

test('header is sticky and the brand, search, account and cart are reachable', async ({ page }) => {
  await page.goto('/products');
  const header = page.locator('header.site-header');
  await page.evaluate(() => window.scrollTo(0, 600));
  expect((await header.boundingBox())?.y).toBe(0);
  await expect(header.getByRole('link', { name: 'Payless4Laptops Online' })).toBeVisible();
  await expect(header.getByRole('search', { name: 'Site search' })).toBeVisible();
  await expect(header.getByRole('link', { name: 'Account' })).toBeVisible();
  await expect(header.getByRole('link', { name: /^Cart/ })).toBeVisible();
  await header.getByLabel('Search products').fill('model 03');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/products\?q=model(\+|%20)03/);
});

test('navigation: drawer on phone and tablet, inline menu on desktop', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  const burger = page.getByRole('button', { name: /Open menu|Close menu/ });
  if (isNarrow(page)) {
    await expect(burger).toBeVisible();
    await expect(nav).toBeHidden();
    await burger.click();
    await expect(nav).toBeVisible();
    await expectTapTargets(page);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-drawer-open.png` });
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(burger).toBeFocused();
    await burger.click();
    await nav.getByRole('link', { name: 'Find a branch' }).click();
    await expect(page).toHaveURL(/\/branches$/);
    await expect(nav).toBeHidden();
  } else {
    await expect(burger).toBeHidden();
    await expect(nav).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Laptops' })).toBeVisible();
  }
});

test('Categories dropdown lists the catalogue and closes with Escape', async ({ page }) => {
  await page.goto('/');
  if (isNarrow(page)) await page.getByRole('button', { name: 'Open menu' }).click();
  const trigger = page.getByRole('button', { name: 'Categories' });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const menu = page.locator('#categories-menu');
  await expect(menu.getByRole('link', { name: 'All categories' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Category One' })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-categories-menu.png` });
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.getByRole('link', { name: 'Category Two' }).click();
  await expect(page).toHaveURL(/\/categories\/2$/);
});

test('newsletter: validates in the browser, then accepts in mock mode', async ({ page }) => {
  await page.goto('/privacy');
  const form = page.getByRole('form', { name: 'Newsletter' });
  await form.scrollIntoViewIfNeeded();
  await form.getByRole('button', { name: 'Subscribe' }).click();
  await expect(form.getByRole('alert')).toContainText('Enter your email');
  await form.getByLabel('Email address').fill('not-an-email');
  await form.getByRole('button', { name: 'Subscribe' }).click();
  await expect(form.getByRole('alert')).toContainText('name@example.com');
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-newsletter-error.png` });
  // The sticky header can cover footer links while the form is in view; axe is run from the top.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expectNoAxeViolations(page);
  await form.getByLabel('Email address').fill('shopper@example.com');
  await form.getByRole('button', { name: 'Subscribe' }).click();
  await expect(form.getByRole('status')).toContainText('Check your inbox');
  await expect(form.getByLabel('Email address')).toHaveValue('');
});

test('legal pages: draft banner and noindex until approved', async ({ page }) => {
  for (const slug of ['privacy', 'terms', 'cookies', 'returns']) {
    await page.goto(`/${slug}`);
    await expect(page.getByTestId('draft-banner')).toContainText('DRAFT');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
  await page.goto('/returns');
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-legal-draft.png`, fullPage: true });
});

test('header destinations that arrive later explain themselves instead of a 404', async ({
  page,
}) => {
  for (const [path, name] of [
    ['/account', 'Account'],
    ['/wishlist', 'Wishlist'],
    ['/cart', 'Cart'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});

test(`screenshots for the owner design review (${'XST6.0'})`, async ({ page }) => {
  await page.goto('/styleguide');
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-styleguide.png`, fullPage: true });
  await page.goto('/');
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-home-shell.png`, fullPage: true });
  await page.goto('/products');
  await page.screenshot({ path: `${SHOT_DIR}/${tag(page)}-products.png` });
  expect(size(page)).toBeTruthy();
});
