#!/bin/bash

# Scoutly Deployment Script for EC2
# This script builds and deploys the combined backend+frontend Docker container

set -e

echo "🚀 Starting Scoutly Deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Use docker compose (newer) or docker-compose (older)
COMPOSE_CMD="docker-compose"
if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
fi

echo "📦 Building Docker images..."
$COMPOSE_CMD -f docker-compose.prod.yml build

echo "🛑 Stopping existing containers..."
$COMPOSE_CMD -f docker-compose.prod.yml down

echo "🚀 Starting services..."
$COMPOSE_CMD -f docker-compose.prod.yml up -d

echo "⏳ Waiting for services to be healthy..."
sleep 10

echo "✅ Deployment complete!"
echo ""
echo "📊 Service Status:"
$COMPOSE_CMD -f docker-compose.prod.yml ps

echo ""
echo "📝 View logs with: $COMPOSE_CMD -f docker-compose.prod.yml logs -f"
echo "🌐 Application should be available at: http://$(curl -s ifconfig.me || echo 'your-server-ip')"

