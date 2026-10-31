# ── Stage 1: base ────────────────────────────────────────────
# Shared foundation: system deps + pnpm + lockfile-only install
FROM node:20-alpine3.19 AS base
WORKDIR /usr/src/app
RUN apk add --no-cache dumb-init curl git
RUN npm install -g pnpm
COPY ["package.json", "pnpm-lock.yaml", "./"]
RUN pnpm install --frozen-lockfile

# ── Stage 2: development ─────────────────────────────────────
FROM base AS development
ENV NODE_ENV=development
RUN chown -R node:node /usr/src/app
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1
ENTRYPOINT ["dumb-init", "--"]
CMD ["pnpm", "dev"]

# ── Stage 3: production-deps ─────────────────────────────────
# Prune to prod-only dependencies (no devDeps)
FROM base AS production-deps
RUN pnpm install --frozen-lockfile --prod

# ── Stage 4: build ───────────────────────────────────────────
# Next.js standalone build
FROM base AS build
COPY . .
# The committed Orval client in src/api is the source of truth for image
# builds: regenerating here would need the BE openapi.json, which is not in
# this build context, and the old '|| true' silently shipped a stale client.
RUN pnpm build

# ── Stage 5: production ──────────────────────────────────────
FROM node:20-alpine3.19 AS production
RUN apk add --no-cache dumb-init curl
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup
WORKDIR /usr/src/app
ENV TZ="Asia/Ho_Chi_Minh"
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Reuse pruned deps from production-deps stage (no re-install)
COPY --from=production-deps /usr/src/app/node_modules ./node_modules
COPY --from=production-deps /usr/src/app/package.json ./package.json
COPY --from=build /usr/src/app/.next ./.next
COPY --from=build /usr/src/app/public ./public
COPY --from=build /usr/src/app/next.config.* ./
COPY --from=build /usr/src/app/tsconfig.json ./tsconfig.json
RUN chown -R appuser:appgroup /usr/src/app
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1
ENTRYPOINT ["dumb-init", "--"]
# The production stage starts from the plain node image (not `base`), so the
# global pnpm from the build stages is absent here — run via npm.
CMD ["npm", "run", "start"]
