# 🐳 Docker Setup Guide - Scoutly ATS

Complete guide to run the entire Scoutly ATS application using Docker.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Docker Desktop** (includes Docker & Docker Compose)
   - **Mac**: Download from https://www.docker.com/products/docker-desktop
   - **Windows**: Download from https://www.docker.com/products/docker-desktop
   - **Linux**: Install Docker Engine + Docker Compose

2. **Verify Installation:**
   ```bash
   docker --version
   # Should show: Docker version 24.x.x or higher
   
   docker-compose --version
   # Should show: Docker Compose version 2.x.x or higher
   ```

3. **Minimum System Requirements:**
   - 4 GB RAM (8 GB recommended)
   - 10 GB free disk space
   - CPU with virtualization support enabled

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Clone or Navigate to Project

```bash
cd /Users/apple/Documents/Hiring/Here_we_go_again
```

### Step 2: Get Your OpenAI API Key

1. Go to https://platform.openai.com/
2. Sign up or log in
3. Go to "API Keys" section
4. Click "Create new secret key"
5. Copy the key (starts with `sk-proj-...`)

### Step 3: Create Environment File

```bash
# Copy the example file
cp .env.docker.example .env

# Edit the file (use nano, vim, or any text editor)
nano .env
```

**Add your OpenAI API key:**
```env
JWT_SECRET=change-this-to-a-random-string-at-least-32-characters-long
OPENAI_API_KEY=sk-proj-your-actual-key-here
```

Save and exit (Ctrl+O, Enter, Ctrl+X for nano)

### Step 4: Build and Start Everything

```bash
# Build all Docker images (first time only, takes 5-10 min)
docker-compose build

# Start all services
docker-compose up -d
```

### Step 5: Access the Application

Wait 30 seconds for services to start, then:

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Health**: http://localhost:3000/health

**Default Login:**
- Email: `admin@scoutly.com`
- Password: `Admin@123`

---

## 📖 Detailed Step-by-Step Guide

### Step 1: Prepare Your Environment

#### 1.1 Check Docker is Running

```bash
# Start Docker Desktop app
# Then verify:
docker ps
```

You should see an empty list or running containers (no errors).

#### 1.2 Navigate to Project Directory

```bash
cd /Users/apple/Documents/Hiring/Here_we_go_again

# Verify you're in the right place
ls -la
# You should see: docker-compose.yml, scoutly-backend, scoutly-frontend
```

---

### Step 2: Configure Environment Variables

#### 2.1 Create .env File

```bash
# Copy the example
cp .env.docker.example .env
```

#### 2.2 Edit .env File

Open `.env` in your favorite editor:

```bash
# Using nano
nano .env

# Or VS Code
code .env

# Or Cursor
cursor .env
```

#### 2.3 Required Variables

**Minimum configuration (REQUIRED):**

```env
# JWT Secret (generate a random string)
JWT_SECRET=my-super-secret-jwt-key-that-is-at-least-32-characters-long-12345

# OpenAI API Key (REQUIRED for AI features)
OPENAI_API_KEY=sk-proj-your-actual-openai-key-here
```

**To generate a secure JWT secret:**
```bash
openssl rand -base64 32
```

#### 2.4 Optional Variables

Add these if you want additional features:

```env
# Email sending (choose one)
SENDGRID_API_KEY=your-sendgrid-key
# OR
RESEND_API_KEY=your-resend-key

# AI Calling
VAPI_API_KEY=your-vapi-key

# GitHub sourcing
GITHUB_TOKEN=your-github-token

# Payments
RAZORPAY_KEY_ID=your-razorpay-id
RAZORPAY_KEY_SECRET=your-razorpay-secret
```

---

### Step 3: Build Docker Images

#### 3.1 Build All Services

```bash
docker-compose build
```

**What's happening:**
- Building backend Node.js image (~5 minutes)
- Building frontend Nginx image (~3 minutes)
- Downloading PostgreSQL image
- Downloading Redis image

