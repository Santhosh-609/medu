#!/usr/bin/env bash
set -euo pipefail

trap 'rc=$?; echo "::error::Instabox setup failed at line $LINENO: $BASH_COMMAND (exit $rc)"; exit $rc' ERR

APP_DIR=/data/home/scaper-choice
SUDO=""
if ! docker info >/dev/null 2>&1; then
  SUDO="sudo"
fi
COMPOSE="$SUDO docker compose -f docker-compose.instabox.yml"

cd "$APP_DIR"

set -a
. ./.env
set +a

echo "Preparing persistent upload directory..."
sudo mkdir -p backend/uploads
sudo chmod 777 backend/uploads

echo "Starting postgres and redis..."
$COMPOSE up -d postgres redis

until $COMPOSE exec -T postgres pg_isready -U postgres -d scaper_choice >/dev/null 2>&1; do
  sleep 2
done

TABLES=$($COMPOSE exec -T postgres psql -U postgres -d scaper_choice -tAc \
  "select count(*) from information_schema.tables where table_schema='public'" | tr -d '[:space:]')
STORES=$($COMPOSE exec -T postgres psql -U postgres -d scaper_choice -tAc \
  "select count(*) from public.store" 2>/dev/null | tr -d '[:space:]' || echo 0)

if [ "${STORES:-0}" -lt 1 ]; then
  if [ "${TABLES:-0}" -gt 0 ]; then
    echo "Resetting partial database schema..."
    $COMPOSE exec -T postgres psql -U postgres -d scaper_choice -c \
      "drop schema public cascade; create schema public;" >/dev/null
  fi
  echo "Restoring the sanitized database snapshot..."
  $COMPOSE exec -T postgres psql -U postgres -d scaper_choice < db/seed.sql >/dev/null
else
  echo "Database already has data; skipping restore."
fi

if [ ! -f frontend/dist/index.html ]; then
  echo "Building frontend inside Instabox..."
  set -a
  . ./.env
  set +a
  command -v bun >/dev/null 2>&1 || { echo "::error::bun is not available in the machine"; exit 1; }
  bun install --frozen-lockfile
  (cd frontend && bun run build)
fi

echo "Building and starting the API and storefront..."
if ! $COMPOSE up -d --build api web > /tmp/instabox-compose-up.log 2>&1; then
  echo "::error::Compose build failed: $(tail -n 30 /tmp/instabox-compose-up.log | tr '\n' ' ')"
  exit 1
fi

echo "Waiting for the API..."
for _ in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:8001/health >/dev/null 2>&1; then
    break
  fi
  sleep 3
done

echo "Seeding aquarium additions..."
if ! (cat backend/src/scripts/seed-aquarium-additions.ts | $COMPOSE exec -u root -T api sh -c \
  'mkdir -p /app/backend/src/scripts && cat > /app/backend/src/scripts/seed-aquarium-additions.ts') \
  > /tmp/instabox-seed-copy.log 2>&1; then
  echo "::error::Seed script copy failed: $(tail -n 20 /tmp/instabox-seed-copy.log | tr '\n' ' ')"
  exit 1
fi
if ! $COMPOSE exec -u root -T api sh -c \
  'cd /app/backend && node ./node_modules/.bin/medusa exec ./src/scripts/seed-aquarium-additions.ts' \
  > /tmp/instabox-seed-additions.log 2>&1; then
  echo "::error::Aquarium additions seed failed: $(tail -n 30 /tmp/instabox-seed-additions.log | tr '\n' ' ')"
  exit 1
fi

if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  echo "Ensuring admin user exists..."
  STATUS=$($COMPOSE exec -T -e ADMIN_EMAIL -e ADMIN_PASSWORD api node -e '
    fetch("http://127.0.0.1:8001/auth/user/emailpass", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
    }).then(r => process.stdout.write(String(r.status))).catch(() => process.stdout.write("0"))
  ' | tr -d '[:space:]')

  if [ "${STATUS:-0}" = "200" ]; then
    echo "::notice::Admin user already exists"
  else
    if ! $COMPOSE exec -T -e ADMIN_EMAIL -e ADMIN_PASSWORD api sh -c \
      'cd /app/backend && node ./node_modules/.bin/medusa user -e "$ADMIN_EMAIL" -p "$ADMIN_PASSWORD"' \
      > /tmp/instabox-admin.log 2>&1; then
      echo "::error::Admin creation failed: $(tail -n 20 /tmp/instabox-admin.log | tr '\n' ' ')"
      exit 1
    fi
    echo "::notice::Admin user created"
  fi
else
  echo "::warning::ADMIN_EMAIL/ADMIN_PASSWORD not set; admin not created"
fi

echo "Instabox setup complete."
