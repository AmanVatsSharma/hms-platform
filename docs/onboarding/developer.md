# Developer Onboarding

## Prerequisites

- Node.js 22+
- pnpm 9+
- Docker + Docker Compose
- PostgreSQL 16 (or use Docker)
- Redis 7 (or use Docker)

## Setup

```bash
git clone https://github.com/your-org/hms-platform.git
cd hms-platform
./scripts/setup.sh
```

## Project Structure

```
libs/
  domains/          # Business domain modules
  infrastructure/   # Cross-cutting concerns
  shared/           # Shared utilities
apps/
  api/              # NestJS API server
```

## Development Commands

| Command | Description |
|---|---|
| pnpm start:dev | Start API in watch mode |
| pnpm test | Run all tests |
| pnpm lint | Run linter |
| pnpm build | Build all libs and apps |
| pnpm db:migrate | Run DB migrations |
| pnpm db:seed | Seed database |

## Adding a New Domain

```bash
pnpm nx g @nx/js:library libs/domains/new-domain --directory=libs/domains/new-domain
```

## Code Style

- TypeScript strict mode
- NestJS patterns (modules, controllers, services)
- TypeORM entities in `entities/`
- Zod DTOs in `dto/`
- Unit tests alongside source files (`.spec.ts`)
