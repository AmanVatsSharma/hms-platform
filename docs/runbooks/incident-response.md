# Incident Response Runbook

## Severity Levels

| Level | Description | Response Time | Examples |
|---|---|---|---|
| P0 — Critical | Service down, data loss risk | 15 min | DB failure, auth outage |
| P1 — High | Major feature broken | 1 hour | Payment failures, EMR down |
| P2 — Medium | Degraded service | 4 hours | Slow queries, cache miss |
| P3 — Low | Minor issue | 1 day | UI glitch, non-critical bug |

## Common Incidents

### Database Connection Pool Exhausted

1. Check pool metrics: `curl localhost:3000/metrics | grep db_pool`
2. Restart API pods: `kubectl rollout restart deployment/hms-api -n hms`
3. If persistent: increase pool size in values.yaml

### Redis Memory Full

1. Check Redis memory: `redis-cli INFO memory`
2. Flush expired keys: `redis-cli --scan --pattern "session:*" | head -1000 | xargs redis-cli DEL`
3. Scale Redis if needed

### API High Latency

1. Check slow queries: `curl localhost:3000/metrics | grep http_request_duration`
2. Check DB load: `kubectl top pods -n hms`
3. Scale API replicas: `kubectl scale deployment/hms-api --replicas=5 -n hms`

### Queue Backlog

1. Check queue depth: `curl localhost:3000/metrics | grep queue_size`
2. Scale workers: `kubectl scale deployment/hms-worker --replicas=5 -n hms`