**Expected output:**
```
[+] Building 234.5s (23/23) FINISHED
 => [backend] ...
 => [frontend] ...
Successfully tagged scoutly-backend:latest
Successfully tagged scoutly-frontend:latest
```

#### 3.2 Verify Images

```bash
docker images | grep scoutly
```

You should see:
```
scoutly-backend    latest    ...    5 minutes ago    450MB
scoutly-frontend   latest    ...    3 minutes ago    45MB
```

---

### Step 4: Start All Services

#### 4.1 Start in Detached Mode

```bash
docker-compose up -d
```

**What's starting:**
1. PostgreSQL database
2. Redis cache
3. Backend API (waits for database)
4. Frontend web server

**Expected output:**
```
[+] Running 4/4
 ✔ Container scoutly-postgres    Started
 ✔ Container scoutly-redis       Started
 ✔ Container scoutly-backend     Started
 ✔ Container scoutly-frontend    Started
```

#### 4.2 Check Service Status

```bash
docker-compose ps
```

You should see all services with "Up" status:
```
NAME                 STATUS          PORTS
scoutly-postgres     Up (healthy)    0.0.0.0:5432->5432/tcp
scoutly-redis        Up (healthy)    0.0.0.0:6379->6379/tcp
scoutly-backend      Up              0.0.0.0:3000->3000/tcp
scoutly-frontend     Up              0.0.0.0:3001->80/tcp
```

---

### Step 5: Initialize the Database

#### 5.1 Database Migrations Run Automatically

The backend automatically runs migrations on startup:

```bash
# Check backend logs to confirm
docker-compose logs backend | grep -i migrate
```

You should see:
```
Applying migrations...
Migration completed successfully
```

#### 5.2 Manual Migration (if needed)

If automatic migration fails:

```bash
docker-compose exec backend npx prisma migrate deploy
```

#### 5.3 Seed Database (Optional)

Create initial admin user:

```bash
docker-compose exec backend npx prisma db seed
```

---

### Step 6: Verify Everything is Working

#### 6.1 Check All Services

```bash
# View all container logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres
```

#### 6.2 Test Backend API

```bash
# Health check
curl http://localhost:3000/health

# Should return: {"status":"ok"}
```

#### 6.3 Test Frontend

Open your browser:
- Go to http://localhost:3001
- You should see the Scoutly login page

#### 6.4 Test Database Connection

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d scoutly

# Inside psql, run:
\dt
# Should show all tables

# Exit psql
\q
```

---

### Step 7: Create Admin User (If Needed)

#### 7.1 Access Backend Container

```bash
docker-compose exec backend sh
```

#### 7.2 Create User via Prisma

```javascript
// Inside container:
npx prisma studio
// Opens Prisma Studio on port 5555
// Access at http://localhost:5555
```

Or use the API:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@scoutly.com",
    "password": "Admin@123",
    "name": "Admin User",
    "consultancyName": "My Company"
  }'
```

---

### Step 8: Access the Application

#### 8.1 Open Frontend

**URL:** http://localhost:3001

**Default Credentials:**
- Email: `admin@scoutly.com`
- Password: `Admin@123`

#### 8.2 Backend API Endpoints

**Base URL:** http://localhost:3000/api

**Available endpoints:**
- `GET /health` - Health check
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/candidates` - List candidates
- `GET /api/jobs` - List jobs
- `POST /api/ai/analyze-candidate` - AI analysis

#### 8.3 Database Access

**PostgreSQL:**
- Host: `localhost`
- Port: `5432`
- Database: `scoutly`
- User: `postgres`
- Password: `postgres123`

**Using TablePlus/DBeaver/pgAdmin:**
1. Create new connection
2. Enter above credentials
3. Connect and browse data

---

## 🔧 Common Commands

### Starting & Stopping

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop and remove everything (including volumes/data)
docker-compose down -v
```

### Viewing Logs

