# ── Stage 1: Build the React frontend ──
FROM node:20-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

# ── Stage 2: Production server ──
FROM node:20-alpine AS runner

WORKDIR /app

# Copy only production deps
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --legacy-peer-deps

# Copy built frontend + server
COPY --from=builder /app/dist ./dist
COPY server.js ./

ENV NODE_ENV=production
ENV PORT=3069

EXPOSE 3069

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost:3069/api/health || exit 1

CMD ["node", "server.js"]