# Docker workflow

## Start the stack

```bash
cp .env.docker.example .env
bun run docker:up
```

Services:

| Service | URL | Notes |
| --- | --- | --- |
| Frontend | http://localhost:8000 | Vite+ SPA + Bun route handlers |
| Medusa API / Admin | http://localhost:8001 / http://localhost:8001/app | Admin at `/app` |
| Postgres | localhost:5432 | Database `scaper_choice` |
| Redis | localhost:6379 | Session/cache store |

Compose service / container names are `frontend`, `api`, `postgres` and
`redis` (prefixed by the project name `scaper-choice`). The database volume is
still named `backend-uploads` so existing data survives the service rename.

Stop with `bun run docker:down`. Data lives in the Docker volumes `scaper-choice_postgres-data` and `scaper-choice_backend-uploads`; it is not in git.

## First-time setup on a new machine

The catalog, region, store policies, and publishable API key are created automatically by `medusa db:migrate` when the API starts. Product images are committed under `frontend/public/products/`.

Two things are per-environment:

1. **Publishable API key** — generated randomly for each database. Get it from Medusa Admin → Settings → Publishable API Keys, or:
   ```bash
   docker compose exec -T postgres psql -U postgres -d scaper_choice \
     -t -A -c "select token from api_key where type='publishable' limit 1;"
   ```
   Put it in the root `.env` as `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, then rebuild the frontend so Vite inlines it:
   ```bash
   docker compose up -d --build frontend
   ```
2. **Admin user** — create your own:
   ```bash
   docker compose exec api sh -c \
     "node ./node_modules/.bin/medusa user -e you@example.com -p 'your-password'"
   ```

The backend sets `MEDUSA_DISABLE_SECURE_COOKIES=true` so the session cookie works over plain `http://localhost`. Production deployments should leave that unset.

## Syncing database changes with a teammate

`db/seed.sql` is committed to this repository. It is a sanitized `pg_dump` snapshot: admin/user/auth rows are removed, but the publishable API key is kept so both environments use the same key.

**After making catalog changes in Admin (one person at a time):**

```bash
bun run db:dump
git add db/seed.sql
git commit -m "Update database snapshot"
git push
```

**To pick up someone else's changes:**

```bash
git pull
bun run db:restore   # asks for confirmation; add --yes to skip
bun run docker:up
```

`db:restore` **replaces** your local `scaper_choice` database with the snapshot. Any local data not in the snapshot is lost. After a restore, create your own admin user again if needed.

Rules of thumb:

- Announce before dumping so nobody edits Admin mid-dump.
- Do not hand-edit `db/seed.sql`; regenerate it with `bun run db:dump`.
- If you want to exclude customers/orders from the snapshot, extend `EXCLUDED_TABLES` in `scripts/db-sync.ts`, re-run `bun run db:dump`, and commit both files.

This is a manual snapshot workflow, not live sync. Once Postgres is hosted, point both machines at the same `DATABASE_URL` and stop using the dump/restore scripts.

## Rollback after a rebuild

If a rebuild breaks the stack, the previous images remain tagged with their
image IDs. list them and retag the last known-good image before recreating the
containers:

```bash
docker images --format '{{.Repository}} {{.ID}} {{.CreatedSince}}' | grep scaper-choice
docker tag <previous-image-id> scaper-choice-frontend:latest
docker compose up -d --force-recreate frontend
```

Database volumes (`scaper-choice_postgres-data`, `scaper-choice_backend-uploads`)
are unaffected by image rollbacks.
