#!/bin/bash

# Scoutly - Docker Deployment Script
# This script builds and runs the Docker container

set -e

echo "🚀 Starting Docker deployment..."

# Build Docker image
echo "🐳 Building Docker image..."
docker build -t scoutly-frontend:latest .

# Stop and remove existing container if running
if [ "$(docker ps -q -f name=scoutly-app)" ]; then
    echo "🛑 Stopping existing container..."
    docker stop scoutly-app
    docker rm scoutly-app
fi

# Run new container
echo "▶️  Starting new container..."
docker run -d \
    --name scoutly-app \
    -p 80:80 \
    --restart unless-stopped \
    scoutly-frontend:latest

echo "✅ Deployment complete!"
echo "🌐 Application is running at http://localhost"

