FROM node:22-alpine AS base

RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./

FROM base AS builder

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm test

RUN pnpm build && find build -name '*.spec.*' -delete

FROM base AS dependencies

RUN pnpm install --prod --frozen-lockfile

FROM node:22-alpine AS runner

ENV NODE_ENV=production
ENV PORT=8000

RUN addgroup -S nodejs && adduser -S nodets -G nodejs
WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json

USER nodets
EXPOSE $PORT

CMD ["node", "build/index"]
