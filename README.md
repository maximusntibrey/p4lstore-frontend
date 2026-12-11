# Payless4Laptops Online Store: storefront

Next.js (App Router) + TypeScript, server-rendered, mobile-first. Third independent project (CR17): own repo, own contract copy, own check. The only link to the backend is `contract/openapi.yaml`. Plan: `../docs/STOREFRONT_PLAN.md` (workspace); task rows WST1.1 (done), WST1.2 onward in the workspace `tasks.md`.

## Status

WST1.1 and OST1.1 built: app shell (home page, `/status`, `/healthz`), typed client, MSW mock mode, CI. Product, category and search pages are WST1.2. Contract copy: 1.11.0.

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
| `npm run test`                    | Vitest (dot reporter): components, axe, keyboard, MSW API, layout rules                                                                      |
| `npm run contract:sync -- <path>` | Copy the published contract and regenerate `src/api/schema.d.ts`. Example: `npm run contract:sync -- ../eqp4l-backend/docs/api/openapi.yaml` |
| `npm run contract:gen`            | Regenerate the typed client from the local copy                                                                                              |

Contract sync is a deliberate step, never automatic. No imports, symlinks or relative paths to the backend folder at build or run time.

## Secret scanning (gitleaks)

`pip install pre-commit==4.7.0`, then `pre-commit install` (`scripts/dev.ps1` does it when `pre-commit` is on PATH). CI job `secrets` scans the full history with the pinned gitleaks. No secrets in code: `.env.example` holds placeholders only.

## Node version

`.nvmrc` (26) is the single source for CI and `engines`.

## Docs

`docs/DECISIONS.md` (decision log), `docs/SKILLS.md` (install register and testing notes).
