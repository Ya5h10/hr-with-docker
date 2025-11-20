# Scoutly Deployment Guide

This guide covers deploying the Scoutly frontend application to production.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [Deployment Options](#deployment-options)
   - [Option 1: Vercel (Recommended)](#option-1-vercel-recommended)
   - [Option 2: Netlify](#option-2-netlify)
   - [Option 3: AWS S3 + CloudFront](#option-3-aws-s3--cloudfront)
   - [Option 4: Docker + Any Cloud Provider](#option-4-docker--any-cloud-provider)
4. [Backend API Setup](#backend-api-setup)
5. [Post-Deployment](#post-deployment)

---

## Pre-Deployment Checklist

Before deploying, ensure you have:

- ✅ Backend API deployed and accessible
- ✅ Environment variables configured
- ✅ Build process tested locally
- ✅ All dependencies installed
- ✅ No console errors or warnings
- ✅ Responsive design tested on multiple devices
- ✅ Authentication flow tested
- ✅ API endpoints verified

---

## Environment Configuration

### 1. Create Environment Files

Create a `.env.production` file in the project root:

```env
# API Configuration
VITE_API_URL=https://api.yourdomain.com
VITE_API_TIMEOUT=30000

# App Configuration
VITE_APP_NAME=Scoutly
VITE_APP_URL=https://app.yourdomain.com

# Feature Flags (optional)
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_AI_FEATURES=true

# Third-party Services (if applicable)
VITE_SENTRY_DSN=your_sentry_dsn
VITE_GOOGLE_ANALYTICS_ID=your_ga_id
```

### 2. Update API Service

Make sure `src/services/api.ts` uses the environment variable:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
```

### 3. Test Production Build Locally

```bash
# Build the app
npm run build

# Preview the production build
npm run preview
```

---

## Deployment Options

## Option 1: Vercel (Recommended)

**Best for:** Quick deployment, automatic CI/CD, excellent performance

### Steps:

1. **Install Vercel CLI** (optional, can also use web interface)
   ```bash
   npm install -g vercel
   ```

2. **Deploy via CLI**
   ```bash
   cd /Users/apple/Documents/Hiring/Here_we_go_again/scoutly-frontend
   vercel
   ```

3. **Or Deploy via GitHub**
   - Push your code to GitHub
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Configure:
     - **Framework Preset:** Vite
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
     - **Install Command:** `npm install`

4. **Add Environment Variables**
   - In Vercel dashboard → Settings → Environment Variables
   - Add all variables from `.env.production`

5. **Configure Custom Domain** (optional)
   - Go to Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

### Vercel Configuration File

Create `vercel.json` in project root:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## Option 2: Netlify

**Best for:** Simple deployment, great free tier, form handling

### Steps:

1. **Install Netlify CLI** (optional)
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy via CLI**
   ```bash
   cd /Users/apple/Documents/Hiring/Here_we_go_again/scoutly-frontend
   netlify deploy --prod
   ```

3. **Or Deploy via GitHub**
   - Push code to GitHub
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub and select repository
   - Configure:
     - **Build command:** `npm run build`
     - **Publish directory:** `dist`

4. **Add Environment Variables**
   - Site settings → Environment variables
   - Add all variables from `.env.production`

### Netlify Configuration File

Create `netlify.toml` in project root:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*.js"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*.css"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

---

## Option 3: AWS S3 + CloudFront

**Best for:** Enterprise deployments, full control, scalability

### Steps:

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://scoutly-app-production
   ```

3. **Configure Bucket for Static Website Hosting**
   ```bash
   aws s3 website s3://scoutly-app-production \
     --index-document index.html \
     --error-document index.html
   ```

4. **Upload Build Files**
   ```bash
   aws s3 sync dist/ s3://scoutly-app-production \
     --delete \
     --cache-control "public, max-age=31536000, immutable"
   ```

5. **Create CloudFront Distribution**
   - Go to AWS CloudFront console
   - Create distribution with S3 bucket as origin
   - Configure custom error responses:
     - 403 → /index.html (for SPA routing)
     - 404 → /index.html (for SPA routing)

6. **Configure Custom Domain**
   - Add CNAME record in Route 53 or your DNS provider
   - Request SSL certificate via ACM
   - Attach certificate to CloudFront distribution

### Deployment Script

Create `scripts/deploy-aws.sh`:

```bash
#!/bin/bash

# Build the app
echo "Building application..."
npm run build

# Upload to S3
echo "Uploading to S3..."
aws s3 sync dist/ s3://scoutly-app-production \
  --delete \
  --cache-control "public, max-age=31536000, immutable"

# Invalidate CloudFront cache
echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"

echo "Deployment complete!"
```

Make it executable:
```bash
chmod +x scripts/deploy-aws.sh
```

---

## Option 4: Docker + Any Cloud Provider

**Best for:** Containerized deployments, Kubernetes, multi-cloud

### 1. Create Dockerfile

Create `Dockerfile` in project root:

```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the app
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### 2. Create Nginx Configuration

Create `nginx.conf`:

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA routing - serve index.html for all routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

### 3. Create Docker Compose (optional)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

### 4. Build and Run

```bash
# Build the Docker image
docker build -t scoutly-frontend .

# Run the container
docker run -d -p 80:80 --name scoutly-app scoutly-frontend

# Or use docker-compose
docker-compose up -d
```

### 5. Deploy to Cloud Providers

**AWS ECS:**
```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_URL
docker tag scoutly-frontend:latest YOUR_ECR_URL/scoutly-frontend:latest
docker push YOUR_ECR_URL/scoutly-frontend:latest
```

**Google Cloud Run:**
```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT/scoutly-frontend
gcloud run deploy scoutly-frontend --image gcr.io/YOUR_PROJECT/scoutly-frontend --platform managed
```

**Azure Container Instances:**
```bash
az acr build --registry YOUR_REGISTRY --image scoutly-frontend:latest .
az container create --resource-group YOUR_RG --name scoutly-app --image YOUR_REGISTRY.azurecr.io/scoutly-frontend:latest
```

---

## Backend API Setup

Your frontend requires a backend API. Here's what you need:

### Required API Endpoints

The frontend expects these endpoints (see `src/services/` for details):

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

#### Candidates
- `GET /api/candidates` - List candidates
- `GET /api/candidates/:id` - Get candidate details
- `POST /api/candidates` - Create candidate
- `PUT /api/candidates/:id` - Update candidate
- `DELETE /api/candidates/:id` - Delete candidate
- `GET /api/candidates/:id/activities` - Get candidate activities
- `POST /api/candidates/:id/notes` - Add note
- `GET /api/candidates/:id/documents` - Get documents

#### Jobs
- `GET /api/jobs` - List jobs
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `POST /api/jobs/:id/publish` - Publish job
- `POST /api/jobs/:id/unpublish` - Unpublish job

#### Analytics
- `GET /api/analytics/overview` - Dashboard overview
- `GET /api/analytics/pipeline` - Pipeline metrics
- `GET /api/analytics/performance` - Performance metrics
- `GET /api/analytics/export` - Export data

#### Campaigns
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/:id` - Get campaign details
- `POST /api/campaigns/:id/start` - Start campaign
- `POST /api/campaigns/:id/pause` - Pause campaign

#### AI Calls
- `GET /api/calls` - List calls
- `POST /api/calls` - Schedule call
- `GET /api/calls/:id` - Get call details
- `GET /api/calls/:id/transcript` - Get transcript

#### Interviews
- `GET /api/interviews` - List interviews
- `POST /api/interviews` - Schedule interview
- `GET /api/interviews/:id` - Get interview details
- `PUT /api/interviews/:id` - Update interview
- `POST /api/interviews/:id/reschedule` - Reschedule interview

#### Communications
- `GET /api/messages` - List messages
- `POST /api/messages` - Send message
- `GET /api/messages/threads/:id` - Get thread
- `POST /api/messages/bulk` - Send bulk messages

#### Credits
- `GET /api/credits/balance` - Get credit balance
- `GET /api/credits/packages` - List packages
- `POST /api/credits/purchase` - Purchase credits
- `GET /api/credits/transactions` - Get transactions

#### Search
- `POST /api/search` - Perform search
- `GET /api/search/saved` - List saved searches
- `POST /api/search/saved` - Save search

#### Reports
- `GET /api/reports` - List reports
- `POST /api/reports` - Create report
- `GET /api/reports/:id` - Get report
- `POST /api/reports/:id/export` - Export report

#### Integrations
- `GET /api/integrations` - List integrations
- `POST /api/integrations` - Create integration
- `GET /api/integrations/:id` - Get integration details
- `POST /api/integrations/:id/sync` - Trigger sync

### CORS Configuration

Your backend must allow CORS from your frontend domain:

```javascript
// Express.js example
app.use(cors({
  origin: ['https://app.yourdomain.com', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## Post-Deployment

### 1. Verify Deployment

- ✅ Visit your deployed URL
- ✅ Test login/registration
- ✅ Check all major features
- ✅ Test on mobile devices
- ✅ Verify API calls work
- ✅ Check console for errors

### 2. Set Up Monitoring

**Sentry (Error Tracking):**
```bash
npm install @sentry/react
```

Add to `src/main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

**Google Analytics:**
```bash
npm install react-ga4
```

### 3. Set Up CI/CD

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        env:
          VITE_API_URL: ${{ secrets.VITE_API_URL }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 4. Performance Optimization

**Enable compression** in your hosting platform

**Implement CDN** for static assets

**Add Service Worker** for offline support:
```bash
npm install vite-plugin-pwa -D
```

Update `vite.config.ts`:
```typescript
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Scoutly',
        short_name: 'Scoutly',
        theme_color: '#6366f1',
      },
    }),
  ],
});
```

### 5. Security Checklist

- ✅ HTTPS enabled
- ✅ Environment variables secured
- ✅ API keys not exposed in frontend code
- ✅ Content Security Policy configured
- ✅ CORS properly configured
- ✅ Authentication tokens stored securely
- ✅ Regular dependency updates

---

## Quick Start Commands

### Vercel Deployment
```bash
npm install -g vercel
vercel login
vercel
```

### Netlify Deployment
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

### Docker Deployment
```bash
docker build -t scoutly-frontend .
docker run -d -p 80:80 scoutly-frontend
```

---

## Troubleshooting

### Build Fails
- Check Node.js version (should be 18+)
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npm run build`

### API Calls Fail
- Verify `VITE_API_URL` is set correctly
- Check CORS configuration on backend
- Verify API is accessible from deployment

### Routing Issues (404 on refresh)
- Ensure rewrites are configured (see platform-specific configs above)
- Check that `index.html` is served for all routes

### Environment Variables Not Working
- Ensure variables start with `VITE_`
- Rebuild after changing environment variables
- Check platform-specific environment variable settings

---

## Support

For issues or questions:
- Check the [Vite documentation](https://vitejs.dev/)
- Review platform-specific docs (Vercel, Netlify, AWS)
- Check `PROJECT_COMPLETE.md` for project structure

---

**Happy Deploying! 🚀**

