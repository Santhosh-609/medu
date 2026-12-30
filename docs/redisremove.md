# Remove Redis

## Summary

This application can run without Redis for single-instance local/dev use. Medusa v2 (installed `@medusajs/framework@2.23.0`) only uses the Redis-backed session store when `projectConfig.redisUrl` is set, and the app has no other Redis usage in `backend/src/`.

No fake/mock Redis is needed. When `REDIS_URL` is not set, Medusa uses its default non-Redis modules.

## Scope

Redis touchpoints in this repository:

- `backend/medusa-config.ts` - passes `redisUrl: process.env.REDIS_URL`
- `backend/.env.template` - defines `REDIS_URL`
- `docker-compose.yml` - defines a `redis` service, sets `REDIS_URL`, and makes `api` depend on `redis`
- `docker-compose.instabox.yml` - same Redis wiring as the main Compose file
- `scripts/instabox/setup.sh` - starts `postgres redis` and logs that Redis is starting
- `docs/DOCKER.md` - documents the Redis service/port
- `AGENTS.md` - mentions Redis in the Docker Compose structure comment
- Local env files (`.env`, `backend/.env`, if present) - may contain `REDIS_URL`; remove it locally without printing or committing secrets

## Planned changes

1. **`backend/medusa-config.ts`**
   - Remove `redisUrl: process.env.REDIS_URL,` from `projectConfig`.

2. **`backend/.env.template`**
   - Remove the `REDIS_URL=redis://localhost:6379` line.

3. **`docker-compose.yml`**
   - Remove the `redis` service block.
   - Remove `redis` from `api.depends_on`.
   - Remove `REDIS_URL: redis://redis:6379` from `api.environment`.
   - Keep the existing Postgres volume; no Redis volume is defined.

4. **`docker-compose.instabox.yml`**
   - Remove the `redis` service block.
   - Remove `redis` from `api.depends_on`.
   - Remove `REDIS_URL: redis://redis:6379` from `api.environment`.

5. **`scripts/instabox/setup.sh`**
   - Change the startup message to mention Postgres only.
   - Change `$COMPOSE up -d postgres redis` to `$COMPOSE up -d postgres`.

6. **`docs/DOCKER.md`**
   - Remove Redis from service/container tables and Redis-specific notes.
   - Keep Postgres, API, frontend, and database workflow instructions intact.

7. **`AGENTS.md`**
   - Update the `docker-compose.yml` structure comment so it no longer mentions Redis.

8. **Local env cleanup (manual)**
   - Remove `REDIS_URL` from local `.env` / `backend/.env` files if present.
   - `.env.docker.example` does not currently contain a Redis entry.

## Verification

- Run `docker compose config` and `docker compose -f docker-compose.instabox.yml config` to confirm Compose files are valid.
- Run `cd backend && bun run build` or `cd backend && bun run lint` to confirm the backend config still compiles/lints.
- Start the stack with `bun run docker:up` and confirm `http://localhost:8001/health` responds.
- Smoke test admin/store flows against the running API.
- Confirm no repo Redis wiring remains:

```bash
rg -n "REDIS_URL|\bredis\b" --glob "!node_modules" --glob "!.git"
```

## Risks and notes

- This is safe for single-instance local/dev setups.
- Do not use a Redis-less setup for multi-instance production. Redis is the right choice when shared sessions, cache, event bus, workflow engine, or locking state must be consistent across instances.
- Existing Redis-backed sessions will be lost after the switch; this is expected.
- Confirm no external deployment tooling outside this repository still injects or requires `REDIS_URL`.

---

## Execution log — 2026-12-31

Applied the plan. Result: the app's own Redis wiring is fully removed; remaining `redis`
strings are upstream Medusa packages in `bun.lock` and historical/future-scaling docs only.

### Changes made

1. `backend/medusa-config.ts` — removed `redisUrl: process.env.REDIS_URL` from `projectConfig`.
2. `backend/.env.template` — removed the `REDIS_URL=redis://localhost:6379` line.
3. `docker-compose.yml` — removed the `redis` service block, the `redis` `depends_on` entry,
   and the `REDIS_URL` environment entry. `api` now depends only on healthy `postgres`.
4. `docker-compose.instabox.yml` — **already deleted** by the 2026-12-30 cleanup pass; nothing to do.
5. `scripts/instabox/setup.sh` — **already deleted** with the Instabox cleanup; nothing to do.
6. `docs/DOCKER.md` — removed the Redis rows from both service tables (URL table and
   container/port table).
