# Repository restructure and tooling migration

This document is the execution checklist for flattening the monorepo, removing
Turbo, standardising on the Vite+ toolchain for the frontend, and keeping the
Medusa backend upgradeable. All phases below have been executed.

## Decisions

1. Root has two major app folders: `frontend/` and `backend/`. Root config,
   docs, `db/` and `scripts/` stay at the root.
2. `apps/storefront` became `frontend/` with a full identifier rename
   (`@scaper_choice/frontend`, compose service `frontend`,
   `FRONTEND_PUBLIC_BACKEND_URL`). `NEXT_PUBLIC_*` env names and Medusa
   `sdk.store.*` calls are unchanged.
3. `apps/backend` became `backend/`. All Medusa packages, API routes,
   workflows, modules and extension points remain intact.
4. Turbo is removed. Task orchestration uses Vite+ `vp run` from root
   `package.json` scripts and `vite.config.ts`.
5. Frontend toolchain is Vite+: Vite/Rolldown, Vitest, Oxlint, Oxfmt, tsdown,
   Vite Task. Bun is only the runtime for `server/dev.ts` and `server/index.ts`.
   Jest remains only in the Medusa backend.
6. Admin de-branding uses official `@medusajs/admin-sdk` extensions plus a
   small `admin.vite` patch layer in `medusa-config.ts`. No upstream Medusa
   dashboard source was copied into this repo.
7. `.opencode/opencode.jsonc` was added at the root.

## Target tree

```text
medu/
├── frontend/
│   ├── package.json, Dockerfile, index.html, vite.config.mts, tsconfig.json
│   ├── server/, src/, public/, .env.example
│   └── AGENTS.md, CLAUDE.md
├── backend/
│   ├── package.json, medusa-config.ts, Dockerfile, jest.config.js,
│   │   eslint.config.mjs, tsconfig.json
│   ├── src/{api,workflows,modules,links,jobs,subscribers,search,admin,...}
│   ├── integration-tests/, static/
│   ├── ADMIN-BRANDING.md, README.md, .env.template
│   └── AGENTS.md (if needed)
├── db/seed.sql
├── scripts/db-sync.ts
├── package.json, bun.lock, vite.config.ts, docker-compose.yml
├── .dockerignore, .gitignore, .env.docker.example
├── .opencode/opencode.jsonc
└── AGENTS.md, CLAUDE.md, DOCKER.md, LICENSE, MIGRATION.md
```

Deleted: `turbo.json`, `.npmrc`, empty `apps/`.

## Phase 0 - Baseline

- [x] Recorded current stack state and image sizes.
- [x] Confirmed package manager is Bun and lockfile is `bun.lock`.
- [x] Kept the old stack untouched until verification was ready.

## Phase 1 - Pure moves

- [x] `git mv apps/storefront frontend`
- [x] `git mv apps/backend backend`
- [x] Removed the now-empty `apps/` directory.
- [x] Verified `git status` shows renames, not delete/add pairs.

## Phase 2 - Root cleanup and identifier rename

- [x] Deleted `turbo.json` and `.npmrc`.
- [x] Rewrote root scripts to `vp run -r ...`; kept workspaces, catalog and
      `@medusajs/eslint-plugin`.
- [x] Added `eslint` as a root devDependency (required by `medusa lint` and the
      root Oxlint Medusa plugin), removed `turbo`, `prettier`, `jiti` and the
      direct `ajv` devDependency while keeping the eslint `ajv` overrides.
- [x] Regenerated `bun.lock` with `bun install`; `bun ci` passes.
- [x] Cleaned root `vite.config.ts` globs to `frontend/**` and `backend/**`.
- [x] Renamed identifiers: package `@scaper_choice/frontend`, compose service
      `frontend`, `FRONTEND_PUBLIC_BACKEND_URL`, `/app/backend/uploads`,
      Dockerfiles, `db-sync.ts` and all docs.
- [x] Added `backend/eslint.config.mjs` extending
      `@medusajs/eslint-plugin/configs/recommended` so `medusa lint` works.
- [x] Fixed `backend/jest.config.js` to import `loadEnv` from
      `@medusajs/framework/utils` (a direct dependency).
- [x] Added `--passWithNoTests` to the frontend Vitest and backend Jest scripts
      because this project currently has no test files.
- [x] Fixed one latent type error in `frontend/src/vite-shims/navigation.tsx`
      that the newly enabled Oxlint type-checking surfaced.
- [x] Confirmed no unintended `apps/`, `storefront`, `turbo` or
      `STOREFRONT_PUBLIC` references remain.

## Phase 3 - Admin thin patch layer

- [x] Verified `AdminOptions.vite: (config: InlineConfig) => InlineConfig`
      in the installed `@medusajs/types`.
- [x] Added a Vite plugin in `backend/medusa-config.ts` that injects
      `<title>Scaper Choice Admin</title>` into the generated admin HTML.
- [x] Kept the existing widgets/i18n overrides as the branding baseline.
- [x] Wrote `backend/ADMIN-BRANDING.md` with the patch inventory and upgrade
      procedure.
- [x] Ran `medusa build`; confirmed the built admin HTML contains the new
      title and `/app` returns 200.

## Phase 4 - OpenCode config

- [x] Created `.opencode/opencode.jsonc` with `$schema`, `instructions`,
      `watcher.ignore`, `formatter` and a `git push` permission prompt.

## Phase 5 - Verification

- [x] `bun ci` (frozen lockfile) passes.
- [x] `bun run build` builds both workspaces successfully.
- [x] `bun run lint` passes (warnings only).
- [x] `bun run test` passes; `cd backend && bun run test:unit` passes.
- [x] `docker compose config` validates the renamed service.
- [x] Rebuilt `scaper-choice-frontend:latest` (655 MB) and
      `scaper-choice-backend:latest` (1.91 GB).
- [x] Smoke tested the running stack: `/health` 200, `/app` 200 with the new
      title, frontend `/`, `/in/store`, `/robots.txt`, `/llms.txt`,
      `/sitemap.xml` all 200, `POST /api/cart/add` 400 (expected validation).
- [x] Final grep found only harmless `.turbo` ignore leftovers, which were
      removed.

## Phase 6 - Cutover and rollback

- [x] Started the renamed stack with `docker compose up -d`.
- [x] Re-ran smoke checks against live ports 8000 (frontend) and 8001 (API).
- [x] Previous images remain available for rollback.
- [x] Documented rollback in `DOCKER.md`.

## Follow-up: container and port rename

After the restructure the compose services were renamed to `frontend`, `api`,
`postgres` and `redis`, with `frontend` on port **8000** and the Medusa API on
port **8001** (previously 8001/9001). All `NEXT_PUBLIC_*`, CORS, Dockerfile,
dev-server and documentation URLs were updated, and the product image URLs in
`db/seed.sql` and in the live database were rewritten from `localhost:8001` to
`localhost:8000`. The `backend-uploads` volume name was intentionally kept so
existing uploads are preserved.

## Risks

- The admin patch list must be reviewed after every Medusa upgrade.
- Compose service rename briefly restarts the frontend container; Docker
  volumes are unaffected.
- `bun.lock` must be regenerated by Bun, never hand-edited.
