#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="${DATABASE_NAME:-hms}"

mkdir -p "$BACKUP_DIR"

echo "=== HMS Database Backup ==="
echo "Database: $DB_NAME"
echo "Backup dir: $BACKUP_DIR"

docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml exec -T postgres \
  pg_dump -U postgres -d "$DB_NAME" -F c -f "/tmp/backup_${TIMESTAMP}.dump"

docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml cp \
  postgres:/tmp/backup_${TIMESTAMP}.dump "$BACKUP_DIR/backup_${TIMESTAMP}.dump"

echo "Backup saved: $BACKUP_DIR/backup_${TIMESTAMP}.dump"

# Retain last 30 days
find "$BACKUP_DIR" -name "backup_*.dump" -mtime +30 -delete
echo "Cleaned backups older than 30 days."
