import { afterEach, describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { ApiError, getHealth, getPublicBranches, getPublicCategories } from '@/api/client';
import { apiKey, apiMode } from '@/config';

afterEach(() => vi.unstubAllEnvs());

describe('typed client against MSW (contract-shaped mocks)', () => {
  it('reads health, categories and branches', async () => {
    expect(await getHealth()).toEqual({ status: 'ok', database: 'ok' });
    const cats = await getPublicCategories();
    expect(cats[0]).toMatchObject({
      id: 1,
      name: expect.any(String),
      item_count: expect.any(Number),
    });
    const branches = await getPublicBranches();
    expect(branches[0]).toMatchObject({ id: 1, code: 'BR1' });
  });

  it('raises ApiError with the status on a rejected request', async () => {
    server.use(
      http.get('*/api/v1/public/categories/', () => new HttpResponse(null, { status: 429 })),
    );
    await expect(getPublicCategories()).rejects.toMatchObject({ status: 429 });
    await expect(getPublicCategories()).rejects.toBeInstanceOf(ApiError);
  });

  it('sends the API key header only when a real key is set', async () => {
    let seen: string | null = 'unset';
    server.use(
      http.get('*/health/', ({ request }) => {
        seen = request.headers.get('x-api-key');
        return HttpResponse.json({ status: 'ok', database: 'ok' });
      }),
    );
    vi.stubEnv('STORE_API_KEY', 'replace-me-with-a-key');
    await getHealth();
    expect(seen).toBeNull();
    vi.stubEnv('STORE_API_KEY', 'test-key-123');
    await getHealth();
    expect(seen).toBe('test-key-123');
  });
});

describe('config', () => {
  it('honours an explicit mode and defaults to real in production', () => {
    vi.stubEnv('STORE_API_MODE', 'real');
    expect(apiMode()).toBe('real');
    vi.stubEnv('STORE_API_MODE', '');
    vi.stubEnv('NODE_ENV', 'production');
    expect(apiMode()).toBe('real');
    vi.stubEnv('NODE_ENV', 'development');
    expect(apiMode()).toBe('mock');
  });

  it('never honours mock mode in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('STORE_API_MODE', 'mock');
    expect(apiMode()).toBe('real');
  });

  it('register() does not start the mock server in production', async () => {
    vi.resetModules();
    const listen = vi.fn();
    vi.doMock('@/mocks/server', () => ({ server: { listen } }));
    vi.doMock('../src/mocks/server', () => ({ server: { listen } }));
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('STORE_API_MODE', 'mock');
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');
    const { register } = await import('../src/instrumentation');
    await register();
    expect(listen).not.toHaveBeenCalled();
    vi.doUnmock('@/mocks/server');
    vi.doUnmock('../src/mocks/server');
  });

  it('treats a missing or placeholder key as no key', () => {
    vi.stubEnv('STORE_API_KEY', '');
    expect(apiKey()).toBeUndefined();
    vi.stubEnv('STORE_API_KEY', 'replace-me-with-a-key');
    expect(apiKey()).toBeUndefined();
  });
});
