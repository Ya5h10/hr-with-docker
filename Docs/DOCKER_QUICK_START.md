# 🐳 Docker Quick Start - 2 Minutes

## Prerequisites
- Docker Desktop installed and running

## Steps

### 1. Get OpenAI API Key
Go to https://platform.openai.com/ and get your API key

### 2. Create .env File
```bash
cd /Users/apple/Documents/Hiring/Here_we_go_again

# Create .env file
cat > .env << 'EOF'
JWT_SECRET=change-this-to-a-random-string-at-least-32-characters-long
OPENAI_API_KEY=sk-proj-your-actual-key-here
EOF
```

**Edit the .env file and add your real OpenAI key!**

### 3. Start Everything
```bash
# Build images (first time only, ~5 minutes)
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps
```

### 4. Access Application

Wait 30 seconds, then open:
- **Frontend**: http://localhost:3001
- **Backend**: http://localhost:3000

**Login:**
- Email: `admin@scoutly.com`
- Password: `Admin@123`

## Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop everything
docker-compose down

# Restart
docker-compose restart

# Rebuild after changes
docker-compose up -d --build
```

## Troubleshooting

**Port already in use?**
```bash
# Change ports in docker-compose.yml
# backend: ports: "3005:3000"
# frontend: ports: "8080:80"
```

**Not working?**
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Restart everything
docker-compose down
docker-compose up -d
```

## That's It! 🎉

Your Scoutly ATS is running in Docker!

For detailed guide, see: **DOCKER_SETUP_GUIDE.md**

