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
| 2026-12-11 | (Superseded by the WST1.2 rows below: Playwright added.) Playwright (360 px browser layout, keyboard e2e) not added yet; 360 px and tap-size rules are checked on the stylesheet in Vitest | Playwright is in tasks.md T.22 but needs a browser download; real-browser 360 px and keyboard e2e are added with WST1.2, when there are pages worth testing (OQ-WST1-1). |
| 2026-12-11 | CI mirrors the inventory app: check job plus a gitleaks `secrets` job; Dependabot weekly | Same rules in all projects. Staging service and hosting plan: OST1.1 notes below. |
| 2026-12-11 | WST1.2: URLs `/products`, `/products/[id]`, `/categories`, `/categories/[id]`, `/branches`, `/sitemap.xml`, `/robots.txt`; ids not slugs | The contract has no slug field; adding one is a contract change (owner). |
| 2026-12-11 | Timed revalidation: every API call uses `next.revalidate = 60` (REVALIDATE_SECONDS); product pages also `revalidate = 60` (built on first request, then in the background); list, category, branch, home and sitemap pages are `force-dynamic` because they read the query string or must not call the API at build time | `next build` has no backend and no mock (production is always real), so a prerendered list page would fail the build or cache an empty answer. |
| 2026-12-11 | Filters are a plain GET form (no client JavaScript); search, category, branch and "in stock only" map to `q`, `category_id`, `branch_id`, `in_stock`; the query string is parsed and clamped (`src/lib/catalogue.ts`) before it reaches the API | Works without JS, keyboard friendly, nothing hostile is forwarded. |
| 2026-12-11 | Availability is shown as symbol plus words (In stock / Only a few left / Out of stock), never a number; price is the maximum only (`GHS 1,250.00`, string formatting, no floats) | Contract rules; status never by colour alone. |
| 2026-12-11 | Structured data: Product + Offer + BreadcrumbList on products, WebSite + SearchAction on home, written as a text child of `<script type="application/ld+json">` by `JsonLd`, with `<`, `>` and `&` escaped; dangerouslySetInnerHTML stays banned | React does not HTML-escape script text, so escaping in `jsonLdText` is what stops a staff-entered description closing the tag (unit-tested). |
| 2026-12-11 | Filtered, searched, branch or in-stock list views are `noindex,follow`; plain list and category pages are canonical; unknown or unpublished product is a real 404 with noindex | Avoids thin duplicate pages; same 404 as the API gives. |
| 2026-12-11 | `metadataBase` from `NEXT_PUBLIC_SITE_URL`; CSP `img-src` gains the `STORE_API_URL` origin (product pictures come from the backend host); pictures use a plain `<img>` with alt text, width and height, and only http(s) or site-path sources | Lighthouse flagged relative canonicals and the missing icon. Next image optimiser would proxy backend images. |
| 2026-12-11 | e2e runs a production build in real-API mode against `scripts/mock-backend.mjs` (the MSW handlers served over HTTP, accepts only the e2e key); `npm run e2e:mock` runs `next dev` in MSW mock mode with no backend | Tests the real production code path and proves the key is sent by the server only; mock mode is tested separately. Not part of `npm run check` (needs a browser); CI has its own `e2e` job. |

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

## Fix log (review round 2, 2026-12-12)

- FIX-1: the CSP moved from `next.config.ts` `headers()` (frozen at build time) to `src/proxy.ts`, built per request by `src/lib/csp.ts`, so `STORE_API_URL` set only at runtime still adds its origin to `img-src`. Other security headers stay in `next.config.ts`. Tests in `tests/hardening.test.ts`.
- FIX-2: the product page shows only attribute keys in an allow-list (`isPublicSpecKey` in `src/lib/format.ts`: brand, ram, storage, cpu, screen, condition and similar). Cost, minimum, quantity, reorder and unknown keys are dropped. Open question for the owner: categories can define custom attributes (CR1); a new public key needs adding to the list (or a contract flag marking attributes public).
- FIX-3: `safeImageUrl` accepts https and site paths only; plain `http:` and protocol-relative addresses return null.
- FIX-4: an API 429 shows "We are busy right now. Please wait a moment and try again." (`BusyNotice`, role alert) on `/branches` and on the catalogue views (`loadCatalogue` returns `busy`). Other errors still throw to the error page. Not covered: the category page's own category lookup and the home page still fall to the error page on 429.

## Contract sync 2026-12-14 (SYNC-1.16.0)
- `npm run contract:sync -- ../eqp4l-backend/docs/api/openapi.yaml` run against the backend's published contract: the copy was already byte-identical at 1.16.0 (no diff), typed client regenerated with no change needed. No mock, type or test fallout; `npm run check` and `npm run e2e` (82 passed) green.

