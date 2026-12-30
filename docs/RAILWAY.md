# Railway deployment (split stack)

This is a separate deployment experiment alongside Instabox.

## Stack

- **Backend + Medusa auth:** Railway Docker service `scaper-choice-api`
- **Database:** existing Neon Postgres
- **Product images:** existing Neon Object Storage bucket `product-images`
- **Frontend:** Cloudflare Pages, built with `VITE_API_URL` pointing to Railway

No Redis service is used; Medusa falls back to its in-memory fake Redis.

## Railway resources

- Project: `scaper-choice` (`d0a56a31-e605-4c43-9c93-ba77afa0ef44`)
- Environment: `production`
- Service: `scaper-choice-api`
- Source: `Santhosh-609/medu`, branch `sandev`
- Dockerfile: root `Dockerfile` via `RAILWAY_DOCKERFILE_PATH=Dockerfile`
- URL: https://scaper-choice-api-production.up.railway.app
- Health: `/health`

## Admin

Admin users are created with the Medusa CLI (`medusa user -e <email> -p <password>`).
Credentials are stored in the team password manager, never in this repository.
If a password was ever committed to this file, rotate it immediately and purge it from
git history if the repository was shared.

## Variables

Railway service variables hold `DATABASE_URL`, JWT/COOKIE secrets, S3 credentials for the Neon bucket, and CORS allowing the Cloudflare Pages and Railway domains. Secrets are never committed.

## Credit observation

Baseline recorded 2026-12-16:

- Workspace total: ~$0.1466 (includes the unrelated `bakes` project)
- `scaper-choice` project: ~$0.0011

No usage limit is set; usage is being observed.
