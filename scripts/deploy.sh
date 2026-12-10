#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:-staging}"
VERSION="${2:-latest}"

echo "=== HMS Deploy: $ENVIRONMENT v$VERSION ==="

if [ "$ENVIRONMENT" = "production" ]; then
  COMPOSE_FILE="deploy/docker-compose.prod.yml"
  EXTRA_ARGS="--profile monitoring"
else
  COMPOSE_FILE="docker-compose.yml"
  EXTRA_ARGS=""
fi

echo "Pulling images..."
docker compose -f "$COMPOSE_FILE" $EXTRA_ARGS pull

echo "Building and starting services..."
docker compose -f "$COMPOSE_FILE" $EXTRA_ARGS up -d --build

echo "Running migrations..."
export DATABASE_HOST=postgres DATABASE_PORT=5432 DATABASE_USERNAME=postgres DATABASE_PASSWORD=postgres DATABASE_NAME=hms
./scripts/migrate.sh up

echo "Running health check..."
sleep 10
./scripts/healthcheck.sh

echo "Deploy to $ENVIRONMENT complete."
