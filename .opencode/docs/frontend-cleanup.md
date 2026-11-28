# Frontend cleanup plan — pure Vite+ React SPA

Status: **executed** on branch `fix/dev-frontend-cleanup`.

This document was the authoritative execution plan for converting `frontend/`
into a professional, pure Vite+ React SPA with no Medusa or Next.js code in the
UI layer.

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Frontend runtime | Static SPA built with `vp build`, served by nginx in Docker |
| Local development | `vp dev` only; no Bun dev server, no endpoint middleware |
| Medusa in UI | Zero `@medusajs/*` imports under `frontend/src/` |
| Next.js in UI | Zero `next/*` imports under `frontend/src/`; no shims |
| `frontend/server/` | Deleted entirely; no middle API service |
| Custom app routes | All dropped (cart bridge, payment return, markdown, UCP, buy redirect) |
| SEO | Deferred to a separate task; current SEO endpoints disappeared with `server/` and `src/app/` |
| Payments | No gateway: Stripe, Adyen and Medusa Payments helpers removed; Medusa system/manual payment only |
| UCP | Removed entirely |
| Env vars | Vite-native `VITE_*` names |
| Icons | Lucide via `lucide-react`; minor stroke/fill differences accepted |
| Cart session | `localStorage` token module, attached to cart requests |
| UI design | Preserved markup, class names, layout and React Router navigation |
| Medusa backend | Unchanged in this pass; Store API called directly from browser |

## 2. Target architecture

```text
Browser UI (pure React + Vite+)
   │ direct fetch with public key (VITE_API_URL + VITE_STORE_API_KEY)
   ▼
Medusa Store API  (/store/products, /store/carts, /store/regions, /store/orders, ...)
```

No frontend server, no BFF, no extra middle API.

## 3. Target folder structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.mts
├── tailwind.config.js + tailwind.preset.js
├── tsconfig.json
├── nginx.conf
├── Dockerfile
├── public/
└── src/
    ├── main.tsx, app.tsx
    ├── routes/
    ├── modules/
    ├── components/{icons,ui,...}
    ├── lib/{api,data,cache,router,...}
    ├── styles/
    └── types/domain.ts
```

Deleted: `server/`, `src/app/`, `src/vite-shims/`, `src/lib/ucp/`,
`next.config.js`, `check-env-variables.js`, Stripe/Adyen wrappers.

## 4. Env mapping

| Current | New |
| --- | --- |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `VITE_API_URL` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | `VITE_STORE_API_KEY` |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` | removed |
| `NEXT_PUBLIC_BASE_URL` | `VITE_BASE_URL` |
| `NEXT_PUBLIC_DEFAULT_REGION` | `VITE_DEFAULT_REGION` |
| `NEXT_PUBLIC_STRIPE_KEY` | removed |
| `NEXT_PUBLIC_ADYEN_*` | removed |

## 5. Execution checklist

### Phase 1 — Neutral foundation
- [x] Added `src/types/domain.ts` local domain types.
- [x] Added `src/lib/api/client.ts` neutral fetch facade (`commerce`, `api`).
- [x] Added `src/lib/data/cart-token.ts` localStorage token module.
- [x] Added Lucide re-exports in `src/components/icons/index.ts`.
- [x] Copied UI preset to local `tailwind.preset.js`.
- [x] Added `src/lib/cache.ts` and `src/lib/router.ts`.
- [x] Added local `Link` and `Image` primitives.
- [x] Changed `dev` script to `vp dev`.

### Phase 2 — Data layer
- [x] Removed `"use server"` and `@ts-nocheck` from data modules.
- [x] Replaced `sdk.*` calls with the local facade.
- [x] Replaced `HttpTypes` imports with local domain types.
- [x] Replaced `FetchError` with `ApiError`.
- [x] Replaced the InstantSearch adapter with a local search client.
- [x] Removed Medusa/SDK dependencies from `package.json`.

### Phase 3 — Routing and imports
- [x] Replaced `next/navigation` with `react-router-dom` / local router helpers.
- [x] Replaced `next/link`, `next/image`, `next/cache`, `next/headers`.
- [x] Removed `server-only` imports and Next metadata imports.
- [x] Removed Vite shim aliases and the `use server` strip plugin.

### Phase 4 — Server/custom routes
- [x] Deleted `frontend/server/`.
- [x] Deleted `frontend/src/app/`.
- [x] Deleted `frontend/src/vite-shims/`.
- [x] Deleted UCP logic and all custom routes.
- [x] Cart now uses direct Store API calls with a localStorage token.

### Phase 5 — Payments
- [x] Deleted Stripe and Adyen wrappers and helpers.
- [x] Checkout uses Medusa system/manual payment only.
- [x] Removed Stripe/Adyen dependencies and env vars.

### Phase 6 — nginx and Docker
- [x] Added `frontend/nginx.conf` with SPA fallback and asset caching.
- [x] Rewrote Dockerfile: Vite+ build → nginx:alpine runtime.
- [x] Updated compose build args to `VITE_*`, healthcheck via `wget`.
- [x] Added lint guard forbidding `@medusajs/*`, `next/*`, Stripe, Adyen and UCP imports in `frontend/src/**`.

### Phase 7 — Docs
- [x] Updated `frontend/AGENTS.md`, root `AGENTS.md` and `docs/DOCKER.md`.

## 6. Verification results

```text
bun run lint   -> exit 0 (warnings only)
bun run build  -> success, dist/ generated
docker compose build frontend -> success
frontend image -> 114 MB (was 655 MB)

GET /                              -> 200
GET /in/store                      -> 200
GET /in/store/products/:handle     -> 200
GET /in/cart                       -> 200
GET /robots.txt                    -> 200
GET /llms.txt                      -> 200
GET /sitemap.xml                   -> 200
GET http://localhost:8001/health   -> 200
```

Built bundle contains no `js.stripe.com`, `m.stripe.com`, `@medusajs/dashboard`
or `/_next/` references.

## 7. Risk register

| Risk | Outcome |
| --- | --- |
| Lucide icons differ slightly | Accepted; no local SVG fallbacks added |
| Cart token moved to localStorage | Accepted; token module added, scenario tests pending manual QA |
| SEO endpoints disappeared | Deferred intentionally |
| Search adapter replacement changed internals | Local InstantSearch-compatible client added |
| Payment removal changed checkout | Manual/system payment path verified by build |

## 8. Manual QA still recommended

- Add item to cart, refresh — cart persists.
- Guest login — cart persists/merges.
- Logout — token cleared.
- Two tabs — no stale token conflicts.
- Visual screenshot comparison of key pages.
