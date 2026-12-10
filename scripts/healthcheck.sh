#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-http://localhost:3000/api/v1}"
MAX_RETRIES=10
RETRY_INTERVAL=5

echo "=== HMS Health Check ==="

for i in $(seq 1 $MAX_RETRIES); do
  echo "Attempt $i/$MAX_RETRIES..."

  STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health" 2>/dev/null || echo "000")

  if [ "$STATUS" = "200" ]; then
    echo "API health check PASSED (HTTP $STATUS)"

    # Check Redis
    REDIS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health/redis" 2>/dev/null || echo "000")
    echo "Redis: $( [ "$REDIS_STATUS" = "200" ] && echo 'OK' || echo 'FAIL' )"

    # Check Database
    DB_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health/db" 2>/dev/null || echo "000")
    echo "Database: $( [ "$DB_STATUS" = "200" ] && echo 'OK' || echo 'FAIL' )"

    exit 0
  fi

  echo "Waiting $RETRY_INTERVAL seconds..."
  sleep $RETRY_INTERVAL
done

echo "Health check FAILED after $MAX_RETRIES attempts"
exit 1
