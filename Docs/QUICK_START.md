# ⚡ Quick Start - Scoutly ATS with Real AI

## 🎯 Get Running in 5 Minutes

### Step 1: Install Dependencies

```bash
# Backend
cd scoutly-backend
npm install

# Frontend
cd ../scoutly-frontend
npm install
```

### Step 2: Get OpenAI API Key

1. Go to https://platform.openai.com/
2. Sign up/Login
3. Click "API Keys" → "Create new secret key"
4. Copy the key (starts with `sk-proj-...`)

### Step 3: Configure Backend

Create `scoutly-backend/.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/scoutly"
JWT_SECRET=change-this-to-a-random-string-at-least-32-characters
PORT=3000
CORS_ORIGIN=http://localhost:5173

# PASTE YOUR OPENAI KEY HERE
OPENAI_API_KEY=sk-proj-YOUR-KEY-HERE
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

### Step 4: Configure Frontend

Create `scoutly-frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### Step 5: Setup Database

```bash
cd scoutly-backend
npx prisma generate
npx prisma migrate dev
```

### Step 6: Start Everything

```bash
# Terminal 1 - Backend
cd scoutly-backend
npm run dev

# Terminal 2 - Frontend
cd ../scoutly-frontend
npm run dev
```

### Step 7: Access the App

Open **http://localhost:5173**

**Default Login:**
- Email: `admin@scoutly.com`
- Password: `Admin@123`

## ✨ What Works Now

With just OpenAI configured, you get REAL AI features:

✅ **AI Candidate Analysis** - GPT-4 powered insights
✅ **Resume Parsing** - Extract data from PDF/Word
✅ **Semantic Search** - Natural language candidate search
✅ **Match Scoring** - AI job-candidate matching
✅ **Interview Questions** - Personalized question generation
✅ **Email Generation** - AI-written recruitment emails
✅ **Salary Predictions** - Market-based estimates
✅ **Call Analysis** - Transcript sentiment analysis
✅ **Skill Extraction** - NLP-based skill detection

## 🎊 That's It!

You now have a fully functional ATS with REAL AI features powered by OpenAI GPT-4!

## 🔌 Add More Features (Optional)

### Email Sending (SendGrid)

```env
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=noreply@yourcompany.com
```
Get key: https://sendgrid.com/

### AI Calling (Vapi)

```env
VAPI_API_KEY=your-vapi-key
```
Get key: https://vapi.ai/

### Candidate Sourcing (GitHub)

```env
GITHUB_ACCESS_TOKEN=ghp_xxxxx
```
Get token: https://github.com/settings/tokens

## 📚 More Info

- **SETUP_GUIDE.md** - Complete setup instructions
- **ENV_VARIABLES_REQUIRED.md** - All env variables explained
- **REAL_AI_FEATURES_IMPLEMENTED.md** - AI features details

## 🐛 Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify DATABASE_URL is correct

**AI features not working?**
- Confirm OPENAI_API_KEY is set correctly
- Check OpenAI API dashboard for usage/limits

**Frontend can't connect?**
- Ensure backend is running on port 3000
- Check CORS_ORIGIN in backend .env

## 💡 Pro Tips

1. Start with just OpenAI - it powers all AI features
2. Add email service next for campaigns
3. Add calling service for automation
4. Monitor OpenAI costs in their dashboard
5. Set billing limits to avoid surprises

Happy recruiting! 🚀

