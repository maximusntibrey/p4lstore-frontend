# Decision log (storefront)

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-08 | Third project `./p4lstore-frontend`, own repo | Owner approval (CR17, tasks.md). |
| 2026-12-11 | Next.js 16.5.1 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3 | `next` latest on npm 2026-12-11; TypeScript pinned to the same 5.9.3 as the inventory app (the 7.x line is not used). |
| 2026-12-11 | Plain CSS with the inventory tokens (orange #C2410C, tint #FFF7ED, Bebas Neue, Inter via @fontsource); no UI library or Tailwind | Fewest dependencies; tasks.md section 2 has no approved CSS framework for this repo. |
| 2026-12-11 | Typed client is `openapi-typescript` types plus a small fetch wrapper (`src/api/client.ts`); no `openapi-fetch` | Avoids an extra dependency. |
| 2026-12-11 | Mock mode is MSW in Node, started from `src/instrumentation.ts`; API calls are made by the server only | Pages are server rendered; the browser never calls the backend, so the API key stays server side. |
| 2026-12-11 | Mock by default only outside production; a production build defaults to `real` | A live site must never serve sample data by accident. |
| 2026-12-11 | Security headers in `next.config.ts` (nosniff, referrer policy, frame deny, HSTS, Permissions-Policy, CSP) | CSP added in the fix log below; WST1.2 may tighten it. |
| 2026-12-11 | Playwright (360 px browser layout, keyboard e2e) not added yet; 360 px and tap-size rules are checked on the stylesheet in Vitest | Playwright is in tasks.md T.22 but needs a browser download; real-browser 360 px and keyboard e2e are added with WST1.2, when there are pages worth testing (OQ-WST1-1). |
| 2026-12-11 | CI mirrors the inventory app: check job plus a gitleaks `secrets` job; Dependabot weekly | Same rules in all projects. Staging service and hosting plan: OST1.1 notes below. |

## OST1.1: CI, staging and environment plan (host-agnostic)

- CI: `.github/workflows/ci.yml` runs `npm ci && npm run check` on pull requests and pushes to `sprint/**`, `develop`, `main`, plus a gitleaks history scan.
- Runtime: Node >= 26, `npm run build` then `npm start` (port from `PORT`, default 3000). Liveness: `GET /healthz`. No Dockerfile yet; it is added with the first staging deploy so the base image is pinned by digest then.
- Environment variables (server side only): `STORE_API_MODE` (`real` on staging and production), `STORE_API_URL` (backend origin), `STORE_API_KEY` (created in the inventory app, kept in the host's secret store), `NEXT_PUBLIC_SITE_URL`.
- Staging: a separate Node service pointing at the staging backend. Creating it, and anything production, needs the owner's go-ahead.

## Fix log (review findings, 2026-12-11)

- FIX-1: `apiMode()` returns `real` whenever NODE_ENV=production, even with STORE_API_MODE=mock, so `register()` never loads `mocks/server` there. `.env.example` says mock is dev only. Tests in `tests/api.test.ts`.
- FIX-2: `ci.yml` has top-level `permissions: contents: read` (test in `tests/hardening.test.ts`). Actions stay pinned by version tag (`@v4`), not commit SHA: accepted for now; Dependabot updates them.
- FIX-3: added Strict-Transport-Security, Permissions-Policy and a CSP (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, self-hosted fonts). Next.js hydration needs `'unsafe-inline'` for scripts and styles until a nonce setup exists (WST1.2); `'unsafe-eval'` and websockets only outside production.
- FIX-5: in production `/status` shows one Store row (OK or Degraded) and no data-source line or API/database detail.
