import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string) => readFileSync(p, 'utf8');

describe('contract copy', () => {
  const yaml = read('contract/openapi.yaml');
  it('is 1.11.0 and has the public catalogue paths', () => {
    expect(yaml).toMatch(/^ {2}version: 1\.11\.0$/m);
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
  it('uses the shared orange tokens', () => {
    expect(css).toContain('--accent: #c2410c');
    expect(css).toContain('--accent-tint: #fff7ed');
    expect(css).toContain("'Bebas Neue'");
    expect(css).toContain("'Inter'");
  });
  it('keeps tap targets at 44 px and blocks sideways scroll', () => {
    expect(css).toContain('--tap: 44px');
    expect(css).toMatch(/min-height: var\(--tap\)/);
    expect(css).toMatch(/overflow-x: hidden/);
  });
  it('has no fixed width wider than a 360 px screen', () => {
    for (const m of css.matchAll(/(?<![-\w])(?:min-)?width:\s*(\d+)px/g)) {
      expect(Number(m[1])).toBeLessThanOrEqual(360);
    }
  });
});
