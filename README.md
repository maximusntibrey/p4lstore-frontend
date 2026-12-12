# Payless4Laptops Online Store: storefront

Next.js (App Router) + TypeScript, server-rendered, mobile-first. Third independent project (CR17): own repo, own contract copy, own check. The only link to the backend is `contract/openapi.yaml`. Plan: `../docs/STOREFRONT_PLAN.md` (workspace); task rows WST1.1 (done), WST1.2 onward in the workspace `tasks.md`.

## Status

WST1.1, OST1.1 and WST1.2 built: home, product list with search and filters, product detail, categories, branch locator, sitemap, robots, structured data, `/status`, `/healthz`, typed client, MSW mock mode, CI, Playwright e2e. Cart, accounts and CMS pages come later. Contract copy: 1.16.0.

## Run it locally (Windows)

1. Install Node.js (version in `.nvmrc`, currently 26) from nodejs.org.
2. In PowerShell, from this folder: `powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1` (copies `.env.example` to `.env`, runs `npm ci` if needed, starts the dev server).
3. Open http://localhost:3000. No backend is needed: the default mode is `mock`.

Or manually: `npm ci`, `copy .env.example .env`, `npm run dev`.

## Modes (`STORE_API_MODE` in `.env`)

- `mock`: MSW (server side, started by `src/instrumentation.ts`) answers API calls from handlers shaped by the contract. Default in development when unset.
- `real`: the server calls `STORE_API_URL` (default `http://localhost:8000`), sending `X-Api-Key` from `STORE_API_KEY` when set. A production build is always `real` unless the mode is set explicitly. The key stays on the server; it is never sent to the browser.

## Commands

| Command                           | What it does                                                                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Next.js dev server on port 3000                                                                                                              |
| `npm run check`                   | lint, format check, types, contract drift, tests, audit, build (green before every tick)                                                     |
| `npm run e2e`                     | Playwright at 1280 px and 360 px against a production build and a mock backend (first time: `npx playwright install chromium`)               |
| `npm run e2e:mock`                | Playwright smoke test of mock mode (`next dev`, MSW, no backend)                                                                             |
| `npm run test`                    | Vitest (dot reporter): components, axe, keyboard, MSW API, layout rules                                                                      |
| `npm run contract:sync -- <path>` | Copy the published contract and regenerate `src/api/schema.d.ts`. Example: `npm run contract:sync -- ../eqp4l-backend/docs/api/openapi.yaml` |
| `npm run contract:gen`            | Regenerate the typed client from the local copy                                                                                              |

Contract sync is a deliberate step, never automatic. No imports, symlinks or relative paths to the backend folder at build or run time.

## Lighthouse (manual)

Not installed in the project (heavy). With a production build running (`npm run build`, then `STORE_API_MODE=real STORE_API_URL=http://127.0.0.1:3101 STORE_API_KEY=x npx next start --port 3100` and `MOCK_API_KEY=x node scripts/mock-backend.mjs` in another terminal):

`npx -y lighthouse@13.8.0 http://localhost:3100/products --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo` (add `--preset=desktop` for desktop).

Budget: accessibility 100, best practices at least 95, SEO at least 95, performance at least 80 on mobile and 95 on desktop. Measured 2026-12-11 (sample data, local): mobile performance 84 to 87, desktop 100, accessibility 100, best practices 100, SEO 100 on `/products`, `/products/7` and `/branches`; mobile LCP 0.8 to 1.9 s, CLS at most 0.043, TBT 0.5 to 0.6 s (the Next.js runtime). `e2e/shop.spec.ts` enforces a byte budget (HTML under 80 KB, scripts under 520 KB raw, CSS under 120 KB, fewer than 25 requests).

## Secret scanning (gitleaks)

`pip install pre-commit==4.7.0`, then `pre-commit install` (`scripts/dev.ps1` does it when `pre-commit` is on PATH). CI job `secrets` scans the full history with the pinned gitleaks. No secrets in code: `.env.example` holds placeholders only.

## Node version

`.nvmrc` (26) is the single source for CI and `engines`.

## Docs

`docs/DECISIONS.md` (decision log), `docs/SKILLS.md` (install register and testing notes).
