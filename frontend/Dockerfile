# ========================================
# Multi-stage Dockerfile for ReactJS + Node.js
# Support: Development & Production
# ========================================

# ========================================
# BASE DEPENDENCIES STAGE
# ========================================
FROM node:22-alpine AS deps
WORKDIR /usr/src/app

# Install system dependencies
RUN apk add --no-cache \
    libc6-compat \
    python3 \
    make \
    g++ \
    && ln -sf python3 /usr/bin/python

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json ./

# Install ALL dependencies
RUN pnpm install

# ========================================
# DEVELOPMENT STAGE
# ========================================
FROM node:22-alpine AS development
WORKDIR /usr/src/app

# Install runtime dependencies
RUN apk add --no-cache libc6-compat curl

# Install pnpm
RUN npm install -g pnpm

# Copy config files first
COPY package*.json ./
COPY tsconfig.json* ./
COPY vite.config* ./
COPY tailwind.config* ./
COPY postcss.config* ./

# Copy node_modules from deps stage
COPY --from=deps /usr/src/app/node_modules ./node_modules

# Copy source code
COPY . .

# Set development environment
ENV NODE_ENV=development
ENV VITE_API_URL=http://localhost
ENV VITE_GRAPHQL_ENDPOINT=http://localhost/api/v1/graphql

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 reactjs

# Set ownership
RUN chown -R reactjs:nodejs /usr/src/app
USER reactjs

# Expose port
EXPOSE 3001

# Start development server
CMD ["pnpm", "start"]

# ========================================
# BUILDER STAGE
# ========================================
FROM node:22-alpine AS builder
WORKDIR /usr/src/app

# Copy config files first
COPY package*.json ./
COPY tsconfig.json* ./
COPY vite.config* ./
COPY tailwind.config* ./
COPY postcss.config* ./

# Set build environment
ENV NODE_ENV=production

# Copy node_modules from deps stage
COPY --from=deps /usr/src/app/node_modules ./node_modules

# Copy source code
COPY . .

# Install pnpm and build application
RUN npm i -g pnpm
RUN pnpm build

# ========================================
# PRODUCTION STAGE
# ========================================
FROM node:22-alpine AS production
WORKDIR /usr/src/app

# Install runtime dependencies
RUN apk add --no-cache \
    dumb-init \
    curl \
    tzdata \
    && rm -rf /var/cache/apk/*

# Install serve globally
RUN npm install -g serve

# Set timezone
ENV TZ=Asia/Ho_Chi_Minh
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 reactjs

# Set production environment
ENV NODE_ENV=production

# Copy built application from builder stage
COPY --from=builder --chown=reactjs:nodejs /usr/src/app/dist ./dist
COPY --from=builder --chown=reactjs:nodejs /usr/src/app/package.json ./
COPY --from=builder --chown=reactjs:nodejs /usr/src/app/node_modules ./node_modules

# Security: Switch to non-root user
USER reactjs

# Expose port
EXPOSE 3001

# Use dumb-init to handle signals and reaping zombies
ENTRYPOINT ["dumb-init", "--"]

# Start production server
CMD ["serve", "-s", "dist", "-l", "3001"]

# ========================================
# BUILD TARGET SELECTION
# ========================================
# Development: docker build --target development
# Production:  docker build --target production