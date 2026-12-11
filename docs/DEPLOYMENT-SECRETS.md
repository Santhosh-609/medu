# Push-driven deployment

A push to `sandev` triggers all three deployments on free tiers:

| Target | Automation |
| --- | --- |
| Medusa API (Render) | Render's Git auto-deploy — already enabled, no action needed. |
| Neon database | `.github/workflows/deploy.yml` applies `neon.ts` and runs `medusa db:migrate`. |
| Frontend (Cloudflare Pages) | `.github/workflows/deploy.yml` builds `frontend/` and runs `wrangler pages deploy`. |

GitHub Actions are free for this public repository.

## Secrets to add once in GitHub

Go to **GitHub repo → Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Where to get it |
| --- | --- |
| `NEON_API_KEY` | Neon Console → Account Settings → API Keys. Needs permission to manage the `silent-glade-01533931` project. |
| `NEON_DATABASE_URL` | The **direct/unpooled** connection string for the Neon `production` branch (hostname without `-pooler`). It is already in the local root `.env` as `DATABASE_URL_UNPOOLED`; copy that value. Never commit it. |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create Token. Use the "Edit Cloudflare Workers" template or grant `Account:Cloudflare Pages:Edit` and `Account:Account Settings:Read`. |
| `CLOUDFLARE_ACCOUNT_ID` | `23a4e8e9530ddf32423e0ec01439376c` |
| `VITE_STORE_API_KEY` | The Medusa publishable API key. It is in the local root `.env` as `VITE_STORE_API_KEY`, or in Medusa Admin → API Keys. It is public by design, but keep it as a secret for convenience. |

`NEON_PROJECT_ID` is fixed in the workflow (`silent-glade-01533931`), so no secret is needed for it.

## Notes

- The two jobs in the workflow run in parallel. Render deploys independently on the same push; schema migrations are additive, so a brief overlap is safe. For strict ordering you would need a paid Render plan (pre-deploy command) or an extra `RENDER_API_KEY` secret and a deploy step.
- After the first run, check **Actions** in GitHub for job status. A missing secret fails only the job that needs it.
- If you change the Cloudflare Pages project name or deployment branch, update the `command:` line in the workflow.
