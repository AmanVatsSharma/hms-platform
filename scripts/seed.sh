#!/usr/bin/env bash
set -euo pipefail

echo "=== HMS Database Seed ==="

export DATABASE_HOST="${DATABASE_HOST:-localhost}"
export DATABASE_PORT="${DATABASE_PORT:-5432}"
export DATABASE_USERNAME="${DATABASE_USERNAME:-postgres}"
export DATABASE_PASSWORD="${DATABASE_PASSWORD:-postgres}"
export DATABASE_NAME="${DATABASE_NAME:-hms}"

cd "$(dirname "$0")/.."
pnpm db:seed

echo "Seed complete."
