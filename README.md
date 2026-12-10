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
cp .env.example .env
docker compose up -d postgres redis
pnpm install
pnpm run migrate
pnpm run seed
pnpm run dev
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