```bash
# All logs
docker-compose logs

# Follow logs (live)
docker-compose logs -f

# Specific service
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres

# Last 100 lines
docker-compose logs --tail=100
```

### Restarting Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Rebuilding After Changes

```bash
# Rebuild and restart
docker-compose up -d --build

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

### Executing Commands

```bash
# Access backend shell
docker-compose exec backend sh

# Access database
docker-compose exec postgres psql -U postgres -d scoutly

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Generate Prisma client
docker-compose exec backend npx prisma generate
```

### Checking Status

```bash
# Container status
docker-compose ps

# Resource usage
docker stats

# Inspect specific container
docker inspect scoutly-backend
```

---

## 🐛 Troubleshooting

### Problem: Containers won't start

**Solution:**
```bash
# Check logs
docker-compose logs

# Remove and recreate
docker-compose down
docker-compose up -d
```

### Problem: Port already in use

**Error:** `Bind for 0.0.0.0:3000 failed: port is already allocated`

**Solution:**
```bash
# Find what's using the port
lsof -i :3000
lsof -i :3001
lsof -i :5432

# Kill the process or change ports in docker-compose.yml
```

**Change ports in docker-compose.yml:**
```yaml
services:
  backend:
    ports:
      - "3005:3000"  # Use port 3005 instead
  frontend:
    ports:
      - "8080:80"    # Use port 8080 instead
```

### Problem: Database connection failed

**Solution:**
```bash
# Check if postgres is healthy
docker-compose ps

# Restart postgres
docker-compose restart postgres

# Check postgres logs
docker-compose logs postgres
```

### Problem: Frontend shows connection error

**Solution:**

1. Check if backend is running:
   ```bash
   curl http://localhost:3000/health
   ```

2. Check CORS configuration in backend

3. Rebuild frontend with correct API URL:
   ```bash
   docker-compose build frontend
   docker-compose up -d frontend
   ```

### Problem: "Error: P1001: Can't reach database"

**Solution:**
```bash
# Wait for postgres to be fully ready
docker-compose logs postgres | grep "ready to accept connections"

# If not ready, restart:
docker-compose restart postgres backend
```

### Problem: Out of disk space

**Solution:**
```bash
# Remove unused images and containers
docker system prune -a

# Remove volumes (WARNING: deletes data)
docker volume prune
```

### Problem: Build fails with "network timeout"

**Solution:**
```bash
# Retry the build
docker-compose build --no-cache

# Or build services separately
docker-compose build backend
docker-compose build frontend
```

### Problem: Permission denied errors

**Solution:**
```bash
# On Linux, add user to docker group
sudo usermod -aG docker $USER

# Log out and back in, or:
newgrp docker
```

---

## 🔄 Updating the Application

### Update Code

```bash
# Pull latest code
git pull

# Rebuild images
docker-compose build

# Restart with new images
docker-compose up -d
```

### Update Dependencies

```bash
# Backend
docker-compose exec backend npm install
docker-compose restart backend

# Frontend
docker-compose build frontend --no-cache
docker-compose up -d frontend
```

### Update Database Schema

```bash
# Create new migration
docker-compose exec backend npx prisma migrate dev --name your_migration_name

# Or deploy existing migrations
docker-compose exec backend npx prisma migrate deploy
```

---

## 💾 Backup & Restore

### Backup Database

```bash
# Create backup
docker-compose exec postgres pg_dump -U postgres scoutly > backup_$(date +%Y%m%d_%H%M%S).sql

# Or with docker cp:
docker-compose exec postgres pg_dump -U postgres scoutly > /tmp/backup.sql
docker cp scoutly-postgres:/tmp/backup.sql ./backups/
```

### Restore Database

```bash
# Restore from backup
docker-compose exec -T postgres psql -U postgres scoutly < backup_20241113_123456.sql

# Or:
docker cp ./backups/backup.sql scoutly-postgres:/tmp/
docker-compose exec postgres psql -U postgres scoutly -f /tmp/backup.sql
```

### Backup Volumes

```bash
# Backup postgres volume
docker run --rm \
  -v scoutly_postgres_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres_backup.tar.gz /data

