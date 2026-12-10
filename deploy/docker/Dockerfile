# Stage 1: install deps and build
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
COPY apps/ ./apps/
COPY libs/ ./libs/

RUN corepack enable && pnpm install --frozen-lockfile
RUN pnpm nx run api:build

# Stage 2: production runtime
FROM node:20-alpine AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

USER nestjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "dist/apps/api/main"]
