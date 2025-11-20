# 🐳 Scoutly ATS - Docker Deployment

Run the entire Scoutly ATS platform with one command using Docker.

---

## 🎯 What You Get

This Docker setup includes:

- ✅ **Frontend** - React SPA served by Nginx
- ✅ **Backend** - Node.js/Express API
- ✅ **PostgreSQL** - Database with automatic migrations
- ✅ **Redis** - Caching and session storage
- ✅ **Socket.IO** - Real-time updates
- ✅ **Health Checks** - Automatic service monitoring
- ✅ **Data Persistence** - Volumes for database and uploads

---

## ⚡ Quick Start

### 1. Install Docker

Download and install Docker Desktop:
- **Mac**: https://www.docker.com/products/docker-desktop
- **Windows**: https://www.docker.com/products/docker-desktop
- **Linux**: Follow Docker Engine installation for your distro

### 2. Get OpenAI API Key

1. Go to https://platform.openai.com/
2. Create account or sign in
3. Navigate to API Keys
4. Create new secret key
5. Copy the key (starts with `sk-proj-...`)

### 3. Run the Start Script

```bash
cd /Users/apple/Documents/Hiring/Here_we_go_again

# Make scripts executable (first time only)
chmod +x docker-start.sh docker-stop.sh docker-logs.sh docker-test.sh

# Start everything
./docker-start.sh
```

The script will:
- ✅ Check if Docker is running
- ✅ Create .env file if missing
- ✅ Prompt for your OpenAI API key
- ✅ Build Docker images
- ✅ Start all services
- ✅ Wait for services to be ready
- ✅ Show you access URLs

### 4. Access the Application

- **Frontend**: http://localhost:3001
- **Backend**: http://localhost:3000

**Default Login:**
- Email: `admin@scoutly.com`
- Password: `Admin@123`

---

## 📝 Manual Setup

If you prefer manual control:

### Step 1: Create .env File

```bash
# Copy example file
cp env.docker.example .env

# Edit and add your API keys
nano .env
```

Required variables:
```env
JWT_SECRET=your-32-character-secret-key
OPENAI_API_KEY=sk-proj-your-key-here
```

### Step 2: Build Images

```bash
docker-compose build
```

### Step 3: Start Services

```bash
docker-compose up -d
```

### Step 4: Check Status

```bash
docker-compose ps
```

All services should show "Up" status.

---

## 🛠 Helper Scripts

### Start Everything
```bash
./docker-start.sh
```
- Checks prerequisites
- Builds images
- Starts services
- Waits for health checks
- Shows access URLs

### Stop Everything
```bash
./docker-stop.sh
```
- Stops all containers
- Optionally removes data volumes
- Preserves data by default

### View Logs
```bash
./docker-logs.sh
```
Interactive menu to view:
- All service logs
- Backend only
- Frontend only
- Database only
- Redis only

### Test Deployment
```bash
./docker-test.sh
```
Runs automated tests:
- ✅ Service health checks
- ✅ API endpoint tests
- ✅ Database connectivity
- ✅ Redis connectivity
- ✅ CORS configuration
- ✅ Authentication endpoints

---

## 📊 Service Details

### Frontend (Port 3001)

**Technology:** React + Vite + Nginx  
**Container:** `scoutly-frontend`  
**URL:** http://localhost:3001

Features:
- Production-optimized build
- Nginx reverse proxy
- Gzip compression
- Client-side routing support
- Static asset caching

### Backend (Port 3000)

**Technology:** Node.js + Express + TypeScript  
**Container:** `scoutly-backend`  
**URL:** http://localhost:3000

Features:
- RESTful API
- Socket.IO for real-time updates
- JWT authentication
- Automatic Prisma migrations
- Health check endpoint

### PostgreSQL (Port 5432)

**Container:** `scoutly-postgres`  
**Database:** `scoutly`  
**User:** `postgres`  
**Password:** `postgres123`

Features:
- Persistent volume storage
- Automatic health checks
- Migration on startup

### Redis (Port 6379)

**Container:** `scoutly-redis`  
**Optional:** Yes (for caching)

Features:
- Session storage
- Cache layer
- Real-time data

---

## 🔧 Common Commands

### View All Logs
```bash
docker-compose logs -f
```

### View Specific Service Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services
```bash
docker-compose stop
```

### Remove Everything (including data)
```bash
docker-compose down -v
```

### Rebuild After Code Changes
```bash
docker-compose up -d --build
```

### Execute Commands in Container
```bash
# Backend shell
docker-compose exec backend sh

# Database shell
docker-compose exec postgres psql -U postgres -d scoutly

# Run migrations
docker-compose exec backend npx prisma migrate deploy
```

### Check Resource Usage
```bash
docker stats
```

---

## 🐛 Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Remove and recreate
docker-compose down
docker-compose up -d
```

### Port Already in Use

**Error:** `port is already allocated`

**Solution 1:** Kill process using the port
```bash
# Find process
lsof -i :3000
lsof -i :3001

# Kill it
kill -9 <PID>
```

**Solution 2:** Change ports in `docker-compose.yml`
```yaml
backend:
  ports:
    - "3005:3000"  # Use different external port
```

### Database Connection Failed

```bash
# Check if postgres is healthy
docker-compose ps postgres

# Restart database
docker-compose restart postgres

