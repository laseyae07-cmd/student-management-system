# syntax=docker/dockerfile:1

# ---------- base: Node.js + OpenSSL (Prisma needs OpenSSL) ----------
FROM node:22-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---------- deps: install packages (re-runs only when package files change) ----------
FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# ---------- builder: generate the Prisma client and build Next.js ----------
# The "migrate" service in docker-compose.yml also uses this stage,
# because it has the Prisma CLI, the migrations and the seed script.
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build

# ---------- runner: the small image that actually runs the app ----------
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# Make sure the Prisma query engine for this Linux version is in the image
COPY --from=builder --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma

# Don't run as root
USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
