// MSW handlers shaped by contract/openapi.yaml (1.11.0). Neutral sample data only.
import { http, HttpResponse } from 'msw';
import type { Health, PublicBranches, PublicCategories } from '@/api/client';

const health: Health = { status: 'ok', database: 'ok' };
const categories: PublicCategories = [
  { id: 1, name: 'Category One', item_count: 4 },
  { id: 2, name: 'Category Two', item_count: 2 },
];
const branches: PublicBranches = [
  { id: 1, name: 'Branch One', code: 'BR1' },
  { id: 2, name: 'Branch Two', code: 'BR2' },
];

// Any origin: the base URL differs between local and CI.
export const handlers = [
  http.get('*/health/', () => HttpResponse.json(health)),
  http.get('*/api/v1/public/categories/', () => HttpResponse.json(categories)),
  http.get('*/api/v1/public/branches/', () => HttpResponse.json(branches)),
];
