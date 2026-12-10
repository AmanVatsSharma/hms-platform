# HMS Platform — India's Most Advanced Hospital Management System

> Multi-tenant, modular HMS built with NestJS. From single clinics to multi-hospital chains.

## Architecture

```
apps/                    # Deployable applications
  api/                   # NestJS REST API (port 3000)
  web/                   # Next.js admin dashboard (port 3001)
  mobile/                # React Native patient/doctor app
  worker/                # BullMQ background workers

libs/
  domains/               # 20 bounded contexts (DDD)
  infrastructure/        # Cross-cutting: auth, db, queue, websocket
  shared/                # Common types, guards, utils, decorators

infrastructure/          # Deployment, docker, k8s, CI/CD
docs/                    # OpenAPI, ADRs, runbooks
```

## Quick Start

```bash
pnpm install
pnpm infra:up      # Postgres 16 + Redis 7 in Docker (needs Docker Desktop running)
pnpm dev:web       # Next.js on http://localhost:3001 with hot reload
```

`apps/web` runs on **mock data** (see `apps/web/src/lib/api/`) so screens can be
built and reviewed without the API. Sign in with any credentials.

> **Status:** `apps/api` does not compile yet — it is being re-founded per the M0
> platform-foundation spec (beads issue `HMS-3hy`). `migrate`, `seed` and the root
> `dev` script depend on it, so don't use them until that lands.

Before opening a PR touching the web app:

```bash
pnpm --filter @hms/web typecheck
pnpm --filter @hms/web lint
pnpm --filter @hms/web build
```

## Stack

- **Runtime:** Node.js 20 + NestJS 10 + TypeScript 5.3
- **ORM:** TypeORM with PostgreSQL
- **Queue:** BullMQ + Redis
- **Cache:** Redis (via infrastructure/cache)
- **Auth:** JWT + MFA + RBAC + tenant isolation
- **Multi-tenancy:** Full tenant isolation with hospitalId scoping
- **Real-time:** WebSockets (NestJS Gateway)
- **Testing:** Jest + Supertest
- **Monitoring:** Health checks, structured logging, audit trail

## Domain Modules

| Module | Responsibility |
|---|---|
| `patient-management` | Registration, demographics, medical history |
| `doctor-management` | Profiles, schedules, specializations, availability |
| `appointment-scheduling` | Booking, rescheduling, cancellations, reminders |
| `emr` | Electronic Medical Records, clinical notes |
| `prescription` | Medications, e-prescribing, refills |
| `laboratory` | Lab orders, results, normal ranges |
| `radiology` | Imaging orders, PACS integration, reports |
| `pharmacy` | Stock, dispensing, drug interactions |
| `billing` | Invoices, payments, insurance claims, TPA |
| `inventory` | Supplies, equipment, stock management |
| `hr` | Staff, payroll, leave, attendance |
| `communication` | SMS, email, in-app notifications, WhatsApp |
| `care-team` | Multi-disciplinary care coordination |
| `waitlist` | Queue management, token system |
| `shift` | Shift scheduling, duty roster |
| `feedback` | Patient feedback, ratings, surveys |
| `insurance` | Policies, claims, TPA management |
| `audit` | Compliance, activity logs, tamper-proof trail |
| `document-management` | Patient documents, imaging files, DICOM |
| `reporting` | Analytics, MIS, regulatory reports |
| `analytics` | Dashboards, KPI tracking, ML predictions |

## License

Proprietary — All rights reserved.
