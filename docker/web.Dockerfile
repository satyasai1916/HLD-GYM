FROM node:24-alpine AS builder

WORKDIR /app

# Bake Docker-internal API host into Next rewrites (server-side proxy).
# Browser still talks to the web app; web proxies to the api service.
ENV API_BASE_URL=http://api:8000
ENV NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

COPY package.json package-lock.json* ./
COPY apps/web/ apps/web/
COPY packages/schemas/ packages/schemas/

RUN npm ci \
 && npm run build --workspace=packages/schemas \
 && npm run build --workspace=apps/web

FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

EXPOSE 3000

CMD ["node", "apps/web/server.js"]
