// Typed read-only client. Types come from src/api/schema.d.ts (generated from contract/openapi.yaml).
import type { components, paths } from './schema';
import { apiBase, apiKey } from '@/config';

type Json<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer T } } } };
}
  ? T
  : never;

export type Health = Json<'/health/'>;
export type PublicCategories = Json<'/api/v1/public/categories/'>;
export type PublicBranches = Json<'/api/v1/public/branches/'>;
export type PublicItemPage = Json<'/api/v1/public/items/'>;
export type PublicItem = components['schemas']['PublicItem'];
export type PublicItemDetail = Json<'/api/v1/public/items/{id}/'>;
export type PublicAvailability = PublicItemDetail['availability'];

/** Seconds the storefront keeps a catalogue answer before asking the API again (timed revalidation). */
export const REVALIDATE_SECONDS = 60;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiGet<T>(path: string, init?: { revalidate?: number | false }): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const key = apiKey();
  if (key) headers['X-Api-Key'] = key;
  const res = await fetch(`${apiBase()}${path}`, {
    headers,
    next: { revalidate: init?.revalidate ?? REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new ApiError(res.status, `Request failed (${res.status})`);
  return (await res.json()) as T;
}

export const getHealth = () => apiGet<Health>('/health/', { revalidate: 0 });
export const getPublicCategories = () => apiGet<PublicCategories>('/api/v1/public/categories/');
export const getPublicBranches = () => apiGet<PublicBranches>('/api/v1/public/branches/');

export interface CatalogueQuery {
  q?: string;
  category_id?: number;
  branch_id?: number;
  in_stock?: 'true';
  featured?: 'true';
  page?: number;
  page_size?: number;
}

export function getPublicItems(query: CatalogueQuery = {}): Promise<PublicItemPage> {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  return apiGet<PublicItemPage>(`/api/v1/public/items/${qs ? `?${qs}` : ''}`);
}

/** The product, or null when it is not public (the API answers 404 for unpublished and unknown ids). */
export async function getPublicItem(id: number): Promise<PublicItemDetail | null> {
  try {
    return await apiGet<PublicItemDetail>(`/api/v1/public/items/${id}/`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export const isBusy = (e: unknown): boolean => e instanceof ApiError && e.status === 429;
