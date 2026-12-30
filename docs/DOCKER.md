# Docker workflow

## Start the stack

```bash
cp .env.docker.example .env
bun run docker:up
```

Services:

| Service | URL | Notes |
| --- | --- | --- |
| Frontend (host, not Docker) | http://localhost:8000 | Vite+ dev server, run locally |
| Medusa API / Admin | http://localhost:8001 / http://localhost:8001/app | Admin at `/app` |
| Postgres | localhost:5432 | Database `scaper_choice` |
| Redis | localhost:6379 | Event bus / cache / workflow state for the containerized API |

The Compose project is `scaper-choice` and contains only the backend services.
Services and container names:

| Service | Container | Host port |
| --- | --- | --- |
| `api` | `scaperchoice-api` | 8001 |
| `postgres` | `postgres` | 5432 |
| `redis` | `redis` | 6379 |

The frontend is intentionally excluded from Docker. Run it on the host while
the containerized API is up:

```bash
cd frontend
bun run dev          # or: vp run dev  -> http://localhost:8000
```

From the repository root you can also use `bun run frontend:dev`. Use
`bun run docker:up` / `bun run docker:down` only for the backend services;
`bun run dev` would start both workspaces locally and is not needed here.

### API secrets and rebuilding the image

The `api` service loads the gitignored `backend/.env` as an optional Compose `env_file`,
which supplies local-only secrets such as the Razorpay test keys. Keys set in the Compose
`environment:` block (`DATABASE_URL`, `REDIS_URL`, `PORT`, CORS, cookies) take precedence,
so the container always uses the Compose Postgres/Redis even if `backend/.env` points at a
remote database.

The API image is built from the current backend source. After changing backend code or
`medusa-config.ts`, rebuild and recreate the API container:

```bash
docker compose up -d --build api
```

To run the backend on the host instead (`bun run backend:dev` on port 8001), stop only the
containerized API and keep the data services running:

```bash
docker compose stop api
docker compose up -d postgres redis
```

Start and stop the whole stack from the repository root:

```bash
bun run docker:up     # docker compose up --build -d
bun run docker:down   # docker compose down
```

## Public webhook tunnel (zrok v2)

Razorpay webhooks need a public HTTPS URL pointing at the local API. The host already has an
enabled zrok2 identity in `~/.zrok2`; the optional `zrok` Compose service reuses it from
inside the official `openziti/zrok:v2__0_zrok2` image and tunnels to
`http://host.docker.internal:8001`, which reaches the API whether it runs in the `api`
container (port `8001:8001`) or on the host via `bun run backend:dev`.

The service is behind the `tunnel` profile, so it never starts with the normal stack:

```bash
# start the tunnel
docker compose --profile tunnel up -d zrok

# read the public URL from the logs (look for https://<id>.shares.zrok.io)
docker compose logs -f zrok

# stop and remove just the tunnel
docker compose --profile tunnel rm -sf zrok
```

Set the Razorpay webhook URL to:

```text
https://<id>.shares.zrok.io/hooks/payment/razorpay_razorpay
```

Notes:

- The free zrok interstitial page is shown to browser GET visitors once. Razorpay's
  server-to-server webhook POSTs bypass it (verified during the Razorpay integration).
- The ephemeral `share public` URL is random and changes every time the share starts. After a
  reboot or container restart, read the new URL from `docker compose logs zrok` and update the
  Razorpay dashboard. For a permanent URL, create a named/reserved share in the zrok2 account
  (`zrok2 create` / `zrok2 console`) and change the service `command` to use that share name.
- Do not run the host `zrok2 share` and this container at the same time — they share one
  zrok identity.
- The container has `restart: unless-stopped`; with Docker Desktop set to start at login it
  can come back after a reboot, but the ephemeral URL still changes, so check the logs.

Database data lives in the Docker volume `scaper-choice_postgres-data`, which
is not in git; `docker compose down` does not delete it. Uploaded images live
in the gitignored host folder `backend/uploads/` (see below). To inspect or
restart a single service, use `docker compose logs -f api`,
`docker compose restart api`, etc.

## Uploaded product images

Images added through Medusa Admin are written to `backend/uploads/` on the
host. Compose bind-mounts that folder at `/app/backend/.medusa/server/static`,
the directory Medusa uses for uploads and for its hardcoded `/static` route.
They are served at `http://localhost:8001/static/<file>` and survive
`docker compose down` and image rebuilds.

`backend/medusa-config.ts` configures the local file provider with
`backend_url: http://localhost:8001/static`; the provider's default
(`http://localhost:9000/static`) would store broken URLs. `FILE_BACKEND_URL`
overrides that value if the API's public port changes. Catalogue images
committed under `frontend/public/products/` are served by the frontend at
`http://localhost:8000/products/<file>` instead.

The frontend falls back to a product's first image when `thumbnail` is empty,
because Medusa Admin does not always set it on upload.

### Switching to S3-compatible storage (production)

No code change is needed. Set `FILE_PROVIDER=s3` plus the `S3_*` variables in
the root `.env` (all are listed in `.env.docker.example`) and recreate the API:

```bash
bun run docker:down
bun run docker:up
```

Provider options live in `backend/medusa-config.ts`; they are read from the
environment by the API container. `S3_FILE_URL` is the **public** base URL
stored on products (no trailing slash) — use a CDN/custom domain, the S3
bucket URL, MinIO's exposed URL, or a Cloudflare R2 custom/`r2.dev` domain.
`S3_ENDPOINT` is the S3 API endpoint (MinIO: `http://minio:9000`; R2:
`https://<account-id>.r2.cloudflarestorage.com`, region `auto`). MinIO needs
`S3_FORCE_PATH_STYLE=true`; R2 and buckets with BucketOwnerEnforced need
`S3_ACL=false`. `S3_PREFIX` scopes uploads to a folder in the bucket.
For IAM-role/instance credentials set `S3_AUTHENTICATION_METHOD=s3-iam-role`
and omit the access keys.

Existing images keep the URLs they were saved with. Switching providers only
affects new uploads; to move old images, copy them to the bucket and update the
`image.url` / `product.thumbnail` rows (original values are backed up in
`image_url_backup` and `product_thumbnail_backup`).

Cloudflare Images / other non-S3 services need a custom File Module provider
registered in `backend/medusa-config.ts`; the S3 path above covers R2, which
is S3-compatible.

## First-time setup on a new machine

The catalog, region, store policies, and publishable API key are created automatically by `medusa db:migrate` when the API starts. Product images are committed under `frontend/public/products/`.

Two things are per-environment:

1. **Publishable API key** — generated randomly for each database. Get it from Medusa Admin → Settings → Publishable API Keys, or:
   ```bash
   docker compose exec -T postgres psql -U postgres -d scaper_choice \
     -t -A -c "select token from api_key where type='publishable' limit 1;"
   ```
   Put it in `frontend/.env` as `VITE_STORE_API_KEY` (copy `frontend/.env.example`
   first), then restart the local dev server so Vite reloads the value:
   ```bash
   cd frontend && bun run dev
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
