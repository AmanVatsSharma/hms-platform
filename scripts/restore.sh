#!/usr/bin/env bash
set -euo pipefail

BACKUP_FILE="${1:?Usage: $0 <backup_file>}"
DB_NAME="${DATABASE_NAME:-hms}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "=== HMS Database Restore ==="
echo "Restoring from: $BACKUP_FILE"
echo "Target database: $DB_NAME"
read -p "This will overwrite the current database. Continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
  echo "Restore cancelled."
  exit 0
fi

docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml cp "$BACKUP_FILE" postgres:/tmp/restore.dump
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml exec -T postgres \
  pg_restore -U postgres -d "$DB_NAME" -c "/tmp/restore.dump"

echo "Restore complete."
