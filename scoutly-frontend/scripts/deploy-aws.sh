#!/bin/bash

# Scoutly - AWS S3 + CloudFront Deployment Script
# This script builds and deploys to AWS S3 with CloudFront invalidation

set -e

# Configuration
S3_BUCKET="scoutly-app-production"
CLOUDFRONT_DISTRIBUTION_ID="YOUR_DISTRIBUTION_ID"  # Replace with your CloudFront distribution ID
AWS_REGION="us-east-1"

echo "🚀 Starting AWS deployment..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Please install it first."
    exit 1
fi

# Build the application
echo "📦 Building application..."
npm run build

# Upload to S3
echo "☁️  Uploading to S3..."
aws s3 sync dist/ s3://$S3_BUCKET \
    --region $AWS_REGION \
    --delete \
    --cache-control "public, max-age=31536000, immutable" \
    --exclude "index.html"

# Upload index.html separately with no-cache
aws s3 cp dist/index.html s3://$S3_BUCKET/index.html \
    --region $AWS_REGION \
    --cache-control "no-cache, no-store, must-revalidate"

# Invalidate CloudFront cache
if [ "$CLOUDFRONT_DISTRIBUTION_ID" != "YOUR_DISTRIBUTION_ID" ]; then
    echo "🔄 Invalidating CloudFront cache..."
    aws cloudfront create-invalidation \
        --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
        --paths "/*"
else
    echo "⚠️  Skipping CloudFront invalidation (distribution ID not configured)"
fi

echo "✅ Deployment complete!"
echo "🌐 Application deployed to S3 bucket: $S3_BUCKET"

