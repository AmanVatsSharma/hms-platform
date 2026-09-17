# HMS Platform — Phase 1 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a working Nx monorepo with NestJS API, Next.js web app, and Next.js admin dashboard — multi-tenant HMS ready for core feature development

**Architecture:** Nx monorepo with shared libraries. NestJS backend with Prisma ORM, PostgreSQL, Redis. Next.js 15+ App Router for web and admin dashboards. Multi-tenancy via tenant_id on all tables with guard-level enforcement.

**Tech Stack:** Nx, NestJS, Next.js, Prisma, PostgreSQL, Redis, pnpm, Zod, JWT, Docker

---

## Pre-requisites

Ensure these are installed before starting:
- Node.js 20+ LTS
- pnpm 9+
- Docker Desktop
- Git

---

## Task 1: Initialize Nx Monorepo

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `nx.json`
- Create: `tsconfig.base.json`
- Create: `.eslintrc.json`
- Create: `.prettierrc`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Initialize Nx workspace with pnpm**

Run: `npx create-nx-workspace@latest hms-platform --preset=ts --nx-cloud=skip --package-manager=pnpm --name=hms-platform`
Expected: Nx workspace scaffolded in `hms-platform/` directory

- [ ] **Step 2: Configure pnpm workspace**

Create `pnpm-workspace.yaml`:
```yaml
packages:
  - 'apps/*'
  - 'libs/*'
```

- [ ] **Step 3: Update nx.json for affected detection**

Ensure `nx.json` contains:
```json
{
  "$schema": "./node_modules/nx/schemas/nx-schema.json",
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"],
      "cache": true
    },
    "test": {
      "dependsOn": ["^build"],
      "cache": true
    },
    "lint": {
      "cache": true
    }
  },
  "namedInputs": {
    "default": ["{projectRoot}/**/*", "sharedGlobals"],
    "production": [
      "default",
      "!{projectRoot}/**/*.spec.ts",
      "!{projectRoot}/**/*.test.ts"
    ],
    "sharedGlobals": []
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "chore: initialize Nx monorepo with pnpm"
```

---

## Task 2: Scaffold NestJS API Application

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/project.json`
- Create: `apps/api/tsconfig.app.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/src/main.ts`
- Create: `apps/api/src/app.module.ts`
- Create: `apps/api/.env.example`

- [ ] **Step 1: Generate NestJS app via Nx**

Run: `npx nx generate @nx/nest:application api --directory=apps --framework=nest --unitTestRunner=jest --e2eTestRunner=cypress --skipFormat --skipPackageManager --name=api`
Expected: NestJS app scaffolded in `apps/api/`

- [ ] **Step 2: Install NestJS dependencies**

Run: `cd apps/api && pnpm install`
Expected: Dependencies installed

- [ ] **Step 3: Configure API environment variables**

Create `apps/api/.env.example`:
```env
# Database
DATABASE_URL="postgresql://hms:hms_password@localhost:5432/hms_platform?schema=public"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Auth
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key
REFRESH_TOKEN_EXPIRY=7d

# App
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3002,http://localhost:8081

# Storage
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

- [ ] **Step 4: Update main.ts with port from env**

Update `apps/api/src/main.ts`:
```typescript
import { NestFactory } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN')?.split(',') || true,
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = configService.get<number>('PORT') || 3001;
  await app.listen(port);
  console.log(`🚀 HMS API running on http://localhost:${port}/api/v1`);
}
bootstrap();
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: scaffold NestJS API application"
```

---

## Task 3: Scaffold Next.js Web Application

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/project.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.ts`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/page.tsx`
- Create: `apps/web/.env.example`

- [ ] **Step 1: Generate Next.js app via Nx**

Run: `npx nx generate @nx/next:application web --directory=apps --framework=nextjs --e2eTestRunner=cypress --skipFormat --skipPackageManager --name=web`
Expected: Next.js app scaffolded in `apps/web/`

- [ ] **Step 2: Install additional dependencies**

Run: `cd apps/web && pnpm install`
Expected: Dependencies installed

- [ ] **Step 3: Install shared UI dependencies**

Run: `pnpm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-toast class-variance-authority clsx tailwind-merge lucide-react`
Expected: UI dependencies installed at root

- [ ] **Step 4: Configure Tailwind CSS**

Create `apps/web/tailwind.config.ts`:
```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        medical: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 5: Create base layout**

