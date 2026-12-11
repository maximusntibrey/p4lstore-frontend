// Typed read-only client. Types come from src/api/schema.d.ts (generated from contract/openapi.yaml).
import type { paths } from './schema';
import { apiBase, apiKey } from '@/config';

type Json<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer T } } } };
}
  ? T
  : never;

export type Health = Json<'/health/'>;
export type PublicCategories = Json<'/api/v1/public/categories/'>;
export type PublicBranches = Json<'/api/v1/public/branches/'>;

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
    next: { revalidate: init?.revalidate ?? 30 },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new ApiError(res.status, `Request failed (${res.status})`);
  return (await res.json()) as T;
}

export const getHealth = () => apiGet<Health>('/health/', { revalidate: 0 });
export const getPublicCategories = () => apiGet<PublicCategories>('/api/v1/public/categories/');
export const getPublicBranches = () => apiGet<PublicBranches>('/api/v1/public/branches/');
