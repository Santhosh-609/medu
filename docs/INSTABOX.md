# InstaBox deployment

The repo now has an automated deploy to the single InstaBox machine:

- `.github/workflows/instabox.yml`
- `docker-compose.instabox.yml`
- `frontend/Dockerfile.instabox`
- `scripts/instabox/setup.sh`

## GitHub secrets

Add these under **Settings → Secrets and variables → Actions**:

| Secret | Purpose |
| --- | --- |
| `INSTABOX_API_KEY` | Required. `ibk_...` key used to find the machine, upload files and publish ports. |
| `VITE_STORE_API_KEY` | Medusa publishable key baked into the frontend build. |
| `POSTGRES_PASSWORD` | Optional; defaults to `postgres`. |
| `JWT_SECRET` | Optional; defaults to a placeholder. Set a real value in production. |
| `COOKIE_SECRET` | Optional; defaults to a placeholder. Set a real value in production. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional; used once to create the Medusa admin. |

The workflow also needs the old `deploy.yml` secrets only if you keep that workflow enabled. You can disable it to avoid red checks.

## What happens on push to `sandev`

1. Resolves the only machine on the free plan through `instabox ls --json`.
2. Publishes ports `8001` (Medusa API/admin) and `8000` (storefront), obtaining stable HTTPS URLs.
3. Builds the frontend with `VITE_API_URL` set to the Instabox API URL.
4. Uploads the repo and runs `scripts/instabox/setup.sh` inside the machine.
5. The script starts Postgres and Redis, restores `db/seed.sql` into an empty database, builds and starts the API and nginx storefront, waits for `/health`, and creates the admin if secrets are present.

The published URLs are printed in the workflow's **Report URLs** step and stay the same across deploys.

## Keep-alive

A separate scheduled job runs every 25 minutes and requests the published storefront URL. A public-port request wakes an idle-paused machine and counts as activity, which also extends the free-plan run limit.

## Runtime limits (free plan)

- Idle pause is fixed at 30 minutes and cannot be changed.
- A run starts at 120 minutes and grows with use up to 480 minutes (8 hours).
- After a max-run pause there is a cooldown: 5–20 min, then 60–75 min, then 120–135 min for repeated back-to-back max-run pauses.
- The keep-alive cannot bypass the 8-hour cap or the cooldown. Reliable 24/7 uptime requires a paid plan with idle pause off and unlimited max-run.
