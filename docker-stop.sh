#!/bin/bash

# ============================================
# Scoutly ATS - Docker Stop Script
# ============================================

set -e

echo "🛑 Stopping Scoutly ATS..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    exit 1
fi

# Ask if user wants to remove volumes
echo "Do you want to remove data volumes? (y/n)"
echo "⚠️  Warning: This will DELETE all data (database, uploads, etc.)"
read -r response

if [[ "$response" =~ ^[Yy]$ ]]; then
    echo "Stopping and removing containers and volumes..."
    docker-compose down -v
    echo "✅ Stopped and removed all data"
else
    echo "Stopping containers (data will be preserved)..."
    docker-compose down
    echo "✅ Stopped (data preserved)"
fi

echo ""
echo "To start again, run: ./docker-start.sh"

