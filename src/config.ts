// Server-side settings. Read lazily so tests can change the environment.
export type ApiMode = 'mock' | 'real';

export function apiMode(): ApiMode {
  // Production is always real: STORE_API_MODE=mock is ignored there. Elsewhere an explicit
  // setting wins; unset means mock.
  if (process.env.NODE_ENV === 'production') return 'real';
  const set = process.env.STORE_API_MODE;
  if (set === 'mock' || set === 'real') return set;
  return 'mock';
}

export function apiBase(): string {
  return (process.env.STORE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
}

export function apiKey(): string | undefined {
  const key = process.env.STORE_API_KEY;
  return key && !key.startsWith('replace-me') ? key : undefined;
}
