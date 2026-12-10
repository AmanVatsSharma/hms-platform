# ADR-002: Domain Module Structure

## Status: Accepted

## Context

The HMS must cover 8+ clinical domains. We need to avoid tight coupling while keeping development velocity high.

## Decision

Each domain is an Nx library with:
- `src/entities/` — TypeORM entities
- `src/dto/` — Zod validation DTOs
- `src/services/` — Business logic
- `src/controllers/` — NestJS controllers
- `src/index.ts` — Barrel export

Domains communicate via events (EventEmitter2) and shared types.

## Consequences

- Domains can be independently tested
- Easy to extract a domain into its own microservice later
- Shared infrastructure is injected, not imported
