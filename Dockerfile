# Baghdad Events - Railway Dockerfile
# Multi-stage build for optimized production image

# ========== Stage 1: Builder ==========
FROM node:20-slim AS builder

WORKDIR /app

# Install OpenSSL for Prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json package-lock.json* ./

# Install ALL dependencies (including devDependencies for build)
RUN npm ci

# Copy prisma schema and generate client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy source code
COPY . .

# Build frontend (Vite -> dist/)
RUN npm run build

# Build backend (TypeScript -> dist-server/)
RUN npm run build:server

# ========== Stage 2: Production ==========
FROM node:20-slim AS production

WORKDIR /app

# Install OpenSSL for Prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json package-lock.json* ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy prisma schema and generate production client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server

# Create uploads directory
RUN mkdir -p /app/uploads

# Set environment
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0
ENV UPLOADS_DIR=/app/uploads

# Expose port
EXPOSE 3000

# Start the application
CMD ["sh", "-c", "echo 'Running migrations...' && npx prisma migrate deploy && echo 'Seeding if needed...' && node dist-server/src/server/seed.js && echo 'Starting server...' && node dist-server/src/server/index.js"]
