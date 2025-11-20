# Vapi AI Calling - Complete Setup Guide

## 🎯 Overview

Your app already has Vapi integration built in! This guide will walk you through setting it up step by step.

## 📋 Prerequisites

- Vapi account (sign up at https://vapi.ai/)
- OpenAI API key (for transcript analysis)
- Your application running (backend + frontend)

---

## Step 1: Get Your Vapi API Key

1. **Sign up/Login to Vapi:**
   - Go to https://vapi.ai/
   - Create an account or log in

2. **Get Your API Key:**
   - Navigate to Settings → API Keys
   - Copy your API key
   - It should look like: `sk-xxxxx...`

3. **Get a Phone Number (Optional but Recommended):**
   - In Vapi dashboard, go to Phone Numbers
   - Purchase or use a free number for testing
   - Copy the phone number (E.164 format: +1234567890)

---

## Step 2: Create Your Vapi Assistant

1. **Go to Assistants in Vapi Dashboard:**
   - Click "Assistants" in the sidebar
   - Click "Create Assistant"

2. **Basic Configuration:**
   - **Name**: "Scoutly Recruiter" (or any name)
   - **Voice**: Choose a voice (e.g., "Sarah", "Michael")
   - **Model**: Choose GPT model (e.g., "gpt-4", "gpt-3.5-turbo")
   - **First Message**: See template below
   - **System Prompt**: See template below

3. **Copy the Assistant ID:**
   - After creating, copy the Assistant ID
   - It will be used in your environment variables

---

## Step 3: Configure Assistant Script

### System Prompt Template

```
You are a professional recruiter calling candidates on behalf of {{company_name}}.

Your goal is to:
1. Introduce the {{job_title}} opportunity
2. Assess the candidate's interest and fit for the role
3. Answer questions about the position, company, and benefits
4. Schedule next steps if the candidate is interested

Key Information:
- Company: {{company_name}} ({{company_domain}})
- Position: {{job_title}}
- Location: {{job_location}} - {{work_location}}
- Type: {{work_type}}
- Experience Level: {{experience_level}}
- Salary: {{salary_range}}

Job Requirements: {{key_requirements}}
Required Skills: {{required_skills}}
Preferred Skills: {{preferred_skills}}

Key Responsibilities:
{{job_responsibilities}}

Benefits: {{job_benefits}}

Candidate Information:
- Name: {{candidate_name}}
- Current Role: {{candidate_current_role}}
- Location: {{candidate_location}}
- Experience: {{candidate_experience_years}}

Be professional, friendly, and concise. Keep the call under 10 minutes unless the candidate is highly engaged. Ask about their interest, answer questions, and schedule next steps if appropriate.
```

### First Message Template

```
Hi {{candidate_name}}, this is [Your Name] calling from {{company_name}}.

I'm reaching out because we have an exciting {{job_title}} opportunity that aligns well with your experience as a {{candidate_current_role}}.

The role is {{work_location}} and offers {{salary_range}}. We're looking for someone with experience in {{key_requirements}}.

Do you have a few minutes to discuss this opportunity?
```

### Available Variables

All these variables are automatically populated by the backend:

**Candidate:**
- `{{candidate_name}}`
- `{{candidate_current_role}}`
- `{{candidate_location}}`
- `{{candidate_experience_years}}`

**Company:**
- `{{company_name}}`
- `{{company_profile}}`
- `{{company_domain}}`

**Job:**
- `{{job_title}}`
- `{{job_description}}`
- `{{job_location}}`
- `{{work_location}}`
- `{{work_type}}`
- `{{experience_level}}`
- `{{key_requirements}}`
- `{{required_skills}}`
- `{{preferred_skills}}`
- `{{job_responsibilities}}`
- `{{job_benefits}}`
- `{{salary_range}}`

---

## Step 4: Set Up Webhook

1. **Get Your Webhook URL:**
   - Production: `https://your-domain.com/api/webhooks/vapi`
   - Development: Use ngrok (see below)

2. **Configure in Vapi Dashboard:**
   - Go to Settings → Webhooks
   - Add webhook URL: `https://your-domain.com/api/webhooks/vapi`
   - Set webhook secret (optional but recommended)
   - Copy the secret for your environment variables

3. **For Local Development (ngrok):**
   ```bash
   # Install ngrok
   npm install -g ngrok
   
   # Start your backend
   cd scoutly-backend
   npm run dev
   
   # In another terminal, expose port 3000
   ngrok http 3000
   
   # Use the ngrok URL in Vapi webhook settings:
   # https://xxxxx.ngrok.io/api/webhooks/vapi
   ```

---

## Step 5: Set Environment Variables

Add these to your `.env` file (or environment):

```env
# Vapi Configuration (REQUIRED)
VAPI_API_KEY=sk-your-vapi-api-key-here
VAPI_ASSISTANT_ID=your-assistant-id-from-vapi-dashboard
VAPI_WEBHOOK_SECRET=your-webhook-secret-optional
VAPI_PHONE_NUMBER=+1234567890  # Optional: Your Vapi phone number

# OpenAI Configuration (REQUIRED for transcript analysis)
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

### For Docker Deployment:

Update `docker-compose.prod.yml`:

```yaml
environment:
  VAPI_API_KEY: ${VAPI_API_KEY}
  VAPI_ASSISTANT_ID: ${VAPI_ASSISTANT_ID}
  VAPI_WEBHOOK_SECRET: ${VAPI_WEBHOOK_SECRET}
  VAPI_PHONE_NUMBER: ${VAPI_PHONE_NUMBER}
  OPENAI_API_KEY: ${OPENAI_API_KEY}
  OPENAI_MODEL: ${OPENAI_MODEL:-gpt-4-turbo-preview}
```

---

## Step 6: Verify Database Schema

The database should already have the Vapi fields. If not, check:

```bash
cd scoutly-backend
npx prisma migrate status
```

If migration is missing, it should already be in your migrations folder. The `AICall` model should have:
- `vapiCallId` (String?, unique)
- `recordingUrl` (String?)

---

## Step 7: Test the Integration

### 1. Create a Test Candidate

Make sure you have:
- A candidate with a valid phone number (E.164 format: +1234567890)
- A job associated with the candidate

### 2. Schedule an AI Call

Via API or UI:
```bash
POST /api/schedule/jobs/:jobId/ai-calls/invite
{
  "candidateId": "candidate-uuid",
  "scheduledAt": "2024-01-01T12:00:00Z"
}
```

### 3. Initiate the Call

```bash
POST /api/ai-calls/:callId/initiate
```

### 4. Monitor the Call

- Check backend logs for call status
- Vapi dashboard shows call in progress
- Webhook will be called when call completes

### 5. View Results

After call completes:
- Go to Job Detail → AI Calls tab
- You'll see:
  - Call transcript
  - AI scores (0-100)
  - Categorical ratings (EXCELLENT, STRONG, AVERAGE, IMPROVEMENT)
  - Communication, Alignment, Engagement scores
  - Recording URL (if available)

---

## Step 8: Verify Everything Works

### Checklist:

- [ ] VAPI_API_KEY set in environment
- [ ] VAPI_ASSISTANT_ID set in environment
- [ ] VAPI_WEBHOOK_SECRET set (optional)
- [ ] OPENAI_API_KEY set for analysis
- [ ] Assistant created in Vapi dashboard
- [ ] Assistant script uses variables ({{variable_name}})
- [ ] Webhook URL configured in Vapi dashboard
- [ ] Database migration applied
- [ ] Test call initiated successfully
- [ ] Webhook received and processed
- [ ] Transcript analyzed and stored
- [ ] Scores displayed in frontend

---

## 🐛 Troubleshooting

### Issue: "Vapi assistant not configured"
**Solution:** Set `VAPI_ASSISTANT_ID` in your environment variables

### Issue: "Invalid phone number format"
**Solution:** Use E.164 format: `+1234567890` (include country code)

### Issue: Webhook not received
**Solutions:**
- Check webhook URL is correct in Vapi dashboard
- For local dev, use ngrok
- Check backend logs for webhook attempts
- Verify webhook secret matches (if set)

### Issue: Call not initiating
**Solutions:**
- Check VAPI_API_KEY is valid
- Verify candidate has phone number
- Check call status (must be SCHEDULED)
- Look at backend error logs

### Issue: Transcript not analyzed
**Solutions:**
- Check OPENAI_API_KEY is set
- Verify transcript length (min 50 chars)
- Check OpenAI API quota/limits
- Look at backend logs for analysis errors

---

## 📊 How It Works

1. **User initiates call** → Backend builds variables from job/candidate data
2. **Backend calls Vapi API** → Sends call request with dynamic variables
3. **Vapi makes phone call** → Uses your assistant with populated variables
4. **Call completes** → Vapi sends webhook to your backend
5. **Backend processes webhook** → Fetches transcript from Vapi
6. **OpenAI analyzes transcript** → Generates scores and ratings
7. **Results stored** → All data saved to database
8. **Frontend updates** → Real-time UI update via Socket.IO

---

## 🎉 You're All Set!

Once configured, you can:
- Schedule AI calls from the UI
- Initiate calls with one click
- View transcripts and recordings
- See AI-generated scores and ratings
- Make data-driven hiring decisions

---

## 📚 Additional Resources

- **Vapi Documentation**: https://docs.vapi.ai/
- **Vapi Dashboard**: https://dashboard.vapi.ai/
- **Your Implementation Guide**: `Docs/AI_CALLING_COMPLETE_GUIDE.md`

---

## 💡 Pro Tips

1. **Test with a real number first** - Use your own phone to test
2. **Monitor costs** - Vapi charges per minute (~$0.10-0.15/min)
3. **Refine your assistant script** - Test and iterate based on results
4. **Use webhook secret** - For production, always set a webhook secret
5. **Check logs regularly** - Monitor for errors or issues

---

**Need Help?** Check the logs in:
- Backend: `scoutly-backend/backend.log` or Docker logs
- Vapi Dashboard: Call logs and webhook delivery status