7. `AGENTS.md` — Compose structure comment now reads `frontend, api, postgres`.
8. Local env cleanup — **no-op:** `.env`, `backend/.env`, and `.env.docker.example` contain
   no `REDIS_URL` key (checked key names only; no values printed).
9. Extra consistency fix: `backend/AGENTS.md` key-location line said "config, CORS, DB/Redis";
   changed to "config, CORS, database".

### Test evidence

| Check | Command | Result |
| --- | --- | --- |
| Compose file validity | `docker compose config --quiet` | **exit 0** |
| Remaining Compose services | `docker compose config --services` | **`postgres`, `api`** only |
| Backend config lint | `bunx eslint medusa-config.ts` (from `backend/`) | **exit 0, no warnings** |
| Redis wiring sweep | case-insensitive `redis` search across repo | No matches in `backend/src`, `medusa-config.ts`, `.env*`, `docker-compose.yml`, or `AGENTS.md`/`DOCKER.md` Redis rows. Remaining matches: `bun.lock` (upstream `@medusajs/*-redis`/`ioredis`/`bullmq` dependencies shipped by Medusa, not app wiring), this plan, the dated audit report (historical findings), `RAILWAY.md`'s "no Redis service" note, and future-scaling advice in `RAZORPAY.md` / `DEPLOYMENT-SECRETS.md` |

### Not run (manual gate)

The Docker daemon / API was not running in this session, so the runtime check was not
executed. Before relying on the change locally, run:

```bash
bun run docker:up
# wait for the api healthcheck, then:
curl http://localhost:8001/health   # expect OK
```

Then click through admin login and a storefront flow. Expected behavior without
`REDIS_URL`: Medusa logs `redisUrl not found. A fake redis instance will be used.` and runs
the local/in-memory event bus, cache and workflow engine — correct for one local instance.
Do not run multiple API replicas without a real Redis (see Risks above).

---

## Update — 2026-12-31 (later same day): local Docker keeps Redis

The removal above was applied, then **partially reversed for the Docker local stack** after
the `scaperchoice-api` container failed to come back. Final state:

- `docker-compose.yml` **again defines a dedicated `redis:7-alpine` service** (bound to
  `127.0.0.1:6379`, health-checked); `api` depends on `postgres` and `redis` being healthy,
  and `api.environment` sets `REDIS_URL=redis://redis:6379`.
- `backend/medusa-config.ts` **again reads** `redisUrl: process.env.REDIS_URL`. It is
  optional: host `bun run dev` without a local Redis still falls back to in-memory modules.
- `backend/.env.template` documents `REDIS_URL` as an optional commented line.
- `docs/DOCKER.md` and the AGENTS structure comments list Redis again.

### The actual container failure was not Redis

The old stopped container (exit `137`, killed when Docker/PC shut down) was not broken by
the Redis edit. After rebuilding the API image from current source, the new container
crash-looped with:

```
Razorpay payment provider requires the "key_id" option
```

The Compose `api` service never received the Razorpay keys (they live in the gitignored
`backend/.env`). Fix: the `api` service now loads `backend/.env` through an **optional**
Compose `env_file` (`required: false`). The explicit `environment:` block still wins, so
`DATABASE_URL`/`REDIS_URL`/`PORT`/CORS always target the Compose services.

### Verified working

- `docker compose config --quiet` exit 0; services `postgres`, `redis`, `api`.
- `docker compose up -d --build api` → image builds (0 lint errors), all three containers
  healthy; `GET http://localhost:8001/health` → `OK`.
- Store API with the local publishable key: `GET /store/products?limit=1` → **200**,
  `count: 22`.
- Razorpay provider loads (key present, 23 chars); the `razorpay_webhook_event` migration is
  current; no error logs; container `RestartCount=0`.
- `redis-cli ping` → `PONG`; two clients connected.

### Note on what Redis backs in Medusa 2.23 here

With `projectConfig.redisUrl` set, the framework uses Redis for the **session store**
(`connect-redis`). The event bus / workflow engine / locking still logged
`Local Event Bus installed` / `Using "in-memory"` in this build — the Redis-backed commerce
modules (`@medusajs/event-bus-redis`, `workflow-engine-redis`, `locking-redis`,
`cache-redis`, all present in `bun.lock`) are not explicitly registered in
`medusa-config.ts`. That matches the original repo behavior and is fine for a single local
instance. If webhook/queue durability across API restarts is needed during local testing,
register those Redis modules explicitly — a separate, larger change not done here.
