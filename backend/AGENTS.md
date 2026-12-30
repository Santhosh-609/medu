# Backend (Medusa application)

This is the Medusa application: Store/Admin/Auth APIs, workflows, modules,
links, subscribers, jobs and the Admin dashboard at `/app`.

## Key locations

- `medusa-config.ts` — config, CORS, DB/Redis (`REDIS_URL` optional; Compose sets it), `admin.vite` branding patch.
- `src/api/` — file-based routes (`route.ts`) and `middlewares.ts`.
- `src/workflows/`, `src/modules/`, `src/links/` — business logic and data models.
- `src/modules/razorpay/` — custom Razorpay Payment Module Provider (`pp_razorpay_razorpay`; webhook route ships with core).
- `src/subscribers/`, `src/jobs/`, `src/migration-scripts/`, `src/scripts/`.
- `src/admin/` — our widgets, UI routes and i18n overrides.
- `ADMIN-BRANDING.md` — de-branding patch inventory and upgrade procedure.
- `integration-tests/` — HTTP and module test suites (need live Postgres).

## Commands

```bash
bun run dev          # medusa develop on 8001
bun run build        # medusa build
bun run lint         # medusa lint
bun run test:unit
bun run test:integration:http
bun run test:integration:modules
bun run seed         # optional demo products
```

Run these from `backend/`.

## Conventions

- Import framework APIs from `@medusajs/framework/*`, not internal packages.
- Business logic belongs in workflows; routes stay thin.
- Mutate commerce data through `core-flows`, not raw module service calls.
- File-based routing only; do not register routes manually.
- Keep all `@medusajs/*` packages pinned and unmodified for upgradeability.
- Admin de-branding is a small patch layer in `medusa-config.ts`; see
  `ADMIN-BRANDING.md`. Do not copy upstream dashboard source into this repo.

## Off-limits

- `.medusa/` — generated build output.
- `node_modules/` — read package `AGENTS.md` files there, never edit packages.
- `.env` — never print or commit secret values; edit `.env.template` instead.
