# Deployment Guide - Combined Backend + Frontend

This setup combines both backend and frontend in a single Docker container, served on the same domain to avoid CORS issues.

## Architecture

- **Nginx** serves the frontend static files and proxies API requests to the backend
- **Backend** runs on port 3000 (internal)
- **Nginx** listens on port 80 (external)
- All requests go through port 80:
  - `/api/*` → proxied to backend
  - `/socket.io/*` → proxied to backend (WebSocket)
  - `/*` → served as frontend static files

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d --build

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### 2. Build Docker Image Manually

```bash
# Build the image
docker build -t scoutly-app .

# Run with docker-compose (includes postgres)
docker-compose -f docker-compose.prod.yml up -d
```

### 3. Run on EC2

1. **SSH into your EC2 instance**

2. **Install Docker and Docker Compose**
   ```bash
   sudo yum update -y
   sudo yum install docker -y
   sudo service docker start
   sudo usermod -a -G docker ec2-user
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Clone your repository**
   ```bash
   git clone <your-repo-url>
   cd <your-repo-directory>
   ```

4. **Create `.env` file** (if needed)
   ```bash
   cp env.docker.example .env
   # Edit .env with your configuration
   ```

5. **Build and start**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

6. **Access the application**
   - Open your browser to `http://<your-ec2-ip>`
   - The app will be available on port 80

## Environment Variables

Create a `.env` file in the root directory with:

```env
# Database
POSTGRES_PASSWORD=your-secure-password

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Optional: Other services
SENDGRID_API_KEY=your-sendgrid-key
VAPI_API_KEY=your-vapi-key
# ... etc
```

## Port Configuration

- **Port 80**: Main application (nginx serves frontend + proxies backend)
- **Port 5432**: PostgreSQL (only accessible from host if needed)

## CORS Configuration

Since both frontend and backend are served from the same domain, CORS is not needed. The frontend is configured to use `/api` as the base URL, which nginx proxies to the backend.

## Troubleshooting

### Check if services are running
```bash
docker-compose -f docker-compose.prod.yml ps
```

### View logs
```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f app
```

### Restart services
```bash
docker-compose -f docker-compose.prod.yml restart
```

### Rebuild after code changes
```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### Access backend logs inside container
```bash
docker exec -it scoutly-app tail -f /var/log/backend/access.log
docker exec -it scoutly-app tail -f /var/log/backend/error.log
```

### Access nginx logs
```bash
docker exec -it scoutly-app tail -f /var/log/nginx/access.log
docker exec -it scoutly-app tail -f /var/log/nginx/error.log
```

## Production Considerations

1. **Use HTTPS**: Set up SSL/TLS with Let's Encrypt or your certificate
2. **Environment Variables**: Use secrets management (AWS Secrets Manager, etc.)
3. **Database Backups**: Set up regular PostgreSQL backups
4. **Monitoring**: Add monitoring and logging (CloudWatch, etc.)
5. **Security Groups**: Configure EC2 security groups to only allow necessary ports

