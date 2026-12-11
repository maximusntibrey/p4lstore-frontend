import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import config from '../next.config';

afterEach(() => vi.unstubAllEnvs());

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
    const csp = (await headerMap())['Content-Security-Policy'];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).not.toContain('unsafe-eval');
  });

  it('development CSP allows eval for Next.js tooling only', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect((await headerMap())['Content-Security-Policy']).toContain('unsafe-eval');
  });
});