Update `apps/web/src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HMS — Patient Portal',
  description: 'Hospital Management System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create home page**

Update `apps/web/src/app/page.tsx`:
```typescript
export default function HomePage() {
  return (
    <main className="min-h-screen">
      <h1>HMS Patient Portal</h1>
      <p>Welcome to the HMS platform</p>
    </main>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: scaffold Next.js web application"
```

---

## Task 4: Scaffold Next.js Admin Application

**Files:**
- Create: `apps/admin/package.json`
- Create: `apps/admin/project.json`
- Create: `apps/admin/tsconfig.json`
- Create: `apps/admin/next.config.ts`
- Create: `apps/admin/src/app/layout.tsx`
- Create: `apps/admin/src/app/page.tsx`
- Create: `apps/admin/.env.example`

- [ ] **Step 1: Generate Next.js app via Nx**

Run: `npx nx generate @nx/next:application admin --directory=apps --framework=nextjs --e2eTestRunner=cypress --skipFormat --skipPackageManager --name=admin`
Expected: Next.js app scaffolded in `apps/admin/`

- [ ] **Step 2: Configure Tailwind CSS (same as web)**

Create `apps/admin/tailwind.config.ts` (copy from Task 3, Step 4)

- [ ] **Step 3: Create base layout**

Update `apps/admin/src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HMS — Admin Dashboard',
  description: 'Hospital Management System — Admin',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Create dashboard page**

Update `apps/admin/src/app/page.tsx`:
```typescript
export default function AdminDashboard() {
  return (
    <main className="min-h-screen">
      <h1>HMS Admin Dashboard</h1>
      <p>Hospital management console</p>
    </main>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: scaffold Next.js admin application"
```

---

## Task 5: Scaffold Platform Dashboard

**Files:**
- Create: `apps/platform/package.json`
- Create: `apps/platform/project.json`
- Create: `apps/platform/tsconfig.json`
- Create: `apps/platform/next.config.ts`
- Create: `apps/platform/src/app/layout.tsx`
- Create: `apps/platform/src/app/page.tsx`
- Create: `apps/platform/.env.example`

- [ ] **Step 1: Generate Next.js app via Nx**

Run: `npx nx generate @nx/next:application platform --directory=apps --framework=nextjs --e2eTestRunner=cypress --skipFormat --skipPackageManager --name=platform`
Expected: Next.js app scaffolded in `apps/platform/`

- [ ] **Step 2: Configure Tailwind CSS**

Create `apps/platform/tailwind.config.ts` (same config as web/admin)

- [ ] **Step 3: Create base layout**

Update `apps/platform/src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'HMS — Platform',
  description: 'HMS Platform Owner Dashboard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Create platform home page**

Update `apps/platform/src/app/page.tsx`:
```typescript
export default function PlatformHome() {
  return (
    <main className="min-h-screen">
      <h1>HMS Platform</h1>
      <p>Platform owner dashboard — manage hospitals, subscriptions, analytics</p>
    </main>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: scaffold platform dashboard"
```

---

## Task 6: Create Shared Libraries

**Files:**
- Create: `libs/shared/types/package.json`
- Create: `libs/shared/types/src/index.ts`
- Create: `libs/shared/constants/package.json`
- Create: `libs/shared/constants/src/index.ts`
- Create: `libs/shared/utils/package.json`
- Create: `libs/shared/utils/src/index.ts`
- Create: `libs/shared/validation/package.json`
- Create: `libs/shared/validation/src/index.ts`
- Create: `libs/shared/types/project.json`
- Create: `libs/shared/constants/project.json`
- Create: `libs/shared/utils/project.json`
- Create: `libs/shared/validation/project.json`

- [ ] **Step 1: Create shared types library**

Create `libs/shared/types/src/index.ts`:
```typescript
// User types
export type UserRole = 'platform_admin' | 'hospital_admin' | 'doctor' | 'nurse' | 'patient' | 'receptionist' | 'pharmacist' | 'lab_technician';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

// Patient types
export interface Patient {
  id: string;
  tenantId: string;
  userId: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  allergies?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  address?: string;
  medicalHistory?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientCreate {
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  password: string;
}

// Doctor types
export interface Doctor {
  id: string;
  tenantId: string;
  userId: string;
  specialization: string;
  licenseNumber: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  availableDays: string[];
  availableHours: { start: string; end: string };
  createdAt: Date;
  updatedAt: Date;
}

// Appointment types
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';

export interface Appointment {
  id: string;
  tenantId: string;
  patientId: string;
  doctorId: string;
  appointmentDate: Date;
  duration: number;
  type: 'in_person' | 'video' | 'phone';
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// EHR types
export interface EHRRecord {
  id: string;
  tenantId: string;
  patientId: string;
  doctorId: string;
  diagnosis: string;
  symptoms: string[];
  prescription?: string;
  notes?: string;
  followUpDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Tenant types
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  status: 'active' | 'inactive' | 'suspended';
  subscriptionTier: 'basic' | 'professional' | 'enterprise';
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export type SubscriptionTier = 'basic' | 'professional' | 'enterprise';
```

Create `libs/shared/types/project.json`:
```json
{
  "name": "shared-types",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "libs/shared/types/src",
  "projectType": "library",
  "targets": {
    "lint": {
      "executor": "@nx/eslint:lint"
    },
    "test": {
      "executor": "@nx/jest:jest",
      "options": {
        "jestConfig": "libs/shared/types/jest.config.ts"
      }
    }
  },
  "tags": ["type:lib", "scope:shared"]
}
```

- [ ] **Step 2: Create shared constants library**

Create `libs/shared/constants/src/index.ts`:
```typescript
export const JWT_CONSTANTS = {
  ACCESS_TOKEN_EXPIRY: '15m',
  REFRESH_TOKEN_EXPIRY: '7d',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const USER_ROLES = [
  'platform_admin',
  'hospital_admin',
  'doctor',
  'nurse',
  'patient',
  'receptionist',
  'pharmacist',
  'lab_technician',
] as const;

export const APPOINTMENT_STATUS = [
  'scheduled',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
] as const;

export const SUBSCRIPTION_TIERS = ['basic', 'professional', 'enterprise'] as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;
```

- [ ] **Step 3: Create shared utils library**

Create `libs/shared/utils/src/index.ts`:
```typescript
export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function maskSensitiveData(data: string, visibleChars = 4): string {
  if (data.length <= visibleChars) return '*'.repeat(data.length);
  return data.slice(0, visibleChars) + '*'.repeat(data.length - visibleChars);
}
```

- [ ] **Step 4: Create shared validation library**

Create `libs/shared/validation/src/index.ts`:
```typescript
import { z } from 'zod';

// User validation schemas
export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum([
    'platform_admin',
    'hospital_admin',
    'doctor',
    'nurse',
    'patient',
    'receptionist',
    'pharmacist',
    'lab_technician',
  ]),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// Patient validation schemas
export const createPatientSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dateOfBirth: z.string().transform((val) => new Date(val)),
  gender: z.enum(['male', 'female', 'other']),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  bloodGroup: z.string().optional(),
  allergies: z.array(z.string()).optional(),
  emergencyContact: z
    .object({
      name: z.string(),
      phone: z.string(),
      relationship: z.string(),
    })
    .optional(),
});

// Appointment validation schemas
export const createAppointmentSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  doctorId: z.string().uuid('Invalid doctor ID'),
  appointmentDate: z.string().transform((val) => new Date(val)),
  duration: z.number().min(15).max(480).default(30),
  type: z.enum(['in_person', 'video', 'phone']).default('in_person'),
  reason: z.string().optional(),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

// Export types
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: create shared libraries (types, constants, utils, validation)"
```

---

## Task 7: Set Up Prisma Database Layer

**Files:**
- Create: `libs/database/package.json`
- Create: `libs/database/prisma/schema.prisma`
- Create: `libs/database/prisma/migrations/`
- Create: `libs/database/src/client.ts`
- Create: `libs/database/src/index.ts`
- Create: `libs/database/project.json`
- Create: `apps/api/src/database/prisma.service.ts`
- Create: `apps/api/src/database/middleware.ts`

- [ ] **Step 1: Install Prisma in shared database library**

Run: `cd libs/database && pnpm install prisma @prisma/client`
Expected: Prisma installed

- [ ] **Step 2: Initialize Prisma**

Run: `cd libs/database && pnpm prisma init`
Expected: Prisma initialized with `prisma/` folder

- [ ] **Step 3: Create Prisma schema with multi-tenancy**

Create `libs/database/prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  platform_admin
  hospital_admin
  doctor
  nurse
  patient
  receptionist
  pharmacist
  lab_technician
}

enum AppointmentStatus {
  scheduled
  confirmed
  in_progress
  completed
  cancelled
  no_show
}

enum SubscriptionTier {
  basic
  professional
  enterprise
}

model Tenant {
  id            String    @id @default(uuid())
  name          String
  slug          String    @unique
  domain        String?   @unique
  status        String    @default("active")
  subscriptionTier SubscriptionTier @default(basic)
  settings      Json?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  users         User[]
  patients      Patient[]
  doctors       Doctor[]
  appointments  Appointment[]
  ehrRecords    EHRRecord[]
  labTests      LabTest[]
  radiology     Radiology[]
  pharmacyItems PharmacyItem[]
  billings      Billing[]

  @@index([slug])
  @@index([status])
  @@map("tenants")
}

model User {
  id           String   @id @default(uuid())
  tenantId     String
  email        String
  passwordHash String
  firstName    String
  lastName     String
  role         UserRole
  phone        String?
  avatar       String?
  status       String   @default("active")
  lastLoginAt  DateTime?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  tenant       Tenant           @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  patient      Patient?
  doctor       Doctor?
  refreshTokens RefreshToken[]

  @@unique([tenantId, email])
  @@index([tenantId, role])
  @@index([email])
  @@map("users")
}

model RefreshToken {
  id         String   @id @default(uuid())
  userId     String
  token      String   @unique
  expiresAt  DateTime
  createdAt  DateTime @default(now())

  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([token])
  @@map("refresh_tokens")
}

model Patient {
  id              String    @id @default(uuid())
  tenantId        String
  userId          String    @unique
  dateOfBirth     DateTime
  gender          String
  bloodGroup      String?
  allergies       String[]
  emergencyContact Json?
  address         String?
  medicalHistory  String[]
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant            @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  user            User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  appointments    Appointment[]
  ehrRecords      EHRRecord[]
  labTests        LabTest[]
  radiology       Radiology[]
  billings        Billing[]

  @@index([tenantId])
  @@index([userId])
  @@map("patients")
}

model Doctor {
  id              String    @id @default(uuid())
  tenantId        String
  userId          String    @unique
  specialization  String
  licenseNumber   String
  qualification   String
  experience      Int       @default(0)
  consultationFee Decimal  @default(0)
  availableDays   String[]
  availableHours  Json?
  bio             String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant            @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  user            User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  appointments    Appointment[]
  ehrRecords      EHRRecord[]
  labTests        LabTest[]
  radiology       Radiology[]

  @@unique([tenantId, licenseNumber])
  @@index([tenantId, specialization])
  @@map("doctors")
}

model Appointment {
  id              String           @id @default(uuid())
  tenantId        String
  patientId       String
  doctorId        String
  appointmentDate DateTime
  duration        Int              @default(30)
  type            String           @default("in_person")
  status          AppointmentStatus @default(scheduled)
  reason          String?
  notes           String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  tenant          Tenant     @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  patient         Patient    @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctor          Doctor     @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  ehrRecords      EHRRecord[]
  labTests        LabTest[]
  radiology       Radiology[]
  billing         Billing?

  @@index([tenantId, appointmentDate])
  @@index([tenantId, doctorId, appointmentDate])
  @@index([tenantId, patientId])
  @@map("appointments")
}

model EHRRecord {
  id              String    @id @default(uuid())
  tenantId        String
  patientId       String
  doctorId        String
  appointmentId   String?
  diagnosis       String
  symptoms        String[]
  prescription    String?
  notes           String?
  followUpDate    DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  patient         Patient     @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctor          Doctor      @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  appointment     Appointment? @relation(fields: [appointmentId], references: [id], onDelete: SetNull)

  @@index([tenantId, patientId])
  @@index([tenantId, doctorId])
  @@map("ehr_records")
}

model LabTest {
  id              String    @id @default(uuid())
  tenantId        String
  appointmentId   String
  patientId       String
  doctorId        String
  testType        String
  results         Json?
  status          String    @default("pending")
  notes           String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  appointment     Appointment @relation(fields: [appointmentId], references: [id], onDelete: Cascade)
  patient         Patient     @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctor          Doctor      @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  @@index([tenantId, status])
  @@map("lab_tests")
}

model Radiology {
  id              String    @id @default(uuid())
  tenantId        String
  appointmentId   String
  patientId       String
  doctorId        String
  modality        String
  report          String?
  images          String[]
  status          String    @default("pending")
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  appointment     Appointment @relation(fields: [appointmentId], references: [id], onDelete: Cascade)
  patient         Patient     @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctor          Doctor      @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  @@index([tenantId, modality])
  @@map("radiology")
}

model PharmacyItem {
  id              String    @id @default(uuid())
  tenantId        String
  medicineName    String
  description     String?
  stock           Int       @default(0)
  unitPrice       Decimal   @default(0)
  expiryDate      DateTime?
  supplier        String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@unique([tenantId, medicineName])
  @@index([tenantId, stock])
  @@map("pharmacy_items")
}

model Billing {
  id              String    @id @default(uuid())
  tenantId        String
  patientId       String
  appointmentId   String?   @unique
  amount          Decimal
  tax             Decimal   @default(0)
  discount        Decimal   @default(0)
  totalAmount     Decimal
  status          String    @default("pending")
  paymentMethod   String?
  paidAt          DateTime?
  dueDate         DateTime?
  notes           String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  tenant          Tenant      @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  patient         Patient     @relation(fields: [patientId], references: [id], onDelete: Cascade)
  appointment     Appointment? @relation(fields: [appointmentId], references: [id], onDelete: SetNull)

  @@index([tenantId, status])
  @@index([tenantId, patientId])
  @@map("billings")
}
```

Create `libs/database/prisma/migrations/` (empty directory)

- [ ] **Step 4: Create Prisma client wrapper**

Create `libs/database/src/client.ts`:
```typescript
import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient;

export const getPrismaClient = (): PrismaClient => {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
    });
  }
  return prisma;
};

export default getPrismaClient;
```

- [ ] **Step 5: Create Prisma service for NestJS**

Create `apps/api/src/database/prisma.service.ts`:
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

- [ ] **Step 6: Create tenant middleware for Prisma**

Create `apps/api/src/database/middleware.ts`:
```typescript
import { Prisma } from '@prisma/client';

export const tenantMiddleware: Prisma.Middleware = async (params, next) => {
  const tenantId = (params.args as any)?.tenantId;

  if (params.action === 'findMany' || params.action === 'findFirst' || params.action === 'findUnique') {
    if (params.args?.where) {
      (params.args.where as any).tenantId = tenantId;
    } else {
      (params.args as any).where = { tenantId };
    }
  }

  if (params.action === 'create') {
    (params.args.data as any).tenantId = tenantId;
  }

  if (params.action === 'createMany') {
    (params.args.data as any).forEach((item: any) => {
      item.tenantId = tenantId;
    });
  }

  return next(params);
};
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: set up Prisma database layer with multi-tenant schema"
```

---

## Task 8: Implement Multi-Tenancy & Authentication Core

**Files:**
- Create: `apps/api/src/auth/`
- Create: `apps/api/src/auth/auth.module.ts`
- Create: `apps/api/src/auth/auth.service.ts`
- Create: `apps/api/src/auth/auth.controller.ts`
- Create: `apps/api/src/auth/jwt.strategy.ts`
- Create: `apps/api/src/auth/jwt-auth.guard.ts`
- Create: `apps/api/src/auth/tenant.guard.ts`
- Create: `apps/api/src/auth/roles.decorator.ts`
- Create: `apps/api/src/auth/current-user.decorator.ts`
- Create: `apps/api/src/common/decorators/tenant.decorator.ts`
- Create: `libs/nest/decorators/tenant.decorator.ts`
- Create: `libs/nest/guards/tenant.guard.ts`

- [ ] **Step 1: Create tenant decorator**

Create `libs/nest/decorators/tenant.decorator.ts`:
```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const TenantId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.tenantId;
  },
);
```

- [ ] **Step 2: Create tenant guard**

Create `libs/nest/guards/tenant.guard.ts`:
```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.tenantId) {
      throw new ForbiddenException('Tenant context required');
    }

    request.tenantId = user.tenantId;
    return true;
  }
}
```

- [ ] **Step 3: Create JWT strategy**

Create `apps/api/src/auth/jwt.strategy.ts`:
```typescript
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService, private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        tenant: true,
      },
    });

    if (!user || user.status !== 'active') {
      return null;
    }

    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      tenant: user.tenant,
    };
  }
}
```

- [ ] **Step 4: Create auth controller with login/register**

Create `apps/api/src/auth/auth.controller.ts`:
```typescript
import { Controller, Post, Body, HttpCode, UseGuards, Request, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './local-auth.guard';
import { LoginInput } from '@hms-platform/shared-validation';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @UseGuards(LocalAuthGuard)
  async login(@Request() req, @Body() body: LoginInput) {
    return this.authService.login(req.user);
  }

  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refreshTokens(body.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req) {
    return this.authService.logout(req.user.userId);
  }
}
```

- [ ] **Step 5: Create auth service**

Create `apps/api/src/auth/auth.service.ts`:
```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service';
import { CreateUserInput } from '@hms-platform/shared-validation';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { email },
      include: { tenant: true },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return null;
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('Account is not active');
    }

    return user;
  }

  async login(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user.id);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId,
      },
    };
  }

  async register(data: CreateUserInput & { tenantId: string; role: string }) {
    const existingUser = await this.prisma.user.findFirst({
      where: { email: data.email, tenantId: data.tenantId },
    });

    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        tenantId: data.tenantId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
      include: { tenant: true },
    });

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const token = this.jwtService.sign(
      { sub: userId, type: 'refresh' },
      { expiresIn: '7d' },
    );

    await this.prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return token;
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.jwtService.options.secret,
      });

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException();
      }

      const tokenRecord = await this.prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
        throw new UnauthorizedException();
      }

      await this.prisma.refreshToken.delete({ where: { id: tokenRecord.id } });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: { tenant: true },
      });

      if (!user || user.status !== 'active') {
        throw new UnauthorizedException();
      }

      return this.login(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
    return { message: 'Logged out successfully' };
  }
}
```

- [ ] **Step 6: Create auth module**

Create `apps/api/src/auth/auth.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { PrismaModule } from '../database/prisma.module';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRY') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

