#!/bin/bash

# ============================================
# Scoutly ATS - Docker Logs Viewer
# ============================================

echo "📋 Scoutly ATS Logs"
echo ""
echo "Select which logs to view:"
echo "1) All services"
echo "2) Backend only"
echo "3) Frontend only"
echo "4) Database only"
echo "5) Redis only"
echo ""
read -p "Enter choice (1-5): " choice

case $choice in
    1)
        echo "Showing all logs (Ctrl+C to exit)..."
        docker-compose logs -f
        ;;
    2)
        echo "Showing backend logs (Ctrl+C to exit)..."
        docker-compose logs -f backend
        ;;
    3)
        echo "Showing frontend logs (Ctrl+C to exit)..."
        docker-compose logs -f frontend
        ;;
    4)
        echo "Showing database logs (Ctrl+C to exit)..."
        docker-compose logs -f postgres
        ;;
    5)
        echo "Showing Redis logs (Ctrl+C to exit)..."
        docker-compose logs -f redis
        ;;
    *)
        echo "Invalid choice. Showing all logs..."
        docker-compose logs -f
        ;;
esac

