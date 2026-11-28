# Build context is the monorepo root (see docker-compose.yml).
FROM oven/bun:1.4.4 AS deps

WORKDIR /app

# Install dependencies from the workspace manifests so this layer is cached.
COPY package.json bun.lock ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
RUN bun install --frozen-lockfile

FROM deps AS builder

COPY frontend ./frontend

# Vite bakes NEXT_PUBLIC_* values into the browser bundle at build time.
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:8001
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=
ARG NEXT_PUBLIC_DEFAULT_REGION=in
ARG NEXT_PUBLIC_BASE_URL=http://localhost:8000
ARG NEXT_PUBLIC_STRIPE_KEY=
ARG NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY=
ARG NEXT_PUBLIC_ADYEN_CLIENT_KEY=
ARG NEXT_PUBLIC_ADYEN_ENVIRONMENT=test
ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=${NEXT_PUBLIC_MEDUSA_BACKEND_URL} \
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_DEFAULT_REGION=${NEXT_PUBLIC_DEFAULT_REGION} \
    NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL} \
    NEXT_PUBLIC_STRIPE_KEY=${NEXT_PUBLIC_STRIPE_KEY} \
    NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY=${NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_ADYEN_CLIENT_KEY=${NEXT_PUBLIC_ADYEN_CLIENT_KEY} \
    NEXT_PUBLIC_ADYEN_ENVIRONMENT=${NEXT_PUBLIC_ADYEN_ENVIRONMENT}

WORKDIR /app/frontend
RUN bun run build

# The workspace install contains the backend's dependency tree too. Generate a
# frontend-only manifest + lockfile so the runtime image installs just what
# the frontend needs. @medusajs/types is used by route handlers, so it is
# kept even though it was a dev dependency.
RUN mkdir -p /tmp/frontend-runtime && \
    cp /app/frontend/package.json /tmp/frontend-runtime/package.json && \
    bun -e 'const fs = require("node:fs"); const path = "/tmp/frontend-runtime/package.json"; const p = JSON.parse(fs.readFileSync(path, "utf8")); p.dependencies["@medusajs/types"] = p.devDependencies["@medusajs/types"]; delete p.devDependencies; delete p.packageManager; p.scripts = {}; fs.writeFileSync(path, JSON.stringify(p, null, 2))' && \
    cd /tmp/frontend-runtime && bun install --lockfile-only

FROM oven/bun:1.4.4 AS runner

WORKDIR /app

# Install from the frontend-only lockfile generated above. No backend
# packages, no build tools, no install cache from the builder stage.
COPY --from=builder /tmp/frontend-runtime/package.json /tmp/frontend-runtime/bun.lock ./
RUN bun install --frozen-lockfile

# The Bun server serves dist/ but also runs the original route handlers from
# src/app in TypeScript, so the whole frontend source is needed at runtime.
COPY --from=builder /app/frontend ./frontend

WORKDIR /app/frontend

ENV PORT=8000

EXPOSE 8000

# Bun serves the built SPA plus the Next.js-compatible route handlers.
CMD ["bun", "run", "start"]