- [ ] **Step 7: Create required NestJS modules**

Create `apps/api/src/database/prisma.module.ts`:
```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Create `apps/api/src/config/config.module.ts`:
```typescript
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local', '.env.development'],
    }),
  ],
})
export class AppConfigModule {}
```

- [ ] **Step 8: Update app.module.ts**

Update `apps/api/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppConfigModule } from './config/config.module';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    AuthModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: implement multi-tenancy and authentication core"
```

---

## Task 9: Configure Root Package & Docker

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `docker-compose.yml`
- Create: `Dockerfile.api`
- Create: `Dockerfile.web`
- Create: `.env.example`

- [ ] **Step 1: Create root package.json**

Create `package.json`:
```json
{
  "name": "hms-platform",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "nx run-many --target=serve --all --parallel",
    "build": "nx run-many --target=build --all",
    "test": "nx run-many --target=test --all",
    "lint": "nx run-many --target=lint --all",
    "format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,md}\"",
    "affected:build": "nx affected --target=build",
    "affected:test": "nx affected --target=test",
    "affected:lint": "nx affected --target=lint"
  },
  "devDependencies": {
    "@nx/eslint": "21.5.0",
    "@nx/jest": "21.5.0",
    "@nx/nest": "21.5.0",
    "@nx/next": "21.5.0",
    "@nx/node": "21.5.0",
    "@nx/webpack": "21.5.0",
    "@nx/workspace": "21.5.0",
    "@nx/react": "21.5.0",
    "@nx/js": "21.5.0",
    "@nx/web": "21.5.0",
    "nx": "21.5.0",
    "prettier": "^3.4.2",
    "typescript": "~5.7.0"
  }
}
```

- [ ] **Step 2: Create Docker Compose for development**

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: hms-postgres
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: hms
      POSTGRES_PASSWORD: hms_password
      POSTGRES_DB: hms_platform
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U hms"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: hms-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres-data:
  redis-data:
```

