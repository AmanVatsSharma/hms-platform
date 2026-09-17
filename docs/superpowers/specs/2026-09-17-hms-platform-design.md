# HMS Platform — Architecture Design Spec

**Date:** 2026-09-17
**Status:** Approved — ready for implementation

---

## 1. Overview

Build a multi-tenant Hospital Management System (HMS) platform that scales from single clinics to multi-hospital enterprises. The platform includes:

- **Web app** (Next.js) — patient & doctor facing
- **Admin dashboard** (Next.js) — hospital staff & management
- **Platform dashboard** (Next.js) — platform owner (you) manages hospitals, subscriptions, domains
- **Mobile app** (React Native / Expo) — patients and doctors on iOS/Android
- **Backend API** (NestJS) — all business logic, auth, data access
- **Monorepo** (Nx) — single repo, shared code, affected-based builds

---

## 2. Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Monorepo** | Nx 21+ | Affected builds, shared libs, generators |
| **Backend** | NestJS 11+ | Modular architecture, DI, enterprise-grade |
| **Frontend (web)** | Next.js 15+ (App Router) | Server Components, SEO, edge runtime |
| **Mobile** | React Native (Expo SDK 52+) | Single codebase iOS + Android, OTA updates |
| **Database** | PostgreSQL 16+ | ACID, multi-tenant via tenant_id, mature ecosystem |
| **Cache/Session** | Redis 7+ | Sessions, rate limiting, job queues |
| **ORM** | Prisma 6+ | Type-safe queries, migrations, great DX |
| **Validation** | Zod | Runtime validation, shared between frontend and backend |
| **Auth** | NestJS Passport + JWT + Refresh Tokens | Stateless, scalable, mobile-friendly |
| **API Docs** | Swagger/OpenAPI ( NestJS @nestjs/swagger ) | Auto-generated, interactive |
| **Testing** | Jest (unit/integration), Cypress (e2e) | Fast feedback, CI-ready |
| **Lint/Format** | ESLint + Prettier | Consistent code style |
| **CI/CD** | GitHub Actions | Per-app build/test/deploy pipelines |
| **Container** | Docker + Docker Compose | Local dev and production images |
| **Error Tracking** | Sentry | Production error monitoring |
| **Package Manager** | pnpm | Fast, disk-efficient, workspaces |

---

## 3. Monorepo Structure

```
hms-platform/
├── apps/
│   ├── web/                          # Next.js — patient & doctor facing
│   │   └── src/
│   │       ├── app/                  # App Router pages & layouts
│   │       ├── features/             # Feature modules
│   │       └── lib/                  # Client-side utilities
│   │
│   ├── admin/                        # Next.js — hospital admin dashboard
│   │   └── src/
│   │       ├── app/
│   │       ├── features/
│   │       └── lib/
│   │
│   ├── platform/                     # Next.js — platform owner dashboard
│   │   └── src/
│   │       ├── app/
│   │       ├── features/
│   │       └── lib/
│   │
│   ├── mobile/                       # React Native (Expo)
│   │   └── src/
│   │       ├── screens/
│   │       ├── navigation/
│   │       └── features/
│   │
│   └── api/                          # NestJS backend
│       └── src/
│           ├── common/               # Decorators, guards, pipes, filters
│           ├── config/               # Env config, validation
│           ├── database/             # Prisma setup, migrations
│           ├── auth/                 # Authentication
│           ├── platform/             # Platform owner
│           ├── hospitals/            # Hospital management
│           ├── patients/             # Patient records
│           ├── appointments/         # Scheduling
│           ├── ehr/                  # Electronic Health Records
│           ├── billing/              # Invoicing & payments
│           ├── pharmacy/             # Inventory & dispensing
│           ├── lab/                  # Lab tests & results
│           ├── radiology/            # Imaging & reports
│           ├── notifications/        # SMS, email, push
│           ├── analytics/            # Dashboards & reports
│           ├── integrations/         # Third-party APIs
│           └── main.ts               # Entry point
│
├── libs/
│   ├── shared/
│   │   ├── types/                    # TypeScript types & interfaces
│   │   ├── constants/                # Enums, config constants
│   │   ├── utils/                    # Pure utility functions
│   │   └── validation/               # Zod schemas (shared)
│   │
│   ├── ui/                           # Shared component library
│   │   ├── components/               # Buttons, inputs, tables, modals
│   │   ├── hooks/                    # Shared React hooks
│   │   └── styles/                   # Theme tokens, global styles
│   │
│   ├── database/                     # Shared DB layer
│   │   ├── schema/                   # Prisma schema (single source of truth)
│   │   ├── migrations/               # Migration files
│   │   ├── seeders/                  # Seed scripts
│   │   └── client/                   # Prisma client (generated)
│   │
│   ├── auth/                         # Shared auth (guards, strategies)
│   │   ├── guards/
│   │   ├── strategies/
│   │   └── decorators/
│   │
│   └── nest/                         # Shared NestJS utilities
│       ├── decorators/
│       ├── filters/
│       ├── interceptors/
│       └── pipes/
│
├── tools/
│   ├── migrations/                   # DB migration scripts
│   ├── scripts/                      # Setup, seed, backup
│   └── docker/                       # Docker Compose for dev
│
├── nx.json
├── package.json
├── tsconfig.base.json
├── .env.example
├── docker-compose.yml
├── .eslintrc.js
├── .prettierrc
└── README.md
```

---

## 4. Multi-Tenancy Architecture

**Strategy:** Shared database, shared schema, `tenant_id` on every table. Row-level security enforced at the NestJS guard level.

