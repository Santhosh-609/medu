# Frontend (Vite+ / `vp` + React)

This is a pure Vite+ React SPA. There is no Next.js runtime, no Medusa SDK, and
no server folder. Client-side Razorpay Checkout integration lives here; no
Razorpay secrets belong in this directory.

Builds run with `vp build` (Rolldown), lint/type checks with `vp check`, and
tests with `vp test` (Vitest). Bun is not used at runtime.

## Key locations

- `src/routes/` — React Router pages rendered by `src/App.tsx`.
- `src/modules/`, `src/components/` — feature UI and shared design primitives.
- `src/lib/api/client.ts` — neutral `fetch` facade for the Medusa Store API.
- `src/lib/data/` — domain data functions; keep their exported names stable.
- `src/lib/data/cart-token.ts` — localStorage-backed cart token.
- `src/lib/router.ts` — React Router helpers (`notFound`, `redirect`, `useParams`).
- `src/lib/razorpay.ts` — Razorpay provider id, checkout script URL, copy, local types and lazy loader.
- `src/modules/checkout/components/razorpay-checkout/` — Razorpay Checkout.js payment button component.
- `src/components/icons/` — Lucide re-exports.
- `src/types/domain.ts` — local commerce domain types (no `@medusajs/types`).
- `nginx.conf` — static SPA serving with history fallback.

## Commands

```bash
bun run dev     # Vite dev server on 8000
bun run build   # dist/
bun run preview # preview dist/ on 8000
bun run check   # format, lint and type-check
```

## Conventions

- No `@medusajs/*`, `next/*`, Stripe, Adyen or UCP imports in `src/`.
- Use `import.meta.env.VITE_*` for environment values. Only `VITE_RAZORPAY_KEY_ID` (public) is used for Razorpay; never add secret keys to frontend env.
- Checkout.js is loaded lazily via the centralized URL constant in `src/lib/razorpay.ts`.
- Icons come from `@/components/icons` (Lucide).
- Keep UI markup identical to the existing design; styling stays in `src/styles/`.
