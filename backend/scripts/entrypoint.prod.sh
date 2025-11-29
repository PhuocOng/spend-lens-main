#!/bin/sh

# Production entrypoint script

LOCK_FILE=/usr/src/app/migration/migration.lock

echo "🚀 Starting production server..."
echo "Node version: $(node --version)"
echo "Environment: ${NODE_ENV:-production}"

# Ensure directories exist
mkdir -p /usr/src/app/migration
mkdir -p /usr/src/app/logs

# Skip migrations in production - run them manually or in CI/CD
echo "⚠️ Skipping migrations in production startup"
echo "Run seed manually: docker exec -it backend node dist/database/seeds/seed-data.js"

# Validate that the application exists
if [ ! -f "dist/main.js" ]; then
    echo "❌ Application not found at dist/main.js!"
    exit 1
fi

echo "🏃 Starting NestJS application..."

# Start the application with proper error handling
exec node dist/main.js