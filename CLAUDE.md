# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

HMS Platform — multi-tenant hospital management system. India-targeted, small-clinic to multi-hospital. Tech stack: NestJS (API), Next.js (web dashboard), React Native (mobile), BullMQ (background worker), TypeORM, PostgreSQL, Redis. Nx monorepo, pnpm workspaces.

## Commands

All commands use pnpm. Always prefix Nx commands with `pnpm exec nx` or use the root scripts:

```bash
pnpm build          # nx run-many --target=build --all
pnpm test           # nx run-many --target=test --all
pnpm lint           # nx run-many --target=lint --all
pnpm typecheck      # nx run-many --target=typecheck --all
pnpm dev            # serve all apps in parallel
pnpm docker:up      # start postgres + redis + api + worker via docker compose
pnpm docker:down
pnpm migrate:dev    # run TypeORM migrations against local DB
pnpm seed:dev       # seed local DB
```

Run a single project's target: `pnpm exec nx test patient-management` or `pnpm exec nx build api --configuration=local`.

Tests are Jest. Run a single test file: `pnpm exec nx test billing -- --testPathPattern="billing.service"`.

## Architecture

### Nx Monorepo Layout

```
apps/
  api/          NestJS REST API — main entrypoint, imports all domain modules
  web/          Next.js admin dashboard (placeholder)
  mobile/       React Native app (placeholder)
  worker/       BullMQ background worker (placeholder)
libs/
  domains/      21 bounded-context modules (one per hospital domain)
  infrastructure/  Cross-cutting concerns (auth, cache, queue, audit, email, sms, storage, websocket, etc.)
  shared/        Shared types, guards, decorators, pipes, utils, validation
```

### Path Aliases

All imports use `@hms/` aliases (defined in `tsconfig.base.json`):
- `@hms/domains/<name>` — domain modules (e.g., `@hms/domains/patient-management`)
- `@hms/infrastructure/<name>` — infrastructure modules
- `@hms/shared/*` — shared libraries

### Domain Module Pattern

Every domain under `libs/domains/<name>/src/` follows the same structure:
```
<Name>Module.ts          — NestJS module definition
controllers/            — Route handlers
services/               — Business logic (currently scaffold stubs returning placeholder data)
dto/                    — Request/response shapes
entities/               — TypeORM entities
index.ts                — Barrel exports for the @hms path alias
lib.ts                  — Module-level re-exports for Nx
```

Domains are independently importable. The API app's `app.module.ts` imports all domain modules. Each domain is a self-contained bounded context — do not import domain internals across domain boundaries; use events or explicit service interfaces instead.

### Domain Inventory (21 total)

Core clinical: `patient-management`, `doctor-management`, `appointment-scheduling`, `emr`, `laboratory`, `radiology`, `pharmacy`, `ward-management`, `blood-bank`, `emergency-room`
Operations: `billing`, `inventory`, `department-management`, `orders`, `hr`
Administrative: `tenant-management`, `user-management`, `settings`, `document-management`, `audit`, `notification`
Intelligence: `analytics`, `reporting`

### Multi-Tenancy

Tenant isolation is a first-class concern. Every query must scope by `hospitalId` (the tenant identifier). The `tenant-management` domain handles tenant lifecycle. The `audit` domain logs all cross-tenant operations. Infrastructure modules (`auth`, `cache`, `storage`) enforce tenant context via the request pipeline.

### Beads Issue Tracker

This project uses `bd` (beads) for task tracking. Use `bd ready`, `bd show <id>`, `bd update <id> --claim`, `bd close <id>`. Do not use markdown TODO lists. Run `bd prime` for full reference.

### Local Development Environment

Docker Compose brings up PostgreSQL 16, Redis 7, the NestJS API (port 3000), and the background worker. The API depends on both Postgres and Redis being healthy before starting. Environment variables are passed inline in `docker-compose.yml`.

### Codebase Maturity

Domain services are scaffolded with stub implementations returning placeholder data. Most entity files exist but repository wiring is incomplete. The shared and infrastructure libraries are more complete than the domain services. Web, mobile, and worker apps are placeholders.
