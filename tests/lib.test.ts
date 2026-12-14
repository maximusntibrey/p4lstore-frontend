import { describe, expect, it } from 'vitest';
import { formatPrice, availabilityInfo, safeImageUrl, jsonLdText, humanizeKey } from '@/lib/format';
import { parseCatalogueQuery, catalogueHref, PAGE_SIZE } from '@/lib/catalogue';

describe('formatPrice', () => {
  it('groups thousands and keeps two decimals without floating point', () => {
    expect(formatPrice('1250.00')).toBe('GHS 1,250.00');
    expect(formatPrice('999999999.50')).toBe('GHS 999,999,999.50');
    expect(formatPrice('75.00')).toBe('GHS 75.00');
  });
  it('says so when there is no price instead of showing zero', () => {
    expect(formatPrice(null)).toBe('Price not available');
    expect(formatPrice(undefined)).toBe('Price not available');
    expect(formatPrice('not money')).toBe('Price not available');
  });
});

describe('availabilityInfo', () => {
  it('has a text label and a symbol for each of the three states, never a number', () => {
    expect(availabilityInfo('in_stock')).toMatchObject({ label: 'In stock' });
    expect(availabilityInfo('few')).toMatchObject({ label: 'Only a few left' });
    expect(availabilityInfo('out_of_stock')).toMatchObject({ label: 'Out of stock' });
    for (const a of ['in_stock', 'few', 'out_of_stock'] as const) {
      expect(availabilityInfo(a).symbol).toMatch(/\S/);
      expect(availabilityInfo(a).label).not.toMatch(/\d/);
    }
  });
});

describe('safeImageUrl', () => {
  it('allows https, http and site paths; refuses script and data urls', () => {
    expect(safeImageUrl('https://img.example/a.jpg')).toBe('https://img.example/a.jpg');
    expect(safeImageUrl('/sample-laptop.svg')).toBe('/sample-laptop.svg');
    expect(safeImageUrl('javascript:alert(1)')).toBeNull();
    expect(safeImageUrl('data:text/html,x')).toBeNull();
    expect(safeImageUrl('//evil.example/x.png')).toBeNull();
    expect(safeImageUrl('http://img.example/a.jpg')).toBeNull();
    expect(safeImageUrl('http://localhost:8000/media/a.jpg')).toBeNull();
    expect(safeImageUrl(null)).toBeNull();
    expect(safeImageUrl('')).toBeNull();
  });
});

describe('jsonLdText', () => {
  it('cannot close the script tag or start an html comment', () => {
    const out = jsonLdText({ a: '</script><script>alert(1)</script><!--' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).a).toBe('</script><script>alert(1)</script><!--');
  });
});

describe('humanizeKey', () => {
  it('turns an attribute key into a label', () => {
    expect(humanizeKey('screen_size')).toBe('Screen size');
  });
});

describe('parseCatalogueQuery', () => {
  it('keeps only valid values and fixes the page size', () => {
    expect(
      parseCatalogueQuery({
        q: '  lap  ',
        category_id: '2',
        branch_id: '1',
        in_stock: 'true',
        page: '3',
      }),
    ).toEqual({
      q: 'lap',
      category_id: 2,
      branch_id: 1,
      in_stock: 'true',
      page: 3,
      page_size: PAGE_SIZE,
    });
  });
  it('drops junk, arrays, negatives and absurd pages', () => {
    expect(
      parseCatalogueQuery({
        q: ['a', 'b'],
        category_id: '-1',
        branch_id: 'x',
        in_stock: 'false',
        page: '99999',
      }),
    ).toEqual({ page: 1, page_size: PAGE_SIZE });
    expect(parseCatalogueQuery({ q: 'x'.repeat(500) }).q).toHaveLength(100);
  });
});

describe('catalogueHref', () => {
  it('builds a link that keeps the filters and drops empty ones', () => {
    expect(catalogueHref('/products', { q: 'a b', in_stock: 'true', page: 2 })).toBe(
      '/products?q=a+b&in_stock=true&page=2',
    );
    expect(catalogueHref('/products', { page: 1 })).toBe('/products');
  });
});
