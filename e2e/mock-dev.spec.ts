import { expect, test } from '@playwright/test';
import { FORBIDDEN, expectNoAxeViolations, expectNoSidewaysScroll } from './helpers';

// Mock mode: `next dev`, MSW inside the server, no backend and no mock backend process.
test('mock mode serves the shop with no backend', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('heading', { level: 1, name: 'Laptops' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Products' }).getByRole('listitem')).toHaveCount(12);
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
  await page.getByRole('link', { name: /Laptop Model 02/ }).click();
  await expect(page.getByRole('table', { name: 'Availability by branch' })).toBeVisible();
  expect(await page.content()).not.toMatch(FORBIDDEN);
});
