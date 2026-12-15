# Payless4Laptops Online Store: storefront

Next.js (App Router) + TypeScript, server-rendered, mobile-first. Third independent project (CR17): own repo, own contract copy, own check. The only link to the backend is `contract/openapi.yaml`. Plan: `../docs/STOREFRONT_PLAN.md` (workspace); task rows WST1.1 (done), WST1.2 onward in the workspace `tasks.md`.

## Status

WST1.1, OST1.1 and WST1.2 built: home, product list with search and filters, product detail, categories, branch locator, sitemap, robots, structured data, `/status`, `/healthz`, typed client, MSW mock mode, CI, Playwright e2e. WST6.1 built (design system and shell, draft legal pages). Cart, accounts, the CMS-driven home page (WST6.2) and the page re-skins (WST6.3) come later. Contract copy: see `contract/openapi.yaml` (`info.version`).

## Run it locally (Windows)

1. Install Node.js (version in `.nvmrc`, currently 26) from nodejs.org.
2. In PowerShell, from this folder: `powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1` (copies `.env.example` to `.env`, runs `npm ci` if needed, starts the dev server).
3. Open http://localhost:3000. No backend is needed: the default mode is `mock`.

Or manually: `npm ci`, `copy .env.example .env`, `npm run dev`.

## Modes (`STORE_API_MODE` in `.env`)

- `mock`: MSW (server side, started by `src/instrumentation.ts`) answers API calls from handlers shaped by the contract. Default in development when unset.
- `real`: the server calls `STORE_API_URL` (default `http://localhost:8000`), sending `X-Api-Key` from `STORE_API_KEY` when set. A production build is always `real` unless the mode is set explicitly. The key stays on the server; it is never sent to the browser.

## Swap the brand, colours and categories

Nothing about the look or the store identity is hardcoded in components.

- **Name, tagline, contact, social links, footer links, trust-strip text:** `src/brand.ts`. Everything marked PLACEHOLDER is dummy data (owner decision OQ-ST6-4); replace it there. An empty social `url` hides that icon. WST6.2 and the admin Store section move menus, footer text and social links to the CMS.
- **Colours, radii, shadows, container width, spacing:** the variables at the top of `src/styles/globals.css` (`--orange`, `--navy`, `--page`, `--r-md`, `--shadow-md`, `--container` and so on). Components only use variables; a test fails if a hex colour appears outside `:root`. Orange text and links use `--orange-text` (AA contrast); the primary button is orange with navy text for the same reason (see docs/DECISIONS.md, OQ-WST6-1).
- **Fonts:** self-hosted `@fontsource` packages imported in `src/app/layout.tsx`; change the `--font-body` and `--font-hand` variables with them. No request ever goes to a font CDN.
- **Logo:** the round mark in `SiteHeader.tsx` (`.brand__mark`) is an icon; replace it with an image or SVG there.
- **Categories:** never hardcoded. The header "Categories" menu, the home page and the category pages read the catalogue (`getPublicCategories`), so adding or renaming a category in the staff app changes the store within a minute (`REVALIDATE_SECONDS`). Category tile pictures arrive with BST6.1; until then a tile shows an icon.
- **Legal pages:** text is in `src/content/legal.ts`. Each page has one `approved` flag (default `false`: draft banner and `noindex`). Set it to `true` only after the owner's lawyer has approved the text and every `[bracketed placeholder]` is filled in; a page that still has a placeholder stays a draft even if the flag is on.
- **Style guide:** `/styleguide` (development and tests only, 404 in a production build) shows every shared component: Button, Badge, ProductCard, CategoryTile, SectionHeader, BenefitItem.
- **Newsletter:** the footer form calls `src/lib/newsletter.ts`. Mock mode accepts a valid address without storing it; real mode says sign-up is not open until the backend API (BST6.2) is wired in there.

## Commands

| Command                           | What it does                                                                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Next.js dev server on port 3000                                                                                                              |
| `npm run check`                   | lint, format check, types, contract drift, tests, audit, build (green before every tick)                                                     |
| `npm run e2e`                     | Playwright at 1280 px and 360 px against a production build and a mock backend (first time: `npx playwright install chromium`)               |
| `npm run e2e:mock`                | Playwright in mock mode (`next dev`, MSW, no backend) at 1280, 768 and 360 px; also writes the design-review screenshots to `docs/screens/`  |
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
