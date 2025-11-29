###################
# DEPENDENCIES STAGE
###################
FROM node:22-alpine AS dependencies

# Install pnpm globally
RUN npm i -g pnpm

# Create app directory
WORKDIR /usr/src/app

# Copy package files AND lock file
COPY package*.json pnpm-lock.yaml ./

# Install ALL dependencies (including devDependencies for building)
RUN pnpm install --frozen-lockfile

###################
# BUILD STAGE
###################
FROM node:22-alpine AS build

# Install pnpm globally
RUN npm i -g pnpm

WORKDIR /usr/src/app

# Copy package files and configuration
COPY package*.json pnpm-lock.yaml ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# Copy node_modules from dependencies stage
COPY --from=dependencies /usr/src/app/node_modules ./node_modules

# Copy source code
COPY src ./src

# Build the application
RUN pnpm build

# Verify dist folder has content
RUN ls -la dist/

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

###################
# DEVELOPMENT STAGE
###################
FROM node:22-alpine AS development
WORKDIR /usr/src/app

# Install necessary dependencies
RUN apk update && apk add --no-cache \
    ca-certificates curl git procps

# Install pnpm globally
RUN npm i -g pnpm

# Copy application dependency manifests
COPY --chown=node:node package*.json pnpm-lock.yaml ./
COPY --chown=node:node tsconfig*.json ./
COPY --chown=node:node nest-cli.json ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Bundle app source
COPY --chown=node:node . .

# Create necessary directories and set permissions
RUN mkdir -p migration dist logs && \
    chown -R node:node /usr/src/app && \
    chmod -R 755 /usr/src/app

# Copy entrypoint script
COPY --chown=node:node ./scripts/entrypoint.dev.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

EXPOSE 5001

ENTRYPOINT ["/app/entrypoint.sh"]

###################
# PRODUCTION STAGE
###################
FROM node:22-alpine AS production

# Install runtime dependencies
RUN apk update && apk add --no-cache \
    ca-certificates curl dumb-init

WORKDIR /usr/src/app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Install pnpm globally
RUN npm i -g pnpm

# Copy package.json for metadata
COPY --chown=nestjs:nodejs package*.json ./

# Copy built application from build stage
COPY --from=build --chown=nestjs:nodejs /usr/src/app/dist ./dist
COPY --from=build --chown=nestjs:nodejs /usr/src/app/node_modules ./node_modules

# Copy runtime files
COPY --chown=nestjs:nodejs ./scripts/entrypoint.prod.sh /app/entrypoint.sh

# Create necessary directories
RUN mkdir -p migration logs && \
    chown -R nestjs:nodejs /usr/src/app && \
    chmod +x /app/entrypoint.sh

USER nestjs

EXPOSE 5001

ENTRYPOINT ["dumb-init", "--"]
CMD ["/app/entrypoint.sh"]