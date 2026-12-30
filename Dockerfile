# Build context is the monorepo root. Used by Railway (RAILWAY_DOCKERFILE_PATH=Dockerfile,
# see docs/RAILWAY.md). backend/Dockerfile is the equivalent for local Docker Compose.
FROM oven/bun:1.4.4

# Medusa's CLI is a Node script and its config loader does not work under Bun.
COPY --from=node:24-bookworm-slim /usr/local/bin/node /usr/local/bin/node

WORKDIR /app

# Install dependencies from the workspace manifests so this layer is cached.
COPY package.json bun.lock ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
RUN bun install --frozen-lockfile

COPY backend ./backend

WORKDIR /app/backend

# Medusa reads the config while building; runtime values come from the host.
ARG DATABASE_URL=postgres://postgres:postgres@postgres:5432/scaper_choice
ARG JWT_SECRET=build-only-secret
ARG COOKIE_SECRET=build-only-secret
RUN DATABASE_URL="$DATABASE_URL" \
    JWT_SECRET="$JWT_SECRET" \
    COOKIE_SECRET="$COOKIE_SECRET" \
    STORE_CORS=http://localhost:8000 \
    ADMIN_CORS=http://localhost:8001 \
    AUTH_CORS=http://localhost:8001 \
    node ./node_modules/.bin/medusa build

ENV NODE_ENV=production \
    PORT=8001

EXPOSE 8001

# The production admin build lives in .medusa/server/public/admin, so Medusa
# must be started from that directory.
CMD ["sh", "-c", "cd .medusa/server && node ../../node_modules/.bin/medusa start"]
