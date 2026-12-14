import type { PublicAvailability } from '@/api/client';

/** "1250.00" -> "GHS 1,250.00". String work only: no floating point on money. */
export function formatPrice(value: string | null | undefined): string {
  const m = /^(\d+)\.(\d{2})$/.exec(value ?? '');
  if (!m) return 'Price not available';
  return `GHS ${m[1].replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${m[2]}`;
}

export interface AvailabilityInfo {
  label: string;
  /** A shape character shown beside the text so the state never depends on colour alone. */
  symbol: string;
  className: 'ok' | 'few' | 'bad';
  schema: string;
}

const AVAILABILITY: Record<PublicAvailability, AvailabilityInfo> = {
  in_stock: {
    label: 'In stock',
    symbol: '\u2713',
    className: 'ok',
    schema: 'https://schema.org/InStock',
  },
  few: {
    label: 'Only a few left',
    symbol: '!',
    className: 'few',
    schema: 'https://schema.org/LimitedAvailability',
  },
  out_of_stock: {
    label: 'Out of stock',
    symbol: '\u2717',
    className: 'bad',
    schema: 'https://schema.org/OutOfStock',
  },
};

export function availabilityInfo(a: PublicAvailability | undefined): AvailabilityInfo {
  return AVAILABILITY[a ?? 'out_of_stock'] ?? AVAILABILITY.out_of_stock;
}

/** Only https addresses and site paths are used as picture sources (no plain http, no protocol-relative). */
export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^\/(?!\/)/.test(url)) return url;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/**
 * JSON for a `<script type="application/ld+json">` text child. `<`, `>` and `&` are written as
 * unicode escapes, so no value (staff-entered product text) can close the tag or open a comment.
 */
export function jsonLdText(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function humanizeKey(key: string): string {
  const s = key.replace(/[_-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Plain text of an attribute value, or null when it is not a simple value. */
export function attributeText(v: unknown): string | null {
  if (typeof v === 'string') return v.trim() || null;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return null;
}

/**
 * Attribute keys the public product page may show. Anything else (cost, minimum, quantity,
 * reorder or any staff-only field that leaks into `attributes`) is dropped.
 */
const PUBLIC_SPEC_KEYS = new Set([
  'brand',
  'model',
  'condition',
  'grade',
  'colour',
  'color',
  'cpu',
  'processor',
  'ram',
  'memory',
  'storage',
  'ssd',
  'hdd',
  'drive',
  'gpu',
  'graphics',
  'screen',
  'screen_size',
  'display',
  'resolution',
  'os',
  'operating_system',
  'keyboard',
  'battery',
  'weight',
  'ports',
  'connectivity',
  'webcam',
  'warranty',
  'type',
  'size',
  'capacity',
]);

export function isPublicSpecKey(key: string): boolean {
  return PUBLIC_SPEC_KEYS.has(
    key
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_'),
  );
}