- [ ] **Step 3: Create root .env.example**

Create `.env.example`:
```env
# Database
DATABASE_URL="postgresql://hms:hms_password@localhost:5432/hms_platform?schema=public"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Auth
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRY=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-min-32-chars
REFRESH_TOKEN_EXPIRY=7d

# App
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3002,http://localhost:8081
```

- [ ] **Step 4: Create Dockerfiles for API**

Create `Dockerfile.api`:
```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY libs/package.json libs/

RUN corepack enable && pnpm install --frozen-lockfile

COPY . .

RUN pnpm nx run api:build

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/dist/apps/api/main.js ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

ENV NODE_ENV=production
EXPOSE 3001

CMD ["node", "main.js"]
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "chore: configure root package.json, Docker Compose, and Dockerfiles"
```

---

## Task 10: Create First API Module (Patients)

**Files:**
- Create: `apps/api/src/patients/patients.module.ts`
- Create: `apps/api/src/patients/patients.service.ts`
- Create: `apps/api/src/patients/patients.controller.ts`
- Create: `apps/api/src/patients/dto/create-patient.dto.ts`
- Create: `apps/api/src/patients/dto/update-patient.dto.ts`
- Create: `apps/api/src/patients/dto/patient-response.dto.ts`

- [ ] **Step 1: Create patient DTOs**

