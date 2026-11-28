# Build context is the monorepo root (see docker-compose.yml).
FROM oven/bun:1.4.4

WORKDIR /app

# Install dependencies from the workspace manifests so this layer is cached.
COPY package.json bun.lock ./
COPY apps/backend/package.json ./apps/backend/package.json
COPY apps/storefront/package.json ./apps/storefront/package.json
RUN bun install --frozen-lockfile

COPY apps/storefront ./apps/storefront

# Vite bakes NEXT_PUBLIC_* values into the browser bundle at build time.
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9001
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=
ARG NEXT_PUBLIC_DEFAULT_REGION=in
ARG NEXT_PUBLIC_BASE_URL=http://localhost:8001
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

WORKDIR /app/apps/storefront
RUN bun run build

ENV PORT=8001

EXPOSE 8001

# Bun serves the built SPA plus the Next.js-compatible route handlers.
CMD ["bun", "run", "start"]
