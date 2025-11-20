#!/bin/bash

# Scoutly - Test Build Script
# This script tests the production build locally

set -e

echo "🧪 Testing production build..."

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist

# Build the application
echo "📦 Building application..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Build failed - dist directory not found"
    exit 1
fi

# Check if index.html exists
if [ ! -f "dist/index.html" ]; then
    echo "❌ Build failed - index.html not found"
    exit 1
fi

echo "✅ Build successful!"
echo "📊 Build size:"
du -sh dist

# Preview the build
echo "🌐 Starting preview server..."
echo "Press Ctrl+C to stop"
npm run preview

