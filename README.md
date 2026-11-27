# scaper_choice — Vite + Bun clone

A 1:1 clone of `D:\Code\scaper_choice`. It is self-contained: it uses its own
dedicated PostgreSQL database (`medusa_clonev1`), not the original project's
`medusa` database. The Medusa v2 backend and its Admin dashboard are unchanged;
the Next.js storefront has been rebuilt with
**Vite+** (`vp`, the unified toolchain from https://viteplus.dev) + React +
React Router, and the workspace is managed with **Bun**.

The storefront was migrated with `vp migrate --no-interactive` from the
workspace root. Its build script is now `vp build`, its lint script is
`vp lint`, and the dev server runs `vp dev` through `server/dev.ts`.

The original storefront UI (design tokens, components, modules, cart, checkout,
account, wishlist, search, UCP endpoints) is preserved. Next.js-only APIs are
supplied by small compatibility shims under `apps/storefront/src/vite-shims`,
and App Router pages were converted to React Router pages under
`apps/storefront/src/routes`.

## Structure

```
apps/backend     Medusa v2 backend + Admin dashboard (http://localhost:9001, /app)
apps/storefront  Vite + React storefront (http://localhost:8001)
```

The clone uses ports 9001/8001 so it can run alongside the original. Change
`PORT` in `apps/backend/medusa-config.ts`, `server.port` in
`apps/storefront/vite.config.ts`, the URLs in `apps/storefront/.env.local`, and
the CORS lists in `apps/backend/.env` if you want the original ports.

## Database (dedicated)

This project does not use the original project's `medusa` database. It uses
`medusa_clonev1`. Copy the env templates first and fill in your own values:

```powershell
Copy-Item apps\backend\.env.template apps\backend\.env
Copy-Item apps\storefront\.env.example apps\storefront\.env.local
```

`apps/backend/.env` points at:

```
DATABASE_URL=postgres://postgres@127.0.0.1:5432/medusa_clonev1
```

Create an empty database and apply migrations:

```powershell
& 'C:\Users\atom\AppData\Local\Temp\opencode\pg17\pgsql\bin\psql.exe' `
  -h 127.0.0.1 -p 5432 -U postgres -d postgres `
  -c "CREATE DATABASE medusa_clonev1;"
cd apps\backend
bun x medusa db:migrate
```

To make a byte-for-byte copy of an existing Medusa database instead:

```powershell
& 'C:\Users\atom\AppData\Local\Temp\opencode\pg17\pgsql\bin\psql.exe' `
  -h 127.0.0.1 -p 5432 -U postgres -d postgres `
  -c "CREATE DATABASE medusa_clonev1 TEMPLATE medusa;"
```

The source database must have no active connections when using `TEMPLATE`.

## Run locally

Prerequisites: Bun 1.4+, PostgreSQL 15+ and Node >= 22.23.4 if you run Medusa
directly with node.

```powershell
cd medu                 # the folder you cloned from this repository
bun install
bun run dev        # backend (9001) + vp dev (8001) + endpoint server (8002)
```

Vite+ commands work directly too:

```powershell
vp install
vp check           # Oxfmt/Oxlint/type check (source formatting preserved)
vp build           # storefront production build
vp dev             # start the Vite+ dev server inside apps/storefront
```

`server/dev.ts` starts the Bun endpoint server on 8002 and proxies the
Middleware-style paths from Vite (`/api`, `/ucp`, `/.well-known`, `/buy`,
`/{country}/cart/*`, `.md` product URLs, `llms.txt`, `sitemap.xml`, `robots.txt`) to it.

or individually:

```powershell
bun run backend:dev
bun run storefront:dev
```

Production:

```powershell
bun run build
bun run start      # Medusa + Bun server serving apps/storefront/dist
```

- Storefront: <http://localhost:8001>
- Admin dashboard: <http://localhost:9001/app>
- Store API: <http://localhost:9001/store>
- Seeded admin login: `admin@videolinks.local` / `supersecret`

## How the migration preserves behaviour

- `apps/backend` is byte-for-byte the original Medusa app apart from the port,
  CORS entries, onboarding path and the dedicated `DATABASE_URL`.
- Components in `src/modules`, `src/components`, `src/context`, `src/lib/data`
  and `src/styles` are unchanged. They still call the same Medusa JS SDK with
  the same publishable API key.
- `next/link`, `next/image`, `next/navigation`, `next/headers`, `next/cache`,
  `next/server` and `server-only` resolve to local shims, so the original
  imports remain valid in the browser.
- Async Server Components became client components using `useAsyncData`, which
  resolves the identical data loaders and refetches after `revalidateTag` or
  `router.refresh()`.
- The original App Router route handlers are invoked unchanged by both the Vite
  dev middleware and the Bun production server (`server/endpoints.ts`), so
  `/api/cart/add`, `/api/payment-return`, `/{country}/cart/add`,
  `/{country}/cart/resume/{id}`, product markdown, `llms.txt`, `sitemap.xml`,
  `robots.txt`, `/buy/...` and the UCP endpoints still work.
- Metadata exports became `usePageMeta()` calls. Fonts are loaded in
  `index.html` and exposed through the same `--font-display` / `--font-body`
  variables.

## Design system

Unchanged from the original — see `apps/storefront/src/styles/globals.css`,
`tailwind.config.js`, `src/components/ui/*` and `src/context/*`.

## Storefront pages

`/`, `/shop`, `/products/[handle]`, `/cart`, `/checkout`, `/account/*`,
`/search`, `/categories/*`, `/collections/*`, `/wishlist`, `/about`, `/contact`,
`/order/[id]/confirmed`, `/order/[id]/transfer/*`, and the policy pages.