# Backup redis volume
docker run --rm \
  -v scoutly_redis_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/redis_backup.tar.gz /data
```

---

## 🔐 Security Best Practices

### 1. Change Default Passwords

Update in `.env`:
```env
POSTGRES_PASSWORD=your-secure-password-here
JWT_SECRET=use-openssl-rand-base64-32-to-generate
```

Update in `docker-compose.yml`:
```yaml
postgres:
  environment:
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
```

### 2. Use Secrets for Production

Don't commit `.env` file:
```bash
echo ".env" >> .gitignore
```

### 3. Limit Exposed Ports

Remove port mappings you don't need:
```yaml
# Only expose frontend publicly
frontend:
  ports:
    - "80:80"

# Don't expose database
postgres:
  # Remove or comment out:
  # ports:
  #   - "5432:5432"
```

### 4. Use Docker Secrets (Production)

For production deployments:
```yaml
secrets:
  jwt_secret:
    external: true
services:
  backend:
    secrets:
      - jwt_secret
```

---

## 📊 Monitoring

### View Resource Usage

```bash
# Real-time stats
docker stats

# Specific container
docker stats scoutly-backend
```

### Check Logs

```bash
# All logs
docker-compose logs -f

# Errors only
docker-compose logs | grep -i error

# Search logs
docker-compose logs backend | grep "API"
```

### Health Checks

```bash
# Backend health
curl http://localhost:3000/health

# Frontend health
curl http://localhost:3001/health

# Database health
docker-compose exec postgres pg_isready -U postgres
```

---

## 🌐 Production Deployment

### For Production Use:

1. **Use Environment-Specific Configs:**
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
   ```

2. **Enable HTTPS:**
   - Use reverse proxy (Nginx, Traefik)
   - Add SSL certificates
   - Update CORS_ORIGIN

3. **Scale Services:**
   ```bash
   docker-compose up -d --scale backend=3
   ```

4. **Use Docker Swarm or Kubernetes:**
   - For high availability
   - Auto-scaling
   - Load balancing

5. **Set Up Monitoring:**
   - Prometheus + Grafana
   - ELK Stack for logs
   - Sentry for error tracking

---

## 🧹 Cleanup

### Remove Everything

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (deletes data!)
docker-compose down -v

# Remove images
docker rmi scoutly-backend scoutly-frontend

# Clean up system
docker system prune -a --volumes
```

### Remove Specific Service

```bash
# Stop and remove backend
docker-compose stop backend
docker-compose rm backend

# Rebuild and restart
docker-compose build backend
docker-compose up -d backend
```

---

## 📞 Support & Resources

### Useful Links

- **Docker Docs**: https://docs.docker.com/
- **Docker Compose**: https://docs.docker.com/compose/
- **Prisma**: https://www.prisma.io/docs
- **OpenAI API**: https://platform.openai.com/docs

### Check Docker Installation

```bash
docker version
docker-compose version
docker info
```

### Get Help

```bash
# Docker Compose help
docker-compose --help

# Service-specific logs
docker-compose logs --help
```

---

## ✅ Success Checklist

After setup, verify:

- [ ] All containers running: `docker-compose ps`
- [ ] Backend healthy: `curl http://localhost:3000/health`
- [ ] Frontend accessible: `http://localhost:3001`
- [ ] Can login to application
- [ ] Database connected
- [ ] Can create candidates
- [ ] AI features work (if OpenAI key provided)

---

## 🎉 You're Done!

Your Scoutly ATS is now running in Docker!

**Access your application:**
- Frontend: http://localhost:3001
- Backend: http://localhost:3000
- Database: localhost:5432

**Next Steps:**
1. Create your first job posting
2. Add candidates
3. Try AI candidate analysis
4. Explore all features

**Need help?** Check the troubleshooting section or logs:
```bash
docker-compose logs -f
```

Happy recruiting! 🚀

