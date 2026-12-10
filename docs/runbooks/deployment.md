# Deployment Runbook

## Pre-Deployment Checklist

- [ ] All CI checks green
- [ ] Database migrations reviewed and tested
- [ ] Changelog updated
- [ ] Rollback plan documented
- [ ] On-call team notified (production only)

## Deployment Steps

1. Merge PR to main (triggers CI/CD)
2. CI runs: lint → test → build → typecheck
3. If CI passes, deploy to staging
4. Run smoke tests on staging
5. Deploy to production (blue-green)
6. Monitor metrics for 30 min
7. If issues: rollback to previous version

## Rollback Procedure

```bash
# Rollback Helm release
helm rollback hms -n hms

# Or rollback Docker Compose
docker compose -f deploy/docker-compose.prod.yml up -d --force-recreate api
```
