FROM node:24-alpine AS builder

WORKDIR /app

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
