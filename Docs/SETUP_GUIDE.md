# 🚀 Scoutly ATS - Complete Setup Guide

## Prerequisites

- Node.js 20+ installed
- PostgreSQL database running
- OpenAI API account (required for AI features)
- npm or yarn package manager

## Quick Start (5 Minutes)

### 1. Clone and Install

```bash
# Backend
cd scoutly-backend
npm install

# Frontend  
cd ../scoutly-frontend
npm install
```

### 2. Configure Backend Environment

Create `scoutly-backend/.env` file:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/scoutly"

# Authentication
JWT_SECRET=your-random-secret-key-at-least-32-characters-long
JWT_EXPIRES_IN=7d

# Server
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# REQUIRED: OpenAI (Core AI Features)
OPENAI_API_KEY=sk-proj-your-actual-openai-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

**Get OpenAI API Key:**
1. Go to https://platform.openai.com/
2. Sign up/Login
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy and paste above

### 3. Configure Frontend Environment

Create `scoutly-frontend/.env` file:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
VITE_ENV=development
```

### 4. Setup Database

```bash
cd scoutly-backend

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed with demo data
npx prisma db seed
```

### 5. Start Development Servers

```bash
# Terminal 1 - Backend
cd scoutly-backend
npm run dev

# Terminal 2 - Frontend
cd scoutly-frontend
npm run dev
```

**Access the app:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 🎯 Essential Features Working Now

With just **OpenAI API key**, you get:

✅ AI-powered candidate analysis
✅ Resume parsing (PDF, Word)
✅ Semantic candidate search
✅ Match score calculations
✅ Interview question generation
✅ Email content generation
✅ Salary predictions
✅ Skill extraction
✅ Call transcript analysis

## 📧 Optional: Add Email Service

### Option 1: SendGrid (Recommended)

1. Sign up at https://sendgrid.com/
2. Create API key
3. Verify sender email
4. Add to `.env`:

```env
SENDGRID_API_KEY=SG.your-actual-key-here
SENDGRID_FROM_EMAIL=noreply@yourcompany.com
```

### Option 2: Resend (Alternative)

1. Sign up at https://resend.com/
2. Create API key
3. Add to `.env`:

```env
RESEND_API_KEY=re_your-actual-key-here
SENDGRID_FROM_EMAIL=noreply@yourcompany.com
```

## 📞 Optional: Add AI Calling

### Vapi Setup

1. Sign up at https://vapi.ai/
2. Get API key from dashboard
3. Add to `.env`:

```env
VAPI_API_KEY=your-vapi-key
VAPI_WEBHOOK_SECRET=your-webhook-secret
```

Now you can:
- Make real AI phone calls
- Get call transcripts
- Analyze conversations
- Automated outreach

## 👥 Optional: Add Candidate Sourcing

### GitHub API

1. Go to https://github.com/settings/tokens
2. Generate personal access token
3. Select scopes: `read:user`, `user:email`
4. Add to `.env`:

```env
GITHUB_ACCESS_TOKEN=ghp_your-token-here
```

### Stack Overflow API

1. Register app at https://stackapps.com/
2. Get API key
3. Add to `.env`:

```env
STACKOVERFLOW_API_KEY=your-key-here
```

## 💳 Optional: Add Payment Processing

### Stripe Setup

1. Sign up at https://stripe.com/
2. Get test API keys
3. Add to backend `.env`:

```env
STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

4. Add to frontend `.env`:

```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-key
```

## 🗄️ Optional: Add Cloud Storage

### AWS S3 Setup

```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=scoutly-documents
```

## 📊 Complete Environment Files

### Backend `.env` (Full Version)

```env
# === REQUIRED ===
DATABASE_URL="postgresql://postgres:password@localhost:5432/scoutly"
JWT_SECRET=your-secret-key-min-32-characters
PORT=3000
CORS_ORIGIN=http://localhost:5173

# OpenAI (REQUIRED for AI features)
OPENAI_API_KEY=sk-proj-xxxxx
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# === OPTIONAL (Add as needed) ===

# Email (Pick one)
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@yourcompany.com

# AI Calling
VAPI_API_KEY=xxxxx
VAPI_WEBHOOK_SECRET=xxxxx

# Candidate Sourcing
GITHUB_ACCESS_TOKEN=ghp_xxxxx
STACKOVERFLOW_API_KEY=xxxxx

# Payments
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Cloud Storage
AWS_ACCESS_KEY_ID=xxxxx
AWS_SECRET_ACCESS_KEY=xxxxx
AWS_REGION=us-east-1
AWS_S3_BUCKET=scoutly-docs

# SMS/WhatsApp
TWILIO_ACCOUNT_SID=xxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_PHONE_NUMBER=+1234567890
```

### Frontend `.env` (Full Version)

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
VITE_ENV=development

# Optional
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
VITE_GA_TRACKING_ID=G-XXXXXXXXXX
VITE_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

## 🧪 Testing the Setup

### 1. Test Backend API

```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

### 2. Test Frontend

Open http://localhost:5173 in browser

### 3. Test AI Features

After logging in, try:
- Upload a resume (PDF/Word)
- Search candidates with natural language
- View AI insights on candidate profiles
- Generate interview questions

### 4. Check Logs

Backend should show:
```
🚀 Scoutly Backend running on port 3000
📍 Health check: http://localhost:3000/health
🌐 CORS enabled for: http://localhost:5173
⚡ WebSocket server ready
```

## 🐛 Troubleshooting

### OpenAI API Key Not Working

```bash
# Test your key directly
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_KEY"
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
psql -U postgres -l

# Test connection
psql $DATABASE_URL
```

### Port Already in Use

```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change PORT in .env
PORT=3001
```

### CORS Errors

Make sure backend `.env` has:
```env
CORS_ORIGIN=http://localhost:5173
```

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📝 Default Credentials

After seeding database:

**Super Admin:**
- Email: admin@scoutly.com
- Password: Admin@123

**Consultancy Admin:**
- Email: recruiter@techcorp.com
- Password: Recruiter@123

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to strong random string
- [ ] Use production database
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Add rate limiting
- [ ] Configure CORS properly
- [ ] Enable Sentry error tracking
- [ ] Set up database backups
- [ ] Use environment-specific API keys
- [ ] Enable OpenAI usage limits

## 📚 Additional Resources

- **OpenAI Documentation**: https://platform.openai.com/docs
- **Vapi Documentation**: https://docs.vapi.ai/
- **SendGrid Documentation**: https://docs.sendgrid.com/
- **Prisma Documentation**: https://www.prisma.io/docs
- **GitHub API**: https://docs.github.com/en/rest

## 💰 Estimated Costs (Monthly)

**Minimal Setup (OpenAI only):**
- Small team: $20-50/month
- Medium team: $100-200/month

**With AI Calling (Vapi):**
- Add $50-300/month depending on call volume

**With Email (SendGrid):**
- Free tier: 100 emails/day
- Paid: $15+/month

**Total for full features:**
- Small team: ~$100-150/month
- Medium team: ~$300-500/month
- Enterprise: Custom pricing

## 🎉 You're Ready!

Your Scoutly ATS is now configured with:
- ✅ Real AI analysis (OpenAI GPT-4)
- ✅ Resume parsing
- ✅ Semantic search
- ✅ Match scoring
- ✅ All core features

Add optional services as your needs grow!

## 🆘 Need Help?

Check the documentation files:
- `ENV_VARIABLES_REQUIRED.md` - All env variables explained
- `REAL_AI_FEATURES_IMPLEMENTED.md` - AI features details
- `AI_FEATURES_IMPLEMENTED.md` - Feature overview

Happy recruiting! 🚀

