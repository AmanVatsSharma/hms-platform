#!/usr/bin/env bash
set -euo pipefail

# Run TypeORM migrations
# Usage: ./scripts/migrate.sh [up|down|show] [steps]
# Default: up

ACTION="${1:-up}"
STEPS="${2:-0}"

echo "=== HMS Database Migration: $ACTION ==="

export DATABASE_HOST="${DATABASE_HOST:-localhost}"
export DATABASE_PORT="${DATABASE_PORT:-5432}"
export DATABASE_USERNAME="${DATABASE_USERNAME:-postgres}"
export DATABASE_PASSWORD="${DATABASE_PASSWORD:-postgres}"
export DATABASE_NAME="${DATABASE_NAME:-hms}"

cd "$(dirname "$0")/.."

if [ "$ACTION" = "up" ]; then
  echo "Running migrations..."
  npx nx run api:migrate -- "$DATABASE_NAME" "$DATABASE_USERNAME" "$DATABASE_PASSWORD" "$DATABASE_HOST" "$DATABASE_PORT"
elif [ "$ACTION" = "down" ]; then
  echo "Reverting $STEPS migrations..."
  npx nx run api:migrate:revert -- "$STEPS"
elif [ "$ACTION" = "show" ]; then
  echo "Showing pending migrations..."
  npx nx run api:migrate:show
else
  echo "Unknown action: $ACTION. Use up, down, or show."
  exit 1
fi

echo "Migration complete."
