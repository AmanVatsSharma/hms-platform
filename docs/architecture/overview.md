# HMS Platform — Architecture Overview

## Vision

A modular, multi-tenant hospital management platform built for India. Sellable to single clinics (1-5 doctors), mid-size hospitals (50-200 beds), and multi-hospital chains (Apollo/CareMax style).

## Architecture Style

**Modular Monolith** (current) → **Microservices-ready** (future)

The platform uses an Nx monorepo with NestJS. Each domain is an independent library that can be extracted into a microservice when needed.

## Layers

| Layer | Technology | Purpose |
|---|---|---|
| API Gateway | NestJS | REST/GraphQL entry point |
| Domains | NestJS Modules | Business logic per domain |
| Infrastructure | NestJS Providers | Cross-cutting concerns |
| Shared | TypeScript Libs | Types, utils, constants |
| Database | PostgreSQL 16 + TypeORM | Primary data store |
| Cache | Redis 7 | Sessions, rate limiting, pub/sub |
| Queue | BullMQ | Background jobs |
| WebSocket | NestJS Gateway | Real-time updates |

## Domain Modules

| Domain | Responsibility |
|---|---|
| user-management | Users, roles, permissions, authentication |
| patient-management | Patient registration, demographics, search |
| appointment-scheduling | Calendar, appointments, queue management |
| emr | Electronic medical records, prescriptions, consultations |
| laboratory | Lab tests, sample collection, results |
| radiology | Imaging orders, PACS integration, reports |
| pharmacy | Inventory, dispensing, prescriptions |
| inventory | Stock management, procurement, vendors |
| billing | Invoices, payments, insurance, claims |
| analytics | Dashboards, KPIs, business intelligence |
| reporting | Scheduled reports, exports |
| notification | In-app, SMS, email, WhatsApp |
| document-management | Patient documents, consent forms |
| settings | Hospital configuration, branding |

## Multi-Tenancy

- **Schema-per-tenant**: Each hospital gets its own PostgreSQL schema
- **Row-level security**: Additional guard for shared-table scenarios
- **Tenant isolation middleware**: Automatically sets search_path per request

## Security

- JWT access tokens (15 min) + refresh tokens (7 days)
- AES-256-GCM encryption for PHI fields
- Audit logging on all data access
- Rate limiting per endpoint
- CORS whitelist per tenant
- HIPAA-ready design patterns

## Scaling Strategy

| Tier | Deployment | Sizing |
|---|---|---|
| Clinic (1-5 docs) | Docker Compose, single server | 2 vCPU, 4GB |
| Hospital (50-200 beds) | Kubernetes (EKS/GKE) | 8 vCPU, 32GB, RDS |
| Chain (multi-hospital) | K8s + Terraform | Auto-scaling, multi-AZ |
