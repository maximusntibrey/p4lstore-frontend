import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import config from '../next.config';
import { proxy } from '@/proxy';

afterEach(() => vi.unstubAllEnvs());

function proxyCsp(): string {
  return proxy(new NextRequest('http://localhost/')).headers.get('Content-Security-Policy') ?? '';
}

async function headerMap(): Promise<Record<string, string>> {
  const rules = await config.headers!();
  return Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));
}

describe('CI workflow lint', () => {
  const yml = readFileSync('.github/workflows/ci.yml', 'utf8');
  it('declares read-only token permissions at the top level', () => {
    expect(yml).toMatch(/^permissions:\s*\n\s+contents: read\s*$/m);
    expect(yml.indexOf('permissions:')).toBeLessThan(yml.indexOf('jobs:'));
  });
});

describe('security headers', () => {
  it('sets HSTS, Permissions-Policy and the base headers', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const h = await headerMap();
    expect(h['Strict-Transport-Security']).toMatch(/max-age=\d{7,}/);
    expect(h['Permissions-Policy']).toContain('camera=()');
    expect(h['X-Content-Type-Options']).toBe('nosniff');
  });

  it('production CSP forbids framing and eval, allows self fonts', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const csp = proxyCsp();
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).not.toContain('unsafe-eval');
  });

  it('development CSP allows eval for Next.js tooling only', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(proxyCsp()).toContain('unsafe-eval');
  });

  it('adds the STORE_API_URL origin to img-src when set only at runtime', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('STORE_API_URL', '');
    expect(proxyCsp()).not.toContain('api.example.test');
    vi.stubEnv('STORE_API_URL', 'https://api.example.test/some/path');
    const img = proxyCsp()
      .split('; ')
      .find((d) => d.startsWith('img-src'));
    expect(img).toContain('https://api.example.test');
    expect(img).not.toContain('/some/path');
  });

  it('keeps CSP out of next.config so it is not frozen at build time', async () => {
    expect(Object.keys(await headerMap())).not.toContain('Content-Security-Policy');
  });
});