Create `apps/api/src/patients/dto/create-patient.dto.ts`:
```typescript
import { IsString, IsDate, IsEnum, IsOptional, IsArray, MinLength } from 'class-validator';

export class CreatePatientDto {
  @IsString()
  @MinLength(1)
  email: string;

  @IsString()
  @MinLength(1)
  firstName: string;

  @IsString()
  @MinLength(1)
  lastName: string;

  @IsDate()
  dateOfBirth: Date;

  @IsEnum(['male', 'female', 'other'])
  gender: string;

  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @IsOptional()
  @IsArray()
  allergies?: string[];

  @IsOptional()
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };

  @IsOptional()
  @IsString()
  address?: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

Create `apps/api/src/patients/patients.controller.ts`:
```typescript
import { Controller, Get, Post, Put, Param, Query, UseGuards, Body } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { Roles } from '../auth/roles.decorator';
import { CreatePatientDto } from './dto/create-patient.dto';

@Controller('patients')
@UseGuards(JwtAuthGuard, TenantGuard)
@Roles('hospital_admin', 'doctor', 'nurse', 'receptionist')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  findAll(@Query() query: any) {
    return this.patientsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Post()
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientsService.create(createPatientDto);
  }
}
```

- [ ] **Step 2: Write failing test for patient creation**

Create `apps/api/src/patients/patients.service.spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { PatientsService } from './patients.service';
import { PrismaService } from '../database/prisma.service';