# View postgres logs
docker-compose logs postgres
```

### Frontend Shows API Error

1. Check backend is running:
   ```bash
   curl http://localhost:3000/health
   ```

2. Check browser console for CORS errors

3. Verify environment variables in frontend

### Migrations Not Running

```bash
# Run migrations manually
docker-compose exec backend npx prisma migrate deploy

# Check migration status
docker-compose exec backend npx prisma migrate status
```

### Out of Disk Space

```bash
# Remove unused images/containers
docker system prune -a

# Remove volumes (WARNING: deletes data)
docker volume prune
```

---

## 📦 Volumes

Docker volumes persist data between container restarts:

### postgres_data
- **Location:** Docker managed volume
- **Contains:** PostgreSQL database files
- **Backup:** `docker run --rm -v scoutly_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data`

### redis_data
- **Location:** Docker managed volume
- **Contains:** Redis cache data
- **Optional:** Can be removed without data loss

### uploads
- **Location:** `./scoutly-backend/uploads`
- **Contains:** Uploaded files (resumes, documents)
- **Backup:** Regular filesystem backup

---

## 🔐 Security for Production

### Change Default Passwords

Edit `.env`:
```env
POSTGRES_PASSWORD=your-secure-password
JWT_SECRET=use-openssl-rand-base64-32
```

Update `docker-compose.yml`:
```yaml
postgres:
  environment:
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
```

### Don't Expose Ports Publicly

Remove port mappings for internal services:
```yaml
postgres:
  # ports:
  #   - "5432:5432"  # Comment out - don't expose
```

### Use Docker Secrets

For production:
```yaml
secrets:
  jwt_secret:
    external: true
services:
  backend:
    secrets:
      - jwt_secret
```

### Enable HTTPS

Use a reverse proxy (Traefik, Nginx) with SSL certificates.

---

## 🚀 Production Deployment

### Use Production Compose File

Create `docker-compose.prod.yml`:
```yaml
version: '3.8'
services:
  backend:
    environment:
      NODE_ENV: production
  frontend:
    build:
      args:
        - VITE_API_URL=https://api.yourdomain.com
```

Start with:
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Scale Services

```bash
docker-compose up -d --scale backend=3
```

### Health Monitoring

All services have health checks:
- Backend: `/health` endpoint
- Frontend: Nginx status
- PostgreSQL: `pg_isready`
- Redis: `redis-cli ping`

### Backup Strategy

**Automated backups:**
```bash
# Add to crontab
0 2 * * * cd /path/to/project && docker-compose exec postgres pg_dump -U postgres scoutly > backups/backup_$(date +\%Y\%m\%d).sql
```

---

## 📈 Monitoring

### View Container Stats

```bash
docker stats
```

### Check Service Health

```bash
# All services
docker-compose ps

# Specific health check
docker inspect --format='{{.State.Health.Status}}' scoutly-backend
```

### Access Logs

```bash
# Real-time logs
docker-compose logs -f --tail=100

# Save logs to file
docker-compose logs > logs.txt
```

---

## 🔄 Updates & Maintenance

### Update Application

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build

# Run new migrations
docker-compose exec backend npx prisma migrate deploy
```

### Update Dependencies

```bash
# Update backend
docker-compose exec backend npm update

# Rebuild image
docker-compose build backend --no-cache
docker-compose up -d backend
```

### Database Maintenance

```bash
# Vacuum database
docker-compose exec postgres psql -U postgres -d scoutly -c "VACUUM ANALYZE;"

# Check database size
docker-compose exec postgres psql -U postgres -d scoutly -c "SELECT pg_size_pretty(pg_database_size('scoutly'));"
```

---

## 📖 Additional Resources

- **Docker Documentation**: https://docs.docker.com/
- **Docker Compose**: https://docs.docker.com/compose/
- **Prisma Migrations**: https://www.prisma.io/docs/concepts/components/prisma-migrate
- **Nginx Configuration**: https://nginx.org/en/docs/

---

## ✅ Success Checklist

After deployment, verify:

- [ ] All containers show "Up" status: `docker-compose ps`
- [ ] Backend health check passes: `curl http://localhost:3000/health`
- [ ] Frontend loads: Open http://localhost:3001
- [ ] Can login to application
- [ ] Database has tables: `docker-compose exec postgres psql -U postgres -d scoutly -c "\dt"`
- [ ] Redis is responding: `docker-compose exec redis redis-cli ping`
- [ ] AI features work (if OpenAI key provided)

---

## 🆘 Need Help?

### Check Logs
```bash
./docker-logs.sh
```

### Run Tests
```bash
./docker-test.sh
```

### View Full Guide
See **DOCKER_SETUP_GUIDE.md** for detailed step-by-step instructions.

### Common Issues

1. **Port conflicts** - Change ports in docker-compose.yml
2. **Out of memory** - Increase Docker Desktop memory limit
3. **Database errors** - Check postgres logs and run migrations
4. **CORS errors** - Verify CORS_ORIGIN in .env

---

## 🎉 You're All Set!

Your Scoutly ATS is now running in Docker containers!

**Access your application:**
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000

**Useful commands:**
- Start: `./docker-start.sh`
- Stop: `./docker-stop.sh`
- Logs: `./docker-logs.sh`
- Test: `./docker-test.sh`

**Next steps:**
1. Log in with admin credentials
2. Create your first job posting
3. Add candidates
4. Explore AI features

Happy recruiting! 🚀

