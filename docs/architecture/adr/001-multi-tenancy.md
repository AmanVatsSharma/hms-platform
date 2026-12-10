# ADR-001: Multi-Tenancy Strategy

## Status: Accepted

## Context

We need to support multiple hospitals (tenants) on a single platform deployment, with strict data isolation between tenants.

## Decision

Use **schema-per-tenant** isolation with PostgreSQL schemas.

Each tenant (hospital) gets:
- A dedicated schema named `tenant_{hospital_code}`
- Shared tables in `public` schema (hospitals, users, roles)
- TenantInterceptor sets `search_path` on every request
- TenantGuard validates hospital membership

## Consequences

- Strong data isolation at the database level
- Easy to backup/restore per tenant
- Schema migrations run per tenant
- Shared lookup tables (countries, ICD codes) stay in public
