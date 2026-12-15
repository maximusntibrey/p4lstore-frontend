// Neutral sample catalogue for mock mode and tests. Shaped by contract 1.20.0: it carries no minimum
// price, cost, quantity or reorder level, exactly like the public API.
import type { PublicAvailability } from '@/api/client';

const WEEK_HOURS = [0, 1, 2, 3, 4, 5].map((day) => ({
  day,
  opens: '09:00',
  closes: day === 5 ? '15:00' : '18:00',
}));

export const BRANCHES = [
  {
    id: 1,
    name: 'Branch One',
    code: 'BR1',
    address: '12 Sample Road, Sample Town',
    phone: '+233 20 000 0001',
    map_url: 'https://maps.example.com/branch-one',
    opening_hours: WEEK_HOURS,
    pickup_enabled: true,
  },
  {
    id: 2,
    name: 'Branch Two',
    code: 'BR2',
    address: '34 Example Street, Example City',
    phone: '+233 20 000 0002',
    map_url: '',
    opening_hours: WEEK_HOURS,
    pickup_enabled: false,
  },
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
  bestSeller: boolean;
  newArrival: boolean;
  image: string | null;
  attributes: Record<string, string>;
}

export const CATEGORIES = [
  { id: 1, name: 'Category One' },
  { id: 2, name: 'Category Two' },
];

export const slugOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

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
    bestSeller: id > 3 && id <= 6,
    newArrival: id > 6 && id <= 9,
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
