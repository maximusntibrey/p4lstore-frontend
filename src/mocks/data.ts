// Neutral sample catalogue for mock mode and tests. Shaped by contract 1.16.0: it carries no minimum
// price, cost, quantity or reorder level, exactly like the public API.
import type { PublicAvailability } from '@/api/client';

export const BRANCHES = [
  { id: 1, name: 'Branch One', code: 'BR1' },
  { id: 2, name: 'Branch Two', code: 'BR2' },
];

export interface SampleItem {
  id: number;
  sku: string;
  name: string;
  description: string;
  categoryId: number;
  basePrice: number;
  availability: PublicAvailability;
  featured: boolean;
  image: string | null;
  attributes: Record<string, string>;
}

export const CATEGORIES = [
  { id: 1, name: 'Category One' },
  { id: 2, name: 'Category Two' },
];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export const ITEMS: SampleItem[] = Array.from({ length: 26 }, (_, i) => {
  const id = i + 1;
  const availability: PublicAvailability =
    id % 5 === 0 ? 'out_of_stock' : id % 7 === 0 ? 'few' : 'in_stock';
  return {
    id,
    sku: `SKU-${String(id).padStart(4, '0')}`,
    name: `Laptop Model ${pad(id)}`,
    description: `Sample description for laptop model ${pad(id)}. Checked and tested.`,
    categoryId: id % 2 === 1 ? 1 : 2,
    basePrice: 500 + id * 25,
    availability,
    featured: id <= 3,
    image: id % 2 === 1 ? '/sample-laptop.svg' : null,
    attributes: {
      name: `Laptop Model ${pad(id)}`,
      brand: id % 2 ? 'Brand A' : 'Brand B',
      ram: '8 GB',
    },
  };
});

export const money = (n: number): string => `${n.toFixed(2)}`;

/** Availability at one branch: branch 2 alternates so the three states appear on detail pages. */
export function availabilityAt(item: SampleItem, branchId: number): PublicAvailability {
  if (branchId === 1) return item.availability;
  if (item.availability === 'out_of_stock') return 'in_stock';
  return item.id % 2 === 0 ? 'out_of_stock' : item.availability;
}

export const priceAt = (item: SampleItem, branchId: number): string =>
  money(item.basePrice + (branchId === 2 ? 50 : 0));

export function categoryCounts() {
  return CATEGORIES.map((c) => ({
    ...c,
    item_count: ITEMS.filter((i) => i.categoryId === c.id).length,
  }));
}