```
┌───────────────────────────────────────────────────────────┐
│                    Platform Owner                           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Platform Dashboard (apps/platform)                 │  │
│  │  - Onboard hospitals                                │  │
│  │  - Configure domains (cityclinic.hmsplatform.com)   │  │
│  │  - Subscription & billing                           │  │
│  │  - Global analytics                                 │  │
│  └─────────────────────────────────────────────────────┘  │
│                          │                                 │
│      ┌───────────────────┼───────────────────┐            │
│      ▼                   ▼                   ▼            │
│  ┌──────────┐      ┌──────────────┐   ┌────────────┐      │
│  │ Hospital │      │   Hospital   │   │  Hospital  │      │
│  │    A     │      │      B       │   │     C      │      │
│  │(tenant 1)│      │  (tenant 2)  │   │ (tenant 3) │      │
│  └──────────┘      └──────────────┘   └────────────┘      │
│                                                           │
│  Each tenant gets:                                         │
│  - Fully isolated data (via tenant_id + RLS)               │
│  - Custom subdomain / domain mapping                       │
│  - Independent users, settings, branding                   │
│  - White-label mobile app config (optional)                │
└───────────────────────────────────────────────────────────┘
```

**Why this approach:**
- Cost-efficient: one PostgreSQL cluster handles 1,000+ hospitals
- Battle-tested: used by Salesforce, Shopify, and enterprise SaaS platforms
- Easy to migrate to schema-per-tenant later if a customer demands it

---

## 5. Database Schema — Core Entities

Every table carries a `tenant_id` foreign key. Key entities:

| Entity | Purpose | Key Fields |
|--------|---------|------------|
| **tenants** | Hospital/clinic accounts | id, name, slug, domain, status, subscription_tier |
| **users** | All platform users | id, tenant_id, email, password_hash, role, status |
| **patients** | Patient records | id, tenant_id, user_id, dob, gender, blood_group, allergies |
| **doctors** | Doctor profiles | id, tenant_id, user_id, specialization, license, consultation_fee |
| **appointments** | Scheduling | id, tenant_id, patient_id, doctor_id, datetime, status, type |
| **ehr_records** | Health records | id, tenant_id, patient_id, doctor_id, diagnosis, prescription, notes |
| **lab_tests** | Lab orders | id, tenant_id, appointment_id, test_type, results, status |
| **radiology** | Imaging | id, tenant_id, appointment_id, modality, report, images |
| **pharmacy** | Inventory & dispensing | id, tenant_id, medicine_name, stock, price, expiry |
| **billing** | Invoices & payments | id, tenant_id, patient_id, amount, status, payment_method |
| **notifications** | Notification log | id, tenant_id, user_id, type, channel, status, sent_at |

**Extensible:** Each table includes standard audit fields (`created_at`, `updated_at`, `created_by`, `updated_by`).

---

## 6. Module Boundaries

Each NestJS module is self-contained:
- Own controller, service, DTOs, entity (Prisma), and module definition
- Communicates with other modules only through well-defined service interfaces
- Can be deployed/updated independently
- Has its own test suite

This keeps the codebase navigable even with 15+ modules.

---

## 7. Mobile App Architecture

**React Native (Expo)** shares:
- API client (`libs/shared/types` for TypeScript interfaces)
- Validation schemas (Zod)
- Business logic where possible

Mobile-specific:
- Offline-first caching (patient data, appointments)
- Push notifications (Firebase Cloud Messaging)
- Deep linking (appointment reminders → open specific screen)
- Biometric auth (fingerprint/Face ID)
- White-label: per-tenant branding, colors, logos

---

## 8. DevOps & CI/CD

| Stage | Pipeline |
|-------|----------|
| **PR** | Lint → Type check → Affected tests → Build affected apps |
| **Merge to main** | Full test suite → Build Docker images → Push to registry |
| **Deploy preview** | Auto-deploy per PR (Vercel for web, EAS for mobile) |
| **Deploy production** | Tagged release → Deploy all apps → Run migrations → Health check |

**Local development:**
- `docker-compose up` — PostgreSQL + Redis
- `pnpm dev` — Nx runs all apps in parallel with hot reload
- `pnpm nx affected:test` — only tests changed apps

---

## 9. Security & Compliance

- JWT access tokens (15 min) + refresh tokens (7 days, HTTP-only cookies)
- Role-based access control (RBAC) per tenant
- All API routes validate `tenant_id` from JWT, never from client input
- Passwords hashed with bcrypt
- Sensitive operations logged (audit trail)
- GDPR-ready: patient data export & deletion endpoints
- HIPAA-aware: encryption at rest, access logging, BAA-ready architecture

---

## 10. Feature Phases

**Phase 1 — Core (MVP):**
- Authentication & multi-tenancy
- Patient management
- Doctor management
- Appointment scheduling
- Basic EHR (medical records)

**Phase 2 — Clinical Operations:**
- Lab tests & results
- Radiology & imaging reports
- Pharmacy & inventory

**Phase 3 — Financial:**
- Billing & invoicing
- Payment gateway integration
- Insurance claims

**Phase 4 — Advanced:**
- Analytics & reporting dashboards
- Notifications (SMS, email, push)
- Third-party integrations (HIS, LIMS, PACS)
- Telemedicine

**Phase 5 — Platform:**
- Subscription management
- White-label customization
- Advanced analytics per hospital
- Marketplace for plugins/extensions

---

## 11. Scalability Path

| Scale | Architecture |
|-------|-------------|
| **1-10 hospitals** | Single NestJS instance, single PostgreSQL, single Redis |
| **10-100 hospitals** | NestJS behind load balancer, PostgreSQL with read replicas, Redis cluster |
| **100+ hospitals** | Microservices split (auth service, clinical service, billing service), separate DBs per domain, Kafka for async |

The Nx + NestJS modular structure makes this migration painless — each module becomes a microservice when needed.

---

**Design complete. Ready for implementation planning.**
