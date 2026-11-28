# Build context is the monorepo root (see docker-compose.yml).
FROM ghcr.io/voidzero-dev/vite-plus:1.4.0 AS build

WORKDIR /app

# Install dependencies from the workspace manifests so this layer is cached.
COPY --chown=vp:vp package.json bun.lock ./
COPY --chown=vp:vp frontend/package.json ./frontend/package.json
RUN vp install --frozen-lockfile

COPY --chown=vp:vp frontend ./frontend

# Vite inlines VITE_* values into the browser bundle at build time.
ARG VITE_API_URL=http://localhost:8001
ARG VITE_STORE_API_KEY=
ARG VITE_BASE_URL=http://localhost:8000
ARG VITE_DEFAULT_REGION=in
ENV VITE_API_URL=${VITE_API_URL} \
    VITE_STORE_API_KEY=${VITE_STORE_API_KEY} \
    VITE_BASE_URL=${VITE_BASE_URL} \
    VITE_DEFAULT_REGION=${VITE_DEFAULT_REGION}

WORKDIR /app/frontend
RUN vp build

FROM nginx:alpine AS runtime

COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8000
