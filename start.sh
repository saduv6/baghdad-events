#!/bin/bash

# Baghdad Events - Startup Script
echo "======================================"
echo "  Baghdad Events - Starting Server"
echo "======================================"

# Run database seed (idempotent)
echo "Seeding database..."
npx tsx src/server/seed.ts

# Start the server
echo "Starting server on http://localhost:3000"
npx tsx src/server/index.ts
