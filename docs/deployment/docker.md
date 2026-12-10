# Deployment Guide — Docker

## Quick Start (Development)

```bash
git clone https://github.com/your-org/hms-platform.git
cd hms-platform
cp .env.example .env
./scripts/setup.sh
```

## Quick Start (Production)

```bash
cp .env.example .env.production
# Edit .env.production with production values
docker compose -f deploy/docker-compose.prod.yml up -d
./scripts/migrate.sh up
./scripts/seed.sh
```

## Environment Variables

See `.env.example` for all available variables. Minimum required:

- DATABASE_HOST, DATABASE_PORT, DATABASE_USERNAME, DATABASE_PASSWORD, DATABASE_NAME
- REDIS_HOST, REDIS_PASSWORD
- JWT_SECRET (32+ chars), JWT_REFRESH_SECRET (32+ chars)
- ENCRYPTION_KEY (64-char hex string for AES-256-GCM)

## SSL/TLS

Place certificates at `deploy/nginx/ssl/` and update nginx config in docker-compose.prod.yml.

## Backup

```bash
./scripts/backup.sh
```

Schedule via cron:

```
0 2 * * * /path/to/hms-platform/scripts/backup.sh >> /var/log/hms-backup.log 2>&1
```

## Restore

```bash
./scripts/restore.sh ./backups/backup_20240101_020000.dump
```
