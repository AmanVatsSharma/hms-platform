
# Multi-stage build for HMS Platform
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 hms && adduser --system --uid 1001 hms
COPY --from=builder --chown=hms:hms /app/dist ./dist
COPY --from=builder --chown=hms:hms /app/node_modules ./node_modules
COPY --from=builder --chown=hms:hms /app/package.json ./
USER hms
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s CMD curl -f http://localhost:3000/health || exit 1
CMD ["node", "dist/apps/api/main.js"]
