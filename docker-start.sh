#!/bin/bash

# ============================================
# Scoutly ATS - Docker Start Script
# ============================================

set -e  # Exit on error

echo "🐳 Starting Scoutly ATS with Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo "Please start Docker Desktop and try again."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found!"
    echo ""
    echo "Creating .env from example..."
    if [ -f env.docker.example ]; then
        cp env.docker.example .env
        echo "✅ Created .env file"
        echo ""
        echo "⚠️  IMPORTANT: Edit .env and add your OpenAI API key!"
        echo "   1. Go to https://platform.openai.com/"
        echo "   2. Get your API key"
        echo "   3. Add it to .env file: OPENAI_API_KEY=sk-proj-..."
        echo ""
        echo "Press Enter when you've added your API key..."
        read -r
    else
        echo "❌ Error: env.docker.example not found!"
        exit 1
    fi
fi

# Check if OpenAI API key is set
if grep -q "sk-proj-your-openai-api-key-here" .env 2>/dev/null; then
    echo "⚠️  Warning: OpenAI API key not configured!"
    echo "AI features will not work without it."
    echo ""
    echo "Do you want to continue anyway? (y/n)"
    read -r response
    if [[ ! "$response" =~ ^[Yy]$ ]]; then
        echo "Please edit .env and add your OpenAI API key, then run this script again."
        exit 1
    fi
fi

echo "🔨 Building Docker images..."
docker-compose build

echo ""
echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 5

# Wait for backend to be healthy
echo "Checking backend health..."
for i in {1..30}; do
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ Backend is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "⚠️  Backend is taking longer than expected to start"
        echo "Check logs with: docker-compose logs backend"
    fi
    echo "   Waiting... ($i/30)"
    sleep 2
done

echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "✅ Scoutly ATS is running!"
echo ""
echo "🌐 Access Points:"
echo "   Frontend:  http://localhost:3001"
echo "   Backend:   http://localhost:3000"
echo "   Database:  localhost:5432"
echo ""
echo "🔐 Default Login:"
echo "   Email:    admin@scoutly.com"
echo "   Password: Admin@123"
echo ""
echo "📝 Useful Commands:"
echo "   View logs:       docker-compose logs -f"
echo "   Stop services:   docker-compose down"
echo "   Restart:         docker-compose restart"
echo ""
echo "For detailed guide, see: DOCKER_SETUP_GUIDE.md"
echo ""
echo "Happy recruiting! 🎉"

