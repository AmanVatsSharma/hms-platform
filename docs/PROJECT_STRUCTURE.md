# HMS Platform — Complete Project Structure

> **Audience:** Developers, architects, and sales engineering teams building, selling, and deploying the HMS platform.
> **Scope:** Single-specialty clinic → multi-specialty hospital → multi-hospital chain (India-first, global-ready).
> **Last updated:** 2025-07-09

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Monorepo Layout](#2-monorepo-layout)
3. [apps/ — Executable Applications](#3-apps--executable-applications)
4. [libs/ — Shared Libraries](#4-libs--shared-libraries)
5. [libs/domains/ — Business Domain Modules](#5-libsdomains--business-domain-modules)
6. [libs/infrastructure/ — Cross-Cutting Technical Concerns](#6-libsinfrastructure--cross-cutting-technical-concerns)
7. [libs/shared/ — Shared Utilities](#7-libsshared--shared-utilities)
8. [deploy/ — Infrastructure as Code](#8-deploy--infrastructure-as-code)
9. [scripts/ — Operational Scripts](#9-scripts--operational-scripts)
10. [tests/ — Test Strategy](#10-tests--test-strategy)
11. [docs/ — Documentation](#11-docs--documentation)
12. [Domain Map — What Each Module Owns](#12-domain-map--what-each-module-owns)
13. [Data Flow Diagram](#13-data-flow-diagram)
14. [Environment & Config](#14-environment--config)
15. [CI/CD Pipeline](#15-cicd-pipeline)
16. [Scalability & Multi-Tenancy](#16-scalability--multi-tenancy)
17. [What Already Exists vs What Needs Building](#17-what-already-exists-vs-what-needs-building)

---

## 1. Design Principles

| Principle | How It Applies |
|---|---|
| **Modular by domain** | Each clinical/operational domain is an independent Nx lib. Can be enabled/disabled per hospital. |
| **Multi-tenant at the DB layer** | Every table has `hospital_id`. Row-level security enforced by `TenantGuard`. One DB per customer for enterprise tier. |
| **Clean architecture** | Domain → infrastructure → shared. No reverse dependencies. |
| **Event-driven** | Domain events (patient-registered, appointment-booked, invoice-paid) flow through BullMQ. |
| **HIPRA-ready** | Audit logs on every mutation, field-level encryption for PHI, role-based access, MFA. |
| **India-first** | ABHA integration, GST invoicing, Indian state/city master data, SMS (MSG91/Twillio), UPI payments. |
| **Sellable as SaaS + On-prem** | Docker Compose for single-server, Helm + Terraform for cloud, offline bundle for air-gapped hospitals. |

---

## 2. Monorepo Layout

```
hms-platform/
│
├── apps/                          # Runnables (Nx project targets)
│   ├── api/                       # NestJS backend
│   ├── web/                       # Patient portal (Next.js)
│   ├── admin/                     # Hospital admin dashboard (Vite + React)
│   └── worker/                    # BullMQ background workers
│
├── libs/                          # Libraries (imported by apps)
│   ├── domains/                   # Business logic — 18 domain modules
│   ├── infrastructure/            # Technical cross-cutting concerns
│   └── shared/                    # Utilities, types, constants, UI tokens
│
├── deploy/                        # Infrastructure as code
│   ├── docker/                    # Dockerfile, Compose
│   ├── helm/                      # Kubernetes Helm chart
│   └── terraform/                 # Cloud provisioning (AWS/GCP/Azure)
│
├── scripts/                       # Dev-ops shell scripts
├── tests/                         # Integration + E2E
├── docs/                          # All documentation
├── migrations/                    # Global TypeORM migrations
├── seeds/                         # Global seed data
├── tools/                         # Developer utilities
│
├── nx.json                        # Nx workspace config
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── Makefile                       # Dev shortcuts
└── CLAUDE.md                      # AI agent context
```

---

## 3. apps/ — Executable Applications

### apps/api/ — NestJS Backend (port 3000)

```
apps/api/
├── src/
│   ├── main.ts                    # Bootstrap: NestFactory, CORS, ValidationPipe, Swagger
│   ├── app.module.ts              # Root module — imports all domain + infra modules
│   ├── config/
│   │   ├── swagger.config.ts      # OpenAPI/Swagger setup
│   │   └── validation.config.ts   # Zod env validation
│   ├── common/                    # App-wide NestJS concerns
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts   # Request/response logging
│   │   │   └── transform.interceptor.ts # Standardized API response envelope
│   │   ├── filters/
│   │   │   ├── http-exception.filter.ts
│   │   │   ├── all-exceptions.filter.ts  # Catches unhandled, formats to envelope
│   │   │   └── prisma-exception.filter.ts
│   │   └── decorators/
│   │       ├── current-user.decorator.ts
│   │       ├── current-hospital.decorator.ts
│   │       └── roles.decorator.ts
│   ├── middleware/
│   │   └── tenant.middleware.ts   # Resolves hospital_id from subdomain/JWT
│   ├── guards/                    # Thin re-exports (logic lives in libs/infrastructure/auth)
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   └── tenant.guard.ts
│   ├── health/
│   │   ├── health.controller.ts   # /health, /health/ready, /health/live
│   │   └── health.module.ts
│   ├── controllers/
│   │   └── platform.controller.ts # Platform-level routes (not hospital-scoped)
│   ├── database/
│   │   └── seed.ts                # Seeds master data + demo hospital
│   └── seeds/
│       └── schema.sql             # Master seed SQL (tables for all domains)
│
├── test/
│   └── app.e2e-spec.ts
├── Dockerfile
├── Dockerfile.dev
└── project.json
```

### apps/web/ — Patient Portal (Next.js, port 3001)

```
apps/web/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Landing page
│   │   ├── (auth)/                # Auth route group
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/           # Authenticated patient routes
│   │   │   ├── page.tsx           # Dashboard overview
│   │   │   ├── appointments/page.tsx
│   │   │   ├── prescriptions/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── bills/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── book/page.tsx          # Public appointment booking
│   ├── features/                  # Feature-based folders
│   │   ├── auth/
│   │   ├── appointments/
│   │   ├── billing/
│   │   ├── lab-results/
│   │   ├── prescriptions/
│   │   └── documents/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── layout/
│   │   └── forms/
│   ├── lib/
│   │   ├── api/                   # API client (Axios/Fetch wrapper)
│   │   ├── auth/                  # Auth helpers, token refresh
│   │   └── utils/
│   ├── hooks/                     # Custom React hooks
│   ├── styles/
│   └── types/
```

### apps/admin/ — Hospital Admin Dashboard (Vite + React + React Router)

```
apps/admin/
├── src/
│   ├── app/
│   │   ├── main.tsx
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx          # Overview: stats, charts, today's activity
│   │   ├── Patients/
│   │   │   ├── List.tsx
│   │   │   ├── Register.tsx       # Patient registration form
│   │   │   ├── Detail.tsx
│   │   │   └── Search.tsx
│   │   ├── Appointments/
│   │   │   ├── Calendar.tsx       # Calendar view
│   │   │   ├── Book.tsx
│   │   │   └── List.tsx
│   │   ├── Doctors/
│   │   │   ├── List.tsx
│   │   │   └── Schedule.tsx
│   │   ├── Billing/
│   │   │   ├── Invoices.tsx
│   │   │   ├── Payments.tsx
│   │   │   └── Reports.tsx
│   │   ├── Laboratory/
│   │   │   ├── Orders.tsx
│   │   │   └── Reports.tsx
│   │   ├── Pharmacy/
│   │   │   ├── Inventory.tsx
│   │   │   ├── Dispense.tsx
│   │   │   └── Prescriptions.tsx
│   │   ├── Radiology/
│   │   ├── Inventory/
│   │   ├── BloodBank/
│   │   ├── Ward/
│   │   ├── Emergency/
│   │   ├── Users/
│   │   ├── Departments/
│   │   ├── Settings/
│   │   └── Reports/
│   ├── components/
│   │   ├── ui/                    # Radix/shadden UI primitives
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── AppShell.tsx
│   │   └── charts/                # Recharts / Chart.js wrappers
│   ├── lib/
│   │   ├── api/                   # Axios instance, interceptors
│   │   ├── auth/                  # Auth state, token mgmt
│   │   ├── stores/                # Zustand state management
│   │   └── utils/
│   ├── hooks/
│   ├── styles/
│   └── types/
```

### apps/worker/ — Background Job Processor

```
apps/worker/
├── src/
│   ├── main.ts                    # Bootstraps BullMQ processor
│   ├── worker.module.ts
│   └── processors/
│       ├── email.processor.ts     # Send emails
│       ├── sms.processor.ts       # Send SMS notifications
│       ├── whatsapp.processor.ts  # WhatsApp notifications
│       ├── lab-report.processor.ts # Generate PDF lab reports
│       ├── billing.processor.ts   # Generate invoices, payment reminders
│       ├── appointment.processor.ts # Appointment reminders
│       ├── inventory.processor.ts # Stock alerts, expiry alerts
│       └── backup.processor.ts    # Scheduled DB backups
```

---

## 4. libs/ — Shared Libraries

### Dependency Rules (strict)

```
domains/  ──depends on──►  infrastructure/  ──depends on──►  shared/
                                                ▲
                                                │
libs/data-access/  (optional — base repos)
```

**Rule:** `domains/` can import from `infrastructure/` and `shared/`. `infrastructure/` can import from `shared/` only. `shared/` never imports from either.

---

## 5. libs/domains/ — Business Domain Modules

> Each domain module is self-contained: entity + DTOs + service + controller + repository + migrations + seeds + tests.
> **18 domains total.**

```
libs/domains/
│
├── patient-management/           # ★ START HERE — foundation for everything
│   ├── src/
│   │   ├── entities/
│   │   │   └── patient.entity.ts
│   │   ├── dto/
│   │   │   ├── patient-create.dto.ts
│   │   │   ├── patient-update.dto.ts
│   │   │   ├── patient-search.dto.ts
│   │   │   └── patient-response.dto.ts
│   │   ├── services/
│   │   │   ├── patients.service.ts
│   │   │   └── mrn-generator.service.ts
│   │   ├── controllers/
│   │   │   ├── patients.controller.ts
│   │   │   └── patient-management.controller.ts
│   │   ├── repositories/
│   │   │   └── patient.repository.ts
│   │   ├── mappers/
│   │   │   └── patient.mapper.ts     # Entity ↔ DTO conversion
│   │   ├── validators/
│   │   │   └── patient.validator.ts
│   │   ├── events/
│   │   │   └── patient.events.ts     # PatientRegistered, PatientUpdated
│   │   ├── PatientManagementModule.ts
│   │   └── index.ts
│   ├── migrations/
│   │   └── 001-create-patients.ts
│   ├── seeds/
│   │   └── demo-patients.ts
│   ├── project.json
│   ├── tsconfig.lib.json
│   ├── tsconfig.spec.json
│   ├── jest.config.ts
│   └── package.json
│
├── appointment-scheduling/       # Calendar, slots, waitlist, recurring
├── user-management/              # Doctors, nurses, staff, roles, permissions
├── department-management/        # Departments, bed categories
├── emr/                          # Electronic Medical Records
│                                 # Vitals, diagnoses, treatment plans, progress notes
├── orders/                       # Unified order entry (IP/OP orders)
├── laboratory/                   # Lab tests, test catalog, sample collection, reports
├── radiology/                    # Imaging studies, PACS integration
├── pharmacy/                     # Prescriptions, dispensing, inventory linkage
├── inventory/                    # Stock management, expiry, suppliers
├── billing/                      # Invoices, payments, GST, insurance claims
├── blood-bank/                   # Blood inventory, cross-matching, requests
├── ward-management/              # Bed management, admissions, transfers, discharges
├── emergency-room/               # ER triage, trauma, emergency protocols
├── notification/                 # SMS, Email, WhatsApp, in-app notification dispatch
├── analytics/                    # Hospital KPIs, dashboards, reports
├── reporting/                    # Scheduled reports, exports (PDF/Excel)
├── document-management/          # File uploads, DMS, ABHA document linkage
└── settings/                     # Hospital config, feature flags, branding
```

---

## 6. libs/infrastructure/ — Cross-Cutting Technical Concerns

> These are framework-level modules. They know HOW to do things, not WHAT business thing to do.

```
libs/infrastructure/
├── database/                     # TypeORM connection, migrations runner, base entities
│   ├── src/
│   │   ├── DatabaseModule.ts
│   │   ├── database.module.ts    # TypeORM forRoot config
│   │   ├── database-config.service.ts
│   │   ├── entities/             # Shared base entities
│   │   │   ├── base.entity.ts    # id, hospitalId, createdAt, updatedAt, deletedAt
│   │   │   ├── hospital.entity.ts
│   │   │   ├── user.entity.ts
│   │   │   ├── role.entity.ts
│   │   │   ├── patient.entity.ts    # ← Master patient entity (seed schema)
│   │   │   ├── appointment.entity.ts
│   │   │   ├── billing.entity.ts
│   │   │   ├── emr.entity.ts
│   │   │   ├── lab.order.entity.ts
│   │   │   ├── radiology.study.entity.ts
│   │   │   ├── pharmacy.prescription.entity.ts
│   │   │   ├── pharmacy.stock.entity.ts
│   │   │   ├── inventory.item.entity.ts
│   │   │   └── inventory.stock.entity.ts
│   │   ├── repositories/         # Base TypeORM repositories
│   │   │   ├── base.repository.ts   # Generic CRUD, pagination, soft-delete
│   │   │   ├── patient.repository.ts
│   │   │   ├── user.repository.ts
│   │   │   ├── hospital.repository.ts
│   │   │   └── appointment.repository.ts
│   │   ├── migrations/
│   │   │   └── 001-initial-schema.ts
│   │   ├── seeds/
│   │   │   └── seed.ts           # Orchestrates seed execution
│   │   └── index.ts
│   └── project.json
│
├── auth/                         # JWT, OAuth2, RBAC, sessions, MFA
│   ├── src/
│   │   ├── AuthModule.ts
│   │   ├── auth.service.ts
│   │   ├── controllers/
│   │   │   └── auth.controller.ts  # login, logout, refresh, register
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── jwt-refresh.strategy.ts
│   │   │   ├── local.strategy.ts
│   │   │   └── refresh.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── roles.guard.ts
│   │   │   └── tenant.guard.ts
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts
│   │   │   ├── permissions.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   ├── current-user.decorator.ts
│   │   │   └── current-hospital.decorator.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── token.service.ts
│   │   │   └── mfa.service.ts
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   ├── register.dto.ts
│   │   │   ├── refresh-token.dto.ts
│   │   │   ├── change-password.dto.ts
│   │   │   ├── forgot-password.dto.ts
│   │   │   └── reset-password.dto.ts
│   │   └── index.ts
│
├── cache/                        # Redis: caching, pub/sub, rate limiting
│   ├── src/
│   │   ├── CacheModule.ts
│   │   ├── cache.service.ts
│   │   ├── services/
│   │   │   └── redis-cache.service.ts
│   │   └── index.ts
│
├── encryption/                   # AES-256-GCM field-level encryption for PHI
│   ├── src/
│   │   ├── EncryptionModule.ts
│   │   ├── encryption.service.ts
│   │   └── index.ts
│
├── audit/                        # Audit trail — who did what, when
│   ├── src/
│   │   ├── AuditModule.ts
│   │   ├── audit-logger.service.ts
│   │   ├── services/
│   │   │   └── audit.service.ts
│   │   ├── decorators/
│   │   │   └── audit-logger.decorator.ts   # @Audit() on controller methods
│   │   ├── interceptors/
│   │   │   └── audit.interceptor.ts
│   │   └── index.ts
│
├── notification/                 # SMS/Email/WhatsApp gateway abstraction
│   ├── src/
│   │   ├── NotificationModule.ts
│   │   ├── notification.service.ts
│   │   ├── providers/
│   │   │   ├── sms.provider.ts
│   │   │   ├── email.provider.ts
│   │   │   └── whatsapp.provider.ts
│   │   └── index.ts
│
├── storage/                      # MinIO / S3 file upload + download
│   ├── src/
│   │   ├── StorageModule.ts
│   │   ├── storage.service.ts
│   │   └── index.ts
│
├── queue/                        # BullMQ queue definitions
│   ├── src/
│   │   ├── QueueModule.ts
│   │   ├── queues/
│   │   │   ├── email.queue.ts
│   │   │   ├── notification.queue.ts
│   │   │   ├── report.queue.ts
│   │   │   └── backup.queue.ts
│   │   └── index.ts
│
├── websocket/                    # Real-time: live notifications, bed status
│   ├── src/
│   │   ├── WebSocketModule.ts
│   │   ├── websocket.gateway.ts
│   │   └── index.ts
│
├── logging/                      # Structured logging (Pino/Winston)
│   ├── src/
│   │   ├── LoggingModule.ts
│   │   ├── logging.service.ts
│   │   └── index.ts
│
└── cdn/                          # CloudFront / Cloudflare CDN integration
    ├── src/
    │   ├── CdnModule.ts
    │   ├── cdn.service.ts
    │   └── providers/
    │       ├── cloudfront.provider.ts
    │       └── cloudflare.provider.ts
    └── index.ts
```

---

## 7. libs/shared/ — Shared Utilities

> Zero business logic. Pure utilities used everywhere.

```
libs/shared/
├── config/                       # Env schema validation (Zod), config service
│   ├── src/
│   │   ├── ConfigModule.ts
│   │   ├── config.service.ts
│   │   ├── config.ts             # Zod schemas for all env vars
│   │   └── index.ts
│
├── constants/                    # Enums, config keys, error codes
│   ├── src/
│   │   ├── ConstantsModule.ts
│   │   ├── app.constants.ts
│   │   ├── defaults.ts
│   │   └── index.ts
│
├── types/                        # Shared TypeScript interfaces & enums
│   ├── src/
│   │   ├── TypesModule.ts
│   │   ├── enums.ts              # Gender, BloodGroup, AppointmentStatus, etc.
│   │   ├── types.ts
│   │   ├── entity.types.ts       # Base entity interfaces
│   │   ├── tenant.entity.ts      # Tenant/hospital base type
│   │   └── index.ts
│
├── utils/                        # Pure utility functions (no side effects)
│   ├── src/
│   │   ├── UtilsModule.ts
│   │   ├── date.utils.ts
│   │   ├── string.utils.ts
│   │   ├── number.utils.ts
│   │   ├── validation.utils.ts
│   │   ├── pagination.utils.ts
│   │   ├── formatters.ts         # Currency, date, phone formatting
│   │   ├── generics.ts
│   │   ├── error.utils.ts
│   │   ├── file.utils.ts
│   │   └── index.ts
│
├── validation/                   # Shared Zod / class-validator helpers
│   ├── src/
│   │   ├── ValidationModule.ts
│   │   ├── zod-validation.pipe.ts
│   │   └── index.ts
│
├── decorators/                   # Shared NestJS decorators
│   ├── src/
│   │   ├── DecoratorsModule.ts
│   │   ├── entity.decorator.ts
│   │   ├── public.decorator.ts
│   │   ├── permissions.decorator.ts
│   │   ├── validate.decorator.ts
│   │   └── index.ts
│
├── guards/                       # Shared NestJS guards
│   ├── src/
│   │   ├── GuardsModule.ts
│   │   ├── permissions.guard.ts
│   │   ├── roles.guard.ts
│   │   ├── entity-access.guard.ts
│   │   ├── tenant.guard.ts
│   │   └── index.ts
│
├── pipes/                        # Shared NestJS pipes
│   ├── src/
│   │   ├── PipesModule.ts
│   │   ├── trim.pipe.ts
│   │   ├── transform.pipe.ts
│   │   ├── exclude.pipe.ts
│   │   ├── validation.pipe.ts
│   │   └── index.ts
│
└── ui/                           # Shared design tokens, CSS vars, component lib
    ├── src/
    │   ├── UiModule.ts
    │   ├── tokens.css            # CSS custom properties (colors, spacing)
    │   ├── index.ts
    │   └── README.md
    └── package.json
```

---

## 8. deploy/ — Infrastructure as Code

```
deploy/
├── docker/
│   ├── Dockerfile                 # Multi-stage: deps → build → production
│   ├── Dockerfile.worker          # Worker-only image
│   ├── Dockerfile.dev             # Dev with hot-reload
│   ├── docker-compose.yml         # Full stack (single-server production)
│   ├── docker-compose.override.yml # Dev overrides (pgadmin, etc.)
│   ├── docker-compose.monitoring.yml # + Prometheus + Grafana
│   └── .env.example               # All env vars documented
│
├── nginx/
│   ├── nginx.conf
│   └── conf.d/
│       └── default.conf           # Reverse proxy: /api → api:3000, / → web:3001
│
├── helm/                          # Kubernetes Helm chart (hms-platform/)
│   ├── Chart.yaml
│   ├── values.yaml                # Default values
│   ├── values-dev.yaml
│   ├── values-staging.yaml
│   ├── values-prod.yaml
│   ├── templates/
│   │   ├── namespace.yaml
│   │   ├── configmap.yaml         # Env config
│   │   ├── secrets.yaml           # Secret references
│   │   ├── serviceaccount.yaml
│   │   ├── deployment-api.yaml    # API deployment + HPA
│   │   ├── deployment-worker.yaml # Worker deployment
│   │   ├── deployment-nginx.yaml
│   │   ├── service.yaml           # ClusterIP services
│   │   ├── ingress.yaml           # TLS termination, subdomain routing
│   │   ├── hpa.yaml               # Horizontal Pod Autoscaler
│   │   ├── pdb.yaml               # Pod Disruption Budget
│   │   ├── networkpolicy.yaml     # Zero-trust network policies
│   │   └── _helpers.tpl
│   └── tests/                     # helm lint / helm test
│
├── terraform/                     # Cloud provisioning (AWS-first, GCP/Azure-ready)
│   ├── main.tf                    # Root module
│   ├── variables.tf
│   ├── outputs.tf
│   ├── terraform.tfvars.example
│   ├── .gitignore                 # Ignore *.tfvars
│   ├── modules/
│   │   ├── vpc/                   # VPC, public/private subnets, NAT, IGW
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── eks/                   # EKS cluster, node groups, OIDC
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── rds/                   # RDS PostgreSQL (Aurora for enterprise)
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   ├── outputs.tf
│   │   │   └── security-group.tf
│   │   ├── elasticache/           # Redis cluster (cluster mode for prod)
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── s3/                    # S3 buckets (uploads, backups, logs)
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   └── iam/                   # IAM roles, policies
│   │       ├── main.tf
│   │       └── variables.tf
│   └── environments/
│       ├── dev.tfvars
│       ├── staging.tfvars
│       └── prod.tfvars
│
└── ssl/                           # TLS certificates (Let's Encrypt / custom)
    └── README.md
```

---

## 9. scripts/ — Operational Scripts

```
scripts/
├── setup.sh                # Fresh dev env: clone → install → migrate → seed → start
├── migrate.sh              # Run TypeORM migrations (up/down/show)
├── migrate-revert.sh       # Revert last N migrations
├── seed.sh                 # Seed master data + demo hospital
├── seed-demo.sh            # Seed only demo/clinical data
├── backup.sh               # PostgreSQL pg_dump + S3 upload
├── restore.sh              # Restore from backup
├── db-diff.sh              # Generate migration from entity diff
├── deploy.sh               # Trigger CI/CD deploy (for on-prem air-gapped)
├── healthcheck.sh          # Verify all services healthy
├── generate-types.sh       # Generate TypeScript types from OpenAPI
├── lint.sh                 # ESLint across all libs
├── test.sh                 # Unit + integration test runner
└── e2e.sh                  # Playwright E2E runner
```

### Makefile (developer shortcuts)

```makefile
.PHONY: install dev build test lint migrate seed clean

install:
	pnpm install

dev:
	docker compose -f deploy/docker/docker-compose.yml -f deploy/docker/docker-compose.override.yml up

migrate:
	./scripts/migrate.sh up

seed:
	./scripts/seed.sh

test:
	pnpm nx run-many --target=test --all

lint:
	pnpm nx run-many --target=lint --all

build:
	pnpm nx run-many --target=build --all

clean:
	rm -rf dist node_modules .nx
```

---

## 10. tests/ — Test Strategy

```
tests/
├── e2e/                              # Playwright — full browser, real data
│   ├── auth/
│   │   ├── login.spec.ts
│   │   ├── register.spec.ts
│   │   └── forgot-password.spec.ts
│   ├── patient/
│   │   ├── register-patient.spec.ts
│   │   ├── search-patients.spec.ts
│   │   └── update-patient.spec.ts
│   ├── appointments/
│   │   ├── book-appointment.spec.ts
│   │   └── appointment-flow.spec.ts
│   ├── billing/
│   │   ├── create-invoice.spec.ts
│   │   └── process-payment.spec.ts
│   ├── laboratory/
│   │   └── lab-order-flow.spec.ts
│   ├── pharmacy/
│   │   └── prescription-flow.spec.ts
│   └── global-setup.ts
│
├── integration/                      # Module-level — real DB, no browser
│   ├── patient-management/
│   │   ├── patient.service.spec.ts
│   │   └── patient.repository.spec.ts
│   ├── appointment-scheduling/
│   ├── billing/
│   ├── laboratory/
│   ├── pharmacy/
│   ├── inventory/
│   ├── emr/
│   └── ...
│
└── fixtures/                         # Test data builders
    ├── patient.fixture.ts
    ├── appointment.fixture.ts
    ├── invoice.fixture.ts
    ├── lab-order.fixture.ts
    └── hospital.fixture.ts
```

### Test Pyramid

```
        ┌─────────┐
        │   E2E   │  ← Playwright (critical user flows)
        ├─────────┤
        │   INT   │  ← Module-level with real DB
        ├─────────┤
        │   UNIT  │  ← Pure functions, validators, mappers
        └─────────┘
```

---

## 11. docs/ — Documentation

```
docs/
├── architecture/
│   ├── overview.md                   # C4 model: system context, containers, components
│   ├── domain-model.md               # ERD diagrams (PlantUML / Mermaid)
│   ├── sequence-diagrams/            # Key flows
│   │   ├── patient-registration.md
│   │   ├── appointment-booking.md
│   │   ├── opd-flow.md
│   │   ├── ipd-flow.md
│   │   ├── billing-flow.md
│   │   └── lab-workflow.md
│   └── api-design.md                 # REST conventions, versioning, error format
│
├── api/
│   ├── openapi.yaml                  # Auto-generated from NestJS
│   └── changelog.md                  # API version changelog
│
├── database/
│   ├── schema-overview.md
│   ├── migration-guide.md
│   └── seed-guide.md
│
├── deployment/
│   ├── docker.md                     # Docker Compose guide
│   ├── kubernetes.md                 # Helm install guide
│   ├── terraform.md                  # Cloud provisioning guide
│   ├── ci-cd.md                      # GitHub Actions pipeline
│   └── troubleshooting.md
│
├── onboarding/
│   ├── for-engineers.md              # Setting up dev environment
│   ├── for-admins.md                 # Hospital admin onboarding
│   └── for-sales.md                  # Demo script, pricing tiers
│
└── user-guides/                      # End-user documentation (Markdown → PDF)
    ├── patient-portal.md
    ├── receptionist.md
    ├── doctor.md
    ├── lab-technician.md
    ├── pharmacist.md
    ├── billing.md
    └── administrator.md
```

---

## 12. Domain Map — What Each Module Owns

| # | Domain Module | Core Entity | Key Tables | Depends On |
|---|---|---|---|---|
| 1 | **patient-management** | Patient | patients | tenant-management |
| 2 | **appointment-scheduling** | Appointment | appointments, time_slots | patient-management, user-management |
| 3 | **user-management** | User, Role, Permission | users, roles, permissions | tenant-management |
| 4 | **department-management** | Department | departments | tenant-management |
| 5 | **emr** | Visit, ClinicalNote | visits, clinical_notes | patient-management, user-management |
| 6 | **orders** | Order, OrderItem | orders, order_items | patient-management, user-management |
| 7 | **laboratory** | LabOrder, LabTest, Report | lab_orders, lab_tests | patient-management, orders |
| 8 | **radiology** | RadiologyExam, Report | radiology_exams | patient-management, orders |
| 9 | **pharmacy** | Prescription, Dispensation | prescriptions, pharmacy_stock | patient-management, orders, inventory |
| 10 | **inventory** | InventoryItem, StockMovement | inventory_items | tenant-management |
| 11 | **billing** | Invoice, Payment, InvoiceItem | invoices, invoice_items, payments | patient-management |
| 12 | **blood-bank** | BloodUnit, BloodRequest | blood_units, blood_requests | inventory, patient-management |
| 13 | **ward-management** | Ward, Bed, Admission | wards, beds, admissions | patient-management |
| 14 | **emergency-room** | ERVisit, Triage | er_visits, triage_records | patient-management, ward-management |
| 15 | **notification** | Notification | notifications | patient-management, user-management |
| 16 | **analytics** | Dashboard, Report | (read-only views) | All domains |
| 17 | **document-management** | Document | documents | patient-management |
| 18 | **settings** | HospitalSetting | hospital_settings | tenant-management |

---

## 13. Data Flow Diagram

```
                    ┌──────────────────────────────────────────┐
                    │           NGINX (reverse proxy)           │
                    │  /api/*  →  api:3000                     │
                    │  /*       →  web:3001                     │
                    └─────────────┬────────────────────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              ▼                   ▼                   ▼
        ┌──────────┐       ┌──────────┐       ┌──────────┐
        │   API    │       │   WEB    │       │  WORKER  │
        │ NestJS   │       │ Next.js  │       │ BullMQ   │
        └────┬─────┘       └──────────┘       └────┬─────┘
             │                                      │
             ▼                                      ▼
     ┌───────────────┐                    ┌─────────────────┐
     │  PostgreSQL   │◄───────────────────│      Redis      │
     │  (primary)    │   caching/sessions  │  (cache + queue)│
     └───────────────┘                    └─────────────────┘
             │
             ▼
     ┌───────────────┐
     │    MinIO      │  ← file uploads (reports, documents, photos)
     │  (S3 compat)  │
     └───────────────┘
```

---

## 14. Environment & Config

### .env.example (top-level)

```env
# ─── Application ───────────────────────────────
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3001,http://localhost:5173

# ─── Database ──────────────────────────────────
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=hms_admin
DATABASE_PASSWORD=hms_password
DATABASE_NAME=hms_platform

# ─── Redis ────────────────────────────────────
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ─── JWT ──────────────────────────────────────
JWT_SECRET=<32+ random chars>
JWT_REFRESH_SECRET=<32+ random chars>
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# ─── Encryption (AES-256-GCM for PHI fields) ──
ENCRYPTION_KEY=<32 chars>

# ─── S3 / MinIO ───────────────────────────────
S3_ENDPOINT=localhost
S3_PORT=9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=hms-uploads
S3_REGION=us-east-1

# ─── Email (AWS SES) ──────────────────────────
EMAIL_PROVIDER=ses
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
EMAIL_FROM=noreply@yourhospital.com

# ─── SMS (MSG91 for India) ────────────────────
SMS_PROVIDER=msg91
MSG91_AUTH_KEY=
MSG91_SENDER_ID=HMSAPP
MSG91_TEMPLATE_ID=

# ─── WhatsApp (Twilio) ────────────────────────
WHATSAPP_PROVIDER=twilio
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_NUMBER=

# ─── MFA ──────────────────────────────────────
MFA_ISSUER=HMS Platform

# ─── ABHA (India) ─────────────────────────────
ABHA_CLIENT_ID=
ABHA_CLIENT_SECRET=
ABHA_BASE_URL=https://abha.abdm.gov.in
```

---

## 15. CI/CD Pipeline

```
.github/workflows/
├── ci.yml                 # On every PR + push to main
│   ├── Lint (all libs)
│   ├── Unit Tests
│   ├── Integration Tests (with Postgres service)
│   ├── Build Docker image
│   └── Security scan (Trivy, npm audit)
│
├── cd-staging.yml         # On push to develop
│   ├── Run migrations
│   ├── Deploy to staging (EKS / Docker)
│   └── Run smoke tests
│
├── cd-prod.yml            # On tag push (v*)
│   ├── Run migrations
│   ├── Build + tag Docker image
│   ├── Push to ECR / Docker Hub
│   ├── Deploy to prod (blue/green)
│   └── Notify (Slack, email)
│
└── terraform.yml          # On changes to deploy/terraform/*
    ├── Terraform fmt
    ├── Terraform plan
    └── (manual approval) → apply
```

---

## 16. Scalability & Multi-Tenancy

### Tenancy Models (per customer tier)

| Tier | Model | DB Strategy |
|---|---|---|
| **Clinic (Solo)** | Shared DB, shared schema | Row-level `hospital_id` |
| **Small Hospital** | Shared DB, shared schema | Row-level `hospital_id` |
| **Hospital Chain** | Shared DB, shared schema | Row-level `hospital_id` + read replicas |
| **Enterprise** | Dedicated DB per hospital | Separate schema per tenant |
| **On-prem / Gov** | Air-gapped | Full Docker bundle, offline mode |

### Scaling Strategy

| Layer | Scale Mechanism |
|---|---|
| **API** | Horizontal pod autoscaling (HPA) based on CPU + request latency |
| **Worker** | Separate queue per concern, scale independently |
| **Database** | Read replicas for reporting, connection pooling (PgBouncer) |
| **Cache** | Redis Cluster for high-traffic hospitals |
| **Files** | S3 with CloudFront CDN |
| **Static** | Vercel / CloudFront for web + admin frontends |

---

## 17. What Already Exists vs What Needs Building

### Already Built (from repo inspection)

| Component | Status |
|---|---|
| Nx monorepo scaffold | Done |
| apps/api (NestJS) with main.ts, guards, filters, interceptors | Done |
| apps/admin (Vite + React) | Scaffolded |
| apps/worker (BullMQ) | Scaffolded |
| apps/web (Next.js) | Scaffolded |
| libs/domains/patient-management (scaffolded) | Partial — needs real service, repo, mapper |
| libs/infrastructure/auth (JWT, guards, decorators) | Done |
| libs/infrastructure/database (TypeORM entities for all 18 tables) | Done |
| libs/infrastructure/audit | Done |
| libs/infrastructure/queue | Done |
| libs/shared/* (utils, types, decorators, guards, pipes) | Done |
| deploy/docker (Compose, multi-stage Dockerfile) | Done |
| deploy/helm | Done |
| deploy/terraform | Done |
| scripts/* (migrate, seed, backup) | Done |
| Seed SQL (master data + 18 tables) | Done |

### Needs Implementation (end-to-end)

| # | What | Details |
|---|---|---|
| 1 | **Patient Management — full pipeline** | Service → real repository (TypeORM) → mapper → DTO → controller → test |
| 2 | **TypeORM migration** | Run against actual DB, verify schema matches entities |
| 3 | **Tenant middleware** | Resolve `hospital_id` from subdomain + JWT claims |
| 4 | **Auth module wiring** | Wire `AuthModule` into `AppModule`, test login flow |
| 5 | **Database config service** | Connect env vars → TypeORM `DataSource` |
| 6 | **Patient search/filter** | Full-text search, pagination, sort |
| 7 | **Admin dashboard — Patient Registration page** | Form with validation, API integration |
| 8 | **Admin dashboard — Patient List page** | Table with search, filter, pagination |
| 9 | **Swagger / OpenAPI** | Verify all endpoints documented |
| 10 | **E2E test — register patient flow** | Playwright test covering the full flow |

---

## Next Step: Build Patient Management End-to-End

The plan:

1. Wire up `PatientManagementService` with real TypeORM repository (replace placeholder)
2. Add mapper: `PatientEntity` → `PatientResponseDto`
3. Add MRN auto-generation service
4. Write the TypeORM migration for the `patients` table
5. Add seed data for demo patients
6. Wire `PatientManagementModule` into `AppModule`
7. Write unit tests for service
8. Add `PatientRegistrationForm` in `apps/admin`
9. Run the full stack and verify with Postman / Swagger
