# Storefront (Vite+ / `vp` + React)

This storefront was migrated from Next.js App Router to Vite+ (https://viteplus.dev)
with `vp migrate`. Do not reintroduce Next.js imports as real dependencies —
`next/*` is resolved through local compatibility shims in `src/vite-shims`.

`vite.config.mts` imports `defineConfig` / `loadEnv` / `lazyPlugins` from
`vite-plus`. Builds run through `vp build`; lint runs through `vp lint`.

## Key locations

- `src/routes/` — React Router pages converted from `src/app/**`; read
  `src/routes/README.md` before adding a page.
- `src/vite-shims/` — replacements for `next/link`, `next/image`,
  `next/navigation`, `next/headers`, `next/cache`, `next/server`, `server-only`.
- `src/lib/use-async.ts` — client-side equivalent of async Server Components.
- `src/lib/use-page-meta.ts` — replaces `metadata` exports.
- `server/endpoints.ts` — invokes the original App Router route handlers in Vite
  dev and in the Bun production server (`server/index.ts`).
- `src/app/` — original Next.js files kept as reference; not part of the build.
- `src/modules/`, `src/components/`, `src/context/`, `src/lib/data/`,
  `src/styles/` — untouched from the original storefront.

## Commands

```powershell
bun run dev      # Vite dev server on 8001 + endpoint middleware
bun run build    # dist/
bun run start    # Bun server on 8001 serving dist + endpoints
```

## Conventions

- No semicolons, double quotes, 2-space indent.
- Keep UI markup identical to the original pages; styling and responsiveness
  must match.
- Keep the `NEXT_PUBLIC_*` environment contract (mapped in `vite.config.ts`).
