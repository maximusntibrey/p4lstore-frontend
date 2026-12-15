import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, type Page } from '@playwright/test';

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

export const E2E_KEY = 'e2e-secret-key-do-not-leak';
/** Words that must never appear in anything the shop sends to a browser (rendered HTML, RSC data). */
export const FORBIDDEN = /min_price|minimum|unit_cost|\bcost\b|quantity|on_hand|reserved|reorder/i;

export async function expectNoAxeViolations(page: Page) {
  await page.evaluate(AXE);
  const result = await page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const r = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    });
    return r.violations.map(
      (v: { id: string; nodes: { target: unknown; any: { message: string }[] }[] }) => ({
        id: v.id,
        nodes: v.nodes.map((n) => `${String(n.target)} ${n.any.map((a) => a.message).join('; ')}`),
      }),
    );
  });
  expect(result, JSON.stringify(result)).toEqual([]);
}

/** No element sticks out past the viewport, and the page is not wider than the screen. */
export async function expectNoSidewaysScroll(page: Page) {
  const out = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const bad: string[] = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > w + 1 || r.left < -1)) {
        bad.push(
          `${el.tagName.toLowerCase()}.${el.className} ${Math.round(r.left)}..${Math.round(r.right)}`,
        );
      }
    }
    return {
      bad,
      scroll: document.documentElement.scrollWidth,
      bodyScroll: document.body.scrollWidth,
      w,
    };
  });
  expect(out.bad.slice(0, 5)).toEqual([]);
  expect(out.scroll).toBeLessThanOrEqual(out.w);
  expect(out.bodyScroll).toBeLessThanOrEqual(out.w);
}

/** Controls (links in navigation, product cards, pagination; buttons; fields) are at least 44 px tall. */
export async function expectTapTargets(page: Page) {
  const small = await page.evaluate(() => {
    const sel =
      'button, input:not([type=hidden]), select, nav a, .product-card a, .category-list a, .branch-list a, .category-tile a, .pagination a, a.button, a.btn, a.brand, a.icon-btn, .footer-bottom a, .footer-social a, .skip-link:focus';
    const bad: string[] = [];
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const checkbox = el instanceof HTMLInputElement && el.type === 'checkbox';
      const min = 44;
      // A checkbox is sized by its label row, which is what a finger hits.
      const box = checkbox ? (el.closest('label') ?? el).getBoundingClientRect() : r;
      if (box.height < min - 0.5 || box.width < min - 0.5) {
        bad.push(
          `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(box.width)}x${Math.round(box.height)}`,
        );
      }
    }
    return bad;
  });
  expect(small).toEqual([]);
}