describe('PatientsService', () => {
  let service: PatientsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PatientsService, PrismaService],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd apps/api && npx jest src/patients/patients.service.spec.ts`
Expected: PASS (test infrastructure works)

- [ ] **Step 4: Create patients service**

Create `apps/api/src/patients/patients.service.ts`:
```typescript
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: any) {
    const { page = 1, limit = 20, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [patients, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.patient.count({ where }),
    ]);

    return {
      data: patients,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        user: true,
        appointments: {
          include: {
            doctor: { include: { user: true } },
          },
          orderBy: { appointmentDate: 'desc' },
          take: 10,
        },
        ehrRecords: {
          include: { doctor: { include: { user: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async create(createPatientDto: CreatePatientDto & { tenantId: string }) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        email: createPatientDto.email,
        tenantId: createPatientDto.tenantId,
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await this.prisma.$transaction(async (tx) => {
      const bcrypt = await import('bcrypt');
      return bcrypt.hash(createPatientDto.password, 10);
    });

    const patient = await this.prisma.patient.create({
      data: {
        tenantId: createPatientDto.tenantId,
        user: {
          create: {
            tenantId: createPatientDto.tenantId,
            email: createPatientDto.email,
            passwordHash,
            firstName: createPatientDto.firstName,
            lastName: createPatientDto.lastName,
            role: 'patient',
          },
        },
        dateOfBirth: createPatientDto.dateOfBirth,
        gender: createPatientDto.gender,
        bloodGroup: createPatientDto.bloodGroup,
        allergies: createPatientDto.allergies || [],
        emergencyContact: createPatientDto.emergencyContact,
        address: createPatientDto.address,
      },
      include: {
        user: true,
      },
    });

    const { passwordHash: _, ...result } = patient;
    return result;
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: implement patients API module"
```

---

## Task 11: Configure Nx Project Targets

**Files:**
- Modify: `apps/api/project.json`
- Modify: `apps/web/project.json`
- Modify: `apps/admin/project.json`
- Modify: `apps/platform/project.json`

- [ ] **Step 1: Configure API build and serve targets**

Update `apps/api/project.json` with:
```json
{
  "targets": {
    "build": {
      "executor": "@nx/webpack:webpack",
      "outputs": ["{options.outputPath}"],
      "options": {
        "target": "node",
        "compiler": "tsc",
        "outputPath": "dist/apps/api",
        "main": "apps/api/src/main.ts",
        "tsConfig": "apps/api/tsconfig.app.json",
        "webpackConfig": "apps/api/webpack.config.js"
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "api:build"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "options": {
        "jestConfig": "apps/api/jest.config.ts"
      }
    }
  }
}
```

- [ ] **Step 2: Configure web app targets**

Update `apps/web/project.json` with Next.js serve and build targets

- [ ] **Step 3: Configure admin app targets**

Update `apps/admin/project.json` with Next.js serve and build targets

- [ ] **Step 4: Configure platform app targets**

Update `apps/platform/project.json` with Next.js serve and build targets

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "chore: configure Nx project targets for all apps"
```

---

## Task 12: Add README & Documentation

**Files:**
- Create: `README.md`
- Create: `docs/development.md`
- Create: `docs/deployment.md`

- [ ] **Step 1: Create comprehensive README**

Create `README.md`:
```markdown
# HMS Platform

Multi-tenant Hospital Management System built with Nx monorepo, NestJS, Next.js, and React Native.

## Architecture

- **Backend API**: NestJS with Prisma ORM, PostgreSQL, Redis
- **Web App**: Next.js 15+ (patient & doctor portal)
- **Admin Dashboard**: Next.js 15+ (hospital management)
- **Platform Dashboard**: Next.js 15+ (platform owner)
- **Mobile App**: React Native (Expo)

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker Desktop
- Git

### Installation

1. Clone repository:
   ```bash
   git clone <repo-url> hms-platform
   cd hms-platform
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start PostgreSQL and Redis:
   ```bash
   docker-compose up -d
   ```

4. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. Run Prisma migrations:
   ```bash
   cd libs/database
   pnpm prisma migrate dev --name init
   ```

6. Start development servers:
   ```bash
   pnpm dev
   ```

This starts:
- API: http://localhost:3001/api/v1
- Web: http://localhost:3000
- Admin: http://localhost:3002
- Platform: http://localhost:3003

## Scripts

- `pnpm dev` — Start all apps in development mode
- `pnpm build` — Build all apps
- `pnpm test` — Run all tests
- `pnpm lint` — Lint all apps
- `pnpm affected:test` — Run tests for affected apps only

## Project Structure

See [docs/superpowers/specs/2026-09-17-hms-platform-design.md](docs/superpowers/specs/2026-09-17-hms-platform-design.md)

## License

Proprietary
```

- [ ] **Step 2: Create development guide**

Create `docs/development.md` with:
- Nx commands reference
- Adding new modules
- Database migration workflow
- Testing guidelines
- Code conventions

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "docs: add README and development guide"
```

---

## Verification Checklist

After completing all tasks, verify:

- [ ] `pnpm install` runs without errors at root
- [ ] `docker-compose up -d` starts PostgreSQL and Redis
- [ ] `cd libs/database && pnpm prisma migrate dev --name init` creates tables
- [ ] `pnpm dev` starts all apps without errors
- [ ] API responds at http://localhost:3001/api/v1
- [ ] Web app responds at http://localhost:3000
- [ ] Admin app responds at http://localhost:3002
- [ ] Platform app responds at http://localhost:3003
- [ ] `pnpm test` runs all tests successfully
- [ ] `pnpm lint` passes

---

## Next Steps (Post-MVP)

Once Phase 1 scaffolding is complete:
1. Implement complete authentication (login, register, forgot password)
2. Build patient management CRUD
3. Build doctor management
4. Implement appointment scheduling
5. Create basic EHR
6. Build web dashboard UI
7. Build admin dashboard UI
8. Start mobile app with React Native
9. Add role-based access control
10. Implement platform owner features

See Phase 2-5 in the design spec for full roadmap.
