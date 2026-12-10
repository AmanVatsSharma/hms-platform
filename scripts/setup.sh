#!/usr/bin/env bash
set -euo pipefail

echo "=== HMS Platform Setup ==="

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "ERROR: Node.js is required but not installed."; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "ERROR: pnpm is required. Run: npm install -g pnpm"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "ERROR: Docker is required but not installed."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "ERROR: docker-compose is required."; exit 1; }

echo "Prerequisites OK: Node $(node -v), pnpm $(pnpm -v), Docker $(docker -v)"

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Setup environment
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example — please edit with your settings."
fi

# Start infrastructure
echo "Starting PostgreSQL and Redis..."
docker compose up -d postgres redis

# Wait for Postgres
echo "Waiting for PostgreSQL..."
for i in $(seq 1 30); do
  if docker compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; then
    echo "PostgreSQL is ready."
    break
  fi
  sleep 2
done

# Run migrations
echo "Running database migrations..."
pnpm db:migrate

# Seed database
echo "Seeding database..."
pnpm db:seed

echo ""
echo "=========================================="
echo "  HMS Platform setup complete!"
echo "=========================================="
echo ""
echo "Start the API:    pnpm start:dev"
echo "API docs:         http://localhost:3000/api/docs"
echo "PgAdmin:          http://localhost:5050"
echo "Redis Commander:  http://localhost:8081"
echo ""
