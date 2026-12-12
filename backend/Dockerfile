# Stage 1: Build TypeScript backend
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund && npm install --no-save typescript@~6.0.3 ws@^7.5.14 @types/node@^22

COPY tsconfig.json ./
COPY src ./src
RUN npx tsc -p tsconfig.json

# Stage 2: Minimal production runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json* ./
RUN npm install --omit=dev --no-audit --no-fund && npm install --no-save ws@^7.5.14

COPY --from=builder /app/dist ./dist

USER node
ENV PORT=4100
EXPOSE 4100

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-4100}/health" || exit 1'

CMD ["node", "dist/main.js"]
