# Vapi AI Calling - Quick Start Checklist

## ✅ Step-by-Step Setup

### 1. Get Vapi Credentials (5 minutes)

- [ ] Sign up at https://vapi.ai/
- [ ] Get API Key from Settings → API Keys
- [ ] Copy API key: `VAPI_API_KEY=sk-xxxxx`

### 2. Create Assistant (10 minutes)

- [ ] Go to Vapi Dashboard → Assistants → Create
- [ ] Name: "Scoutly Recruiter"
- [ ] Choose voice and model
- [ ] Copy Assistant ID: `VAPI_ASSISTANT_ID=xxxxx`
- [ ] Add System Prompt (see template below)
- [ ] Add First Message (see template below)

### 3. Configure Webhook (5 minutes)

- [ ] Get your webhook URL:
  - Production: `https://your-domain.com/api/webhooks/vapi`
  - Local: Use ngrok: `ngrok http 3000` → `https://xxxxx.ngrok.io/api/webhooks/vapi`
- [ ] In Vapi Dashboard → Settings → Webhooks
- [ ] Add webhook URL
- [ ] Set webhook secret (optional): `VAPI_WEBHOOK_SECRET=xxxxx`

### 4. Set Environment Variables (2 minutes)

Add to `.env` or `docker-compose.prod.yml`:

```env
VAPI_API_KEY=sk-your-key-here
VAPI_ASSISTANT_ID=your-assistant-id
VAPI_WEBHOOK_SECRET=your-secret-optional
VAPI_PHONE_NUMBER=+1234567890  # Optional

OPENAI_API_KEY=sk-your-openai-key  # Required for analysis
OPENAI_MODEL=gpt-4-turbo-preview
```

### 5. Restart Your Application

```bash
# If using Docker
docker-compose -f docker-compose.prod.yml restart app

# If running locally
cd scoutly-backend
npm run dev
```

### 6. Test It! (5 minutes)

1. **Create/Schedule an AI Call:**
   - Go to Job Detail page
   - Navigate to AI Calls tab
   - Schedule a call for a candidate with phone number

2. **Initiate the Call:**
   - Click "Initiate Call" button
   - Check backend logs for status
   - Vapi dashboard shows call in progress

3. **Verify Webhook:**
   - After call completes, check:
     - Backend logs for webhook received
     - Database for transcript and scores
     - Frontend AI Calls table for results

---

## 📝 Assistant Script Templates

### System Prompt

```
You are a professional recruiter calling candidates on behalf of {{company_name}}.

Goal: Introduce the {{job_title}} opportunity and assess candidate fit.

Company: {{company_name}} ({{company_domain}})
Position: {{job_title}} at {{job_location}} - {{work_location}}
Type: {{work_type}} | Experience: {{experience_level}} | Salary: {{salary_range}}

Requirements: {{key_requirements}}
Required Skills: {{required_skills}}
Preferred Skills: {{preferred_skills}}

Responsibilities: {{job_responsibilities}}
Benefits: {{job_benefits}}

Candidate: {{candidate_name}} ({{candidate_current_role}}, {{candidate_experience_years}} experience)

Be professional, friendly, concise. Keep under 10 minutes. Assess interest and schedule next steps.
```

### First Message

```
Hi {{candidate_name}}, this is [Name] from {{company_name}}.

We have an exciting {{job_title}} opportunity that matches your experience as a {{candidate_current_role}}.

The role is {{work_location}} with {{salary_range}} and requires {{key_requirements}}.

Do you have a few minutes to discuss?
```

---

## 🔍 Quick Verification

### Check if it's working:

```bash
# 1. Check environment variables are loaded
docker exec scoutly-app env | grep VAPI

# 2. Check backend logs
docker logs scoutly-app | grep -i vapi

# 3. Test API endpoint (should not error)
curl -X POST http://localhost/api/ai-calls/test-id/initiate \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Common Issues:

| Issue | Solution |
|-------|----------|
| "Vapi assistant not configured" | Set `VAPI_ASSISTANT_ID` |
| "Invalid phone number" | Use E.164: `+1234567890` |
| Webhook not received | Check URL in Vapi dashboard |
| No transcript analysis | Check `OPENAI_API_KEY` |

---

## 🎯 What Happens After Setup

1. ✅ Calls are initiated via Vapi API
2. ✅ Dynamic variables populate assistant script
3. ✅ Calls are made to candidates
4. ✅ Webhooks update call status
5. ✅ Transcripts are analyzed by OpenAI
6. ✅ Scores and ratings are calculated
7. ✅ Results displayed in UI

---

**Full Guide**: See `VAPI_SETUP_GUIDE.md` for detailed instructions.