- Fix log, Day 21: contract synced to 1.20.0, mocks updated (branch address/phone/map/hours/pickup, item slug/best_seller/new_arrival).

## WST6.1: design system and shell (2026-12-15, CR19)

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-15 | Tokens from the owner's brief live as CSS variables in `src/styles/globals.css` (`:root`); components use variables only (a test rejects hex colours outside `:root`). Plain CSS, no Tailwind | One place to retheme; no new dependency; matches the earlier 2026-12-11 decision. |
| 2026-12-15 | Fonts: Plus Jakarta Sans 400, 600, 700, 800 and Caveat 600 via `@fontsource` (5.3.1, exact pins), imported in `layout.tsx`; Bebas Neue and Inter removed. No font CDN; e2e asserts no external request | Owner approved self-hosting (OQ-ST6-6). The staff app keeps its own fonts. |
| 2026-12-15 | Store name is "Payless4Laptops Online" (OQ-ST6-4); logo, tagline, social links, contact, About and imagery are dummy data in `src/brand.ts`, marked PLACEHOLDER | Owner: use dummy information for now. |
| 2026-12-15 | Header is one client component with a categories prop; the layout loads categories with `getNavCategories` (never throws: an API failure leaves "All categories" only). Static pages (legal, header destinations) use `revalidate = 60`; the 404 page is prerendered at build and may show a short menu until the next deploy | The browser never calls the backend; categories come from the catalogue, not hardcoded. |
| 2026-12-15 | Mobile and tablet navigation is a disclosure drawer (menu button with `aria-expanded`, Escape and link click close it, focus returns to the button), not a modal focus trap. Categories dropdown: button with `aria-expanded`, Escape, outside click | Simplest pattern that is fully keyboard and screen reader operable. |
| 2026-12-15 | Header Account, Wishlist and Cart link to `/account`, `/wishlist`, `/cart`, which are noindex "not open yet" pages until WST2.1; counts show only when above zero (the link name always says the count) | Avoids dead links and 404s; badges are ready for the cart service. |
| 2026-12-15 | Newsletter: client validation plus server re-validation, submit through a server action to `src/lib/newsletter.ts`. Mock mode accepts and stores nothing; real mode answers "not open yet" until BST6.2 | One module to swap when the backend API arrives; never pretends a sign-up worked. |
| 2026-12-15 | Legal pages (`/privacy`, `/terms`, `/cookies`, `/returns`) hold DRAFT text from STOREFRONT_PLAN 16.1 to 16.4 and 16.8. One `approved` flag per page; draft shows a banner, `noindex,nofollow`, and stays out of the sitemap; a page with an unfilled `[placeholder]` stays a draft even when flagged | The owner has the text legally reviewed (WST5.1); a premature flag cannot publish placeholders. |
| 2026-12-15 | Footer and Account, Wishlist and Cart links set `prefetch={false}` | Production prefetch of every visible link pushed the product-list page to the 25-request budget in `e2e/shop.spec.ts`; those pages are rarely first clicks. |
| 2026-12-15 | `/styleguide` renders all shared components, 404 in production, disallowed in robots | Design review (XST6.0) and e2e target without a public page. |
| 2026-12-15 | Existing catalogue pages keep their markup and are only re-themed through the tokens; their full re-skin is WST6.3 | Scope of WST6.1. |

### Open questions (owner)

- **OQ-WST6-1 (contrast) [DECIDED 2026-12-15: owner accepted this solution]:** the brief's orange #FF6A13 with white text is 2.9:1 and #D9520A small text is 4.1:1 on white, both below WCAG AA (4.5:1). Built: primary button is orange with navy text (5.9:1); small orange text and links use `--orange-text` #B8430A (5.5:1); #FF6A13 stays for fills, icons and focus accents; white-on-orange is not used. Confirm, or accept an AA exception for large text only.
- **OQ-WST6-2 (shadows, type scale):** tasks.md CR19 refers to shadows and a type scale "exactly as in the brief" but the brief text recorded there gives no values, so `--shadow-sm/md/lg` and the fluid heading sizes are chosen to match its description. Send the exact values to match them.
- **OQ-WST6-3 (newsletter consent):** the footer says "Unsubscribe any time" and plan 16.2 allows marketing email only with consent. Confirm that submitting the form is the consent, or add a consent checkbox when BST6.2 (double opt-in) lands.
- **OQ-WST6-4 (header destinations):** wishlist, account and cart show a "not open yet" page until WST2.1. Confirm, or hide the three icons until then.
- **OQ-WST6-5 (legal text):** the draft pages need the owner inputs listed in brackets (refund days, return days, warranty period, collector rule, controller details, governing law, VAT wording) and legal review before the `approved` flags are switched on.
