#!/bin/sh

LOCK_FILE=/usr/src/app/migration/migration.lock

# Ensure directories exist and have proper permissions
mkdir -p /usr/src/app/migration
mkdir -p /usr/src/app/logs

# Check and run migrations
# if [ ! -f "$LOCK_FILE" ]; then
#   echo "Running migrations and seeds..."
#   pnpm migration:run
#   pnpm seed
#   echo "Migrations and seeds applied on $(date)" > "$LOCK_FILE"
#   echo "Version: v1.0.0" >> "$LOCK_FILE"
# else
#   echo "Migrations and seeds already applied:"
#   cat "$LOCK_FILE"
# fi

echo "Starting development server..."
exec pnpm start:dev