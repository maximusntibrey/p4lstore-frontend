import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string) => readFileSync(p, 'utf8');

describe('contract copy', () => {
  const yaml = read('contract/openapi.yaml');
  it('is 1.20.0 and has the public catalogue paths', () => {
    expect(yaml).toMatch(/^ {2}version: 1\.20\.0$/m);
    for (const p of [
      '/health/',
      '/api/v1/public/categories/',
      '/api/v1/public/branches/',
      '/api/v1/public/items/',
      '/api/v1/public/items/{id}/',
      '/api/v1/public/content/',
    ]) {
      expect(yaml).toContain(`  ${p}:`);
    }
  });
  it('generated types exist for the public paths', () => {
    expect(read('src/api/schema.d.ts')).toContain('"/api/v1/public/categories/"');
  });
});

describe('design tokens and 360 px rules (stylesheet)', () => {
  const css = read('src/styles/globals.css');
  it('defines the CR19 brief tokens as variables, with self-hosted fonts', () => {
    for (const t of [
      '--orange: #ff6a13',
      '--orange-hover: #e85a00',
      '--orange-tint: #fff0e6',
      '--navy: #0f1b3d',
      '--navy-2: #1b2b5e',
      '--page: #faf8f5',
      '--peach: #f6eee8',
      '--blue-tint: #edf3f9',
      '--grey-tint: #f2f2f2',
      '--border: #ece7e1',
      '--text: #5b6475',
      '--faint: #9aa1af',
      '--star: #ffa726',
      '--container: 1240px',
      '--r-sm: 10px',
      '--r-md: 16px',
      '--r-lg: 24px',
      '--r-pill: 999px',
    ]) {
      expect(css).toContain(t);
    }
    expect(css).toContain("'Plus Jakarta Sans'");
    expect(css).toContain("'Caveat'");
    expect(css).toContain('prefers-reduced-motion: reduce');
  });
  it('keeps colours out of components: hex values live only in :root', () => {
    const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const afterRoot = noComments.slice(noComments.indexOf('*,\n*::before'));
    expect(afterRoot.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
  });
  it('loads fonts from the packages, never from a CDN', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain('@fontsource/plus-jakarta-sans');
    expect(layout).toContain('@fontsource/caveat');
    expect(css).not.toMatch(/https?:\/\//);
    expect(layout).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });
  it('keeps tap targets at 44 px and blocks sideways scroll', () => {
    expect(css).toContain('--tap: 44px');
    expect(css).toMatch(/min-height: var\(--tap\)/);
    expect(css).toMatch(/overflow-x: hidden/);
  });
  it('has no fixed width wider than a 360 px screen', () => {
    for (const m of css.matchAll(/(?<![-\w(])(?:min-)?width:\s*(\d+)px/g)) {
      expect(Number(m[1])).toBeLessThanOrEqual(360);
    }
  });
});
