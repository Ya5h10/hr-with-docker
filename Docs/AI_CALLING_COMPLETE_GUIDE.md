# AI Calling System - Complete Implementation Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture & Data Flow](#architecture--data-flow)
3. [Vapi Variables Integration](#vapi-variables-integration)
4. [Implementation Details](#implementation-details)
5. [Data Storage & Display](#data-storage--display)
6. [Critical Fixes & Edge Cases](#critical-fixes--edge-cases)
7. [Setup & Configuration](#setup--configuration)
8. [API Reference](#api-reference)
9. [Testing & Troubleshooting](#testing--troubleshooting)

---

## Overview

The AI Calling system uses **Vapi** to make AI-powered phone calls to candidates. The system uses a **single Vapi assistant** with dynamic context supplied by the backend for each call. After calls complete, transcripts are automatically analyzed using OpenAI, and comprehensive ratings and scores are calculated and stored.

### Key Features

- ✅ **Single Vapi Assistant** - One assistant ID, dynamic context per call
- ✅ **Automatic Transcript Analysis** - OpenAI analyzes every completed call
- ✅ **Comprehensive Rating System** - Multiple scores and categorical ratings
- ✅ **Real-time Updates** - Socket.IO events for live UI updates
- ✅ **Production Ready** - All edge cases handled, race conditions prevented

---

## Architecture & Data Flow

### Complete Flow Diagram

```
1. User Initiates Call
   ↓
2. Backend builds variableValues from Job/Candidate/Company data
   ↓
3. POST to Vapi with assistantOverrides.variableValues
   ↓
4. Vapi makes call using single assistant with dynamic variables
   ↓
5. Call completes → Vapi sends webhook
   ↓
6. Backend receives webhook → Fetches transcript
   ↓
7. OpenAI analyzes transcript
   ↓
8. Backend maps analysis to rating system
   ↓
9. Updates AICall record with scores
   ↓
10. Emits socket event for real-time UI update
   ↓
11. Frontend displays all data in AI Calls table
```

### Key Components

#### 1. VapiService (`scoutly-backend/src/services/vapi.service.ts`)

**Methods:**
- `makeCall()` - Initiates calls with `assistantOverrides.variableValues`
- `getCall()` - Fetches call details, transcript, and recording
- `buildAssistantVariables()` - Builds 20+ dynamic variables from database
- `createAssistant()` - Creates custom AI assistants (optional)
- `bulkCalls()` - Batch call processing

**Key Features:**
- Single assistant ID from `VAPI_ASSISTANT_ID` env variable
- Dynamic variable building from Job, Candidate, and Consultancy data
- All variables sent via `assistantOverrides.variableValues`
- 30-second timeout on all API calls

#### 2. AI Call Controller (`scoutly-backend/src/controllers/aiCall.controller.ts`)

**Endpoints:**
- `POST /api/ai-calls/:id/initiate` - Initiates a call
- `POST /api/webhooks/vapi` - Handles Vapi webhooks
- `GET /api/ai-calls` - Lists all calls
- `GET /api/ai-calls/:id` - Gets call details

**Key Functions:**
- `initiateCall()` - Builds context and triggers Vapi
- `handleVapiWebhook()` - Processes completion and runs analysis
- `mapToCategoricalRatings()` - Maps OpenAI analysis to rating system
- `calculateAIScore()` - Calculates overall score from analysis

#### 3. Database Schema

**AICall Model Fields:**
- `vapiCallId` (String?, unique) - Vapi call ID for webhook matching
- `recordingUrl` (String?) - Call recording URL
- `transcript` (JSON) - Full transcript with analysis
- `aiScore` (Int, 0-100) - Overall candidate score
- `communicationScore` (Int, 0-100) - Communication quality
- `technicalScore` (Int, 0-100) - Technical knowledge
- `enthusiasmScore` (Int, 0-100) - Enthusiasm level
- `categoricalRatings` (JSON) - COMMUNICATION, ALIGNMENT, ENGAGEMENT
- `sentiment` (String) - positive/neutral/negative/mixed
- `keyPoints` (String[]) - Extracted key points

---

## Vapi Variables Integration

### 📋 Complete Variable Reference

All variables are sent to Vapi via `assistantOverrides.variableValues` and can be used in your assistant script using `{{variable_name}}` syntax.

#### Candidate Information Variables

| Variable Name | Description | Example Value |
|--------------|-------------|---------------|
| `{{candidate_name}}` | Full name of the candidate | "John Smith" |
| `{{candidate_current_role}}` | Candidate's current job title | "Senior Software Engineer" |
| `{{candidate_location}}` | Candidate's current location | "San Francisco, CA" |
| `{{candidate_experience_years}}` | Years of professional experience | "5 years" |

#### Company Information Variables

| Variable Name | Description | Example Value |
|--------------|-------------|---------------|
| `{{company_name}}` | Name of the hiring company | "Acme Corporation" |
| `{{company_profile}}` | Company name with domain (if available) | "Acme Corporation (acme.com)" |
| `{{company_domain}}` | Company website domain | "acme.com" |

#### Job Information Variables

| Variable Name | Description | Example Value |
|--------------|-------------|---------------|
| `{{job_title}}` | Title of the position | "Backend Engineer" |
| `{{job_description}}` | Full job description (truncated to 1000 chars) | "We are looking for..." |
| `{{job_location}}` | Job location | "San Francisco, CA" |
| `{{work_location}}` | Work arrangement type | "Remote", "Onsite", or "Hybrid" |
| `{{work_type}}` | Employment type | "Full-time", "Part-time", "Contract" |
| `{{experience_level}}` | Required experience level | "ENTRY", "MID", "SENIOR", "LEAD" |
| `{{key_requirements}}` | Combined required and preferred skills | "React, TypeScript, Node.js, PostgreSQL" |
| `{{required_skills}}` | Required skills only | "React, TypeScript, Node.js" |
| `{{preferred_skills}}` | Preferred skills only | "AWS, Docker, Kubernetes" |
| `{{job_responsibilities}}` | Key job responsibilities (first 5) | "Build APIs; Design systems; Lead team..." |
| `{{job_benefits}}` | Company benefits | "Health insurance, 401k, Remote work" |
| `{{salary_range}}` | Salary range with currency | "$100,000–$120,000" or "Not disclosed" |

### 🔧 How to Use in Vapi Assistant

#### System Prompt Example

```
You are a professional recruiter calling candidates on behalf of {{company_name}}.

Your goal is to:
1. Introduce the {{job_title}} opportunity
2. Assess the candidate's interest and fit
3. Answer questions about the role, company, and benefits
4. Schedule next steps if interested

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

Be professional, friendly, and concise. Keep the call under 10 minutes unless the candidate is highly engaged.
```

#### First Message Example

```
Hi {{candidate_name}}, this is [AI Assistant] calling from {{company_name}}.

I'm reaching out because we have an exciting {{job_title}} opportunity that aligns well with your experience as a {{candidate_current_role}}.

The role is {{work_location}} and offers {{salary_range}}. We're looking for someone with {{candidate_experience_years}} of experience in {{key_requirements}}.

Do you have a few minutes to discuss this opportunity?
```

### ⚠️ Important Notes

1. **Job Description Length**: Automatically truncated to 1000 characters
2. **Salary Format**: Formatted with currency symbols (e.g., `$100,000–$120,000`)
3. **Skills Format**: Comma-separated lists
4. **Responsibilities**: Only first 5 included, separated by semicolons
5. **Dynamic Values**: All populated from database in real-time
6. **Missing Values**: Backend sends `"Not specified"` or `"Not disclosed"` for missing data

---

## Implementation Details

### Call Initiation Process

1. **Validation Checks:**
   - Call must be in `SCHEDULED` status
   - Candidate must have valid phone number (E.164 format)
   - Status transition must be valid
   - No duplicate calls in progress

2. **Variable Building:**
   - Fetches Job, Candidate, and Consultancy data
   - Builds 20+ variables using `buildAssistantVariables()`
   - Formats salary, skills, responsibilities, etc.

3. **Vapi API Call:**
   - POST to Vapi with `assistantOverrides.variableValues`
   - Stores `vapiCallId` immediately
   - Updates status to `IN_PROGRESS`

4. **Real-time Notification:**
   - Emits `ai-call:started` socket event
   - Frontend updates UI immediately

### Webhook Processing

1. **Security Verification:**
   - Checks webhook signature in headers
   - Verifies `vapiCallId` matches stored value
   - Prevents replay attacks

2. **Idempotency:**
   - Checks if call already completed
   - Prevents duplicate processing
   - Returns success if already processed

3. **Transcript Fetching:**
   - Fetches full transcript from Vapi API
   - Gets recording URL
   - Handles API failures gracefully

4. **Analysis Pipeline:**
   - Validates transcript length (min 50, max 50,000 chars)
   - Sends to OpenAI for analysis
   - Maps results to rating system
   - Stores all scores and ratings

5. **Database Update:**
   - Wrapped in transaction for safety
   - Double-checks status (prevents race conditions)
   - Stores transcript, scores, ratings, recording URL

6. **Real-time Notification:**
   - Emits `ai-call:completed` socket event
   - Frontend updates UI with new scores

### Rating System

#### Score Calculation

**Overall AI Score (0-100):**
- 40% Communication Quality
- 35% Technical Assessment
- 25% Enthusiasm/Motivation

**Individual Scores:**
- `communicationScore` - From `communicationQuality.overall` (0-100)
- `technicalScore` - From `technicalAssessment` average (0-100)
- `enthusiasmScore` - From interests/concerns analysis (0-100)

#### Categorical Ratings

**Rating Levels:**
- **EXCELLENT**: Score ≥ 85
- **STRONG**: Score ≥ 70
- **AVERAGE**: Score ≥ 55
- **IMPROVEMENT**: Score < 55

**Categories:**
- `COMMUNICATION` - Based on communication quality score
- `ALIGNMENT` - Based on technical assessment (maps from technicalDepth)
- `ENGAGEMENT` - Based on interests/enthusiasm (maps from motivation)

**Note:** Keys are uppercase to match frontend expectations.

---

## Data Storage & Display

### 📝 Stored Data

After a call completes, the following data is automatically stored:

#### Transcript
- **Field**: `transcript` (JSON)
- **Contains**:
  ```json
  {
    "raw": "Full transcript from Vapi (conversation text)",
    "analysis": {
      "sentiment": "positive|neutral|negative|mixed",
      "sentimentScore": 0.82,
      "topics": ["topic1", "topic2"],
      "keyPoints": ["point 1", "point 2"],
      "technicalAssessment": [...],
      "communicationQuality": {...},
      "interests": [...],
      "concerns": [...],
      "recommendation": "strong_hire|hire|maybe|pass"
    }
  }
  ```

#### Scores & Ratings
- `aiScore` (0-100) - Overall score
- `communicationScore` (0-100) - Communication quality
- `technicalScore` (0-100) - Technical knowledge
- `enthusiasmScore` (0-100) - Enthusiasm level
- `categoricalRatings` (JSON):
  ```json
  {
    "COMMUNICATION": "EXCELLENT|STRONG|AVERAGE|IMPROVEMENT",
    "ALIGNMENT": "EXCELLENT|STRONG|AVERAGE|IMPROVEMENT",
    "ENGAGEMENT": "EXCELLENT|STRONG|AVERAGE|IMPROVEMENT"
  }
  ```
- `sentiment` - positive/neutral/negative/mixed
- `keyPoints` - Array of extracted key points

#### Metadata
- `duration` (seconds)
- `recordingUrl` (URL to call recording)
- `vapiCallId` (Vapi's call ID)
- `status` (COMPLETED, FAILED, NO_ANSWER, etc.)
- `scheduledAt`, `startedAt`, `completedAt` (timestamps)

### 🖥️ Frontend Display

**Location:** Job Detail → AI Calls Tab

**Table Columns:**
1. Candidate Name
2. Status Badge
3. **AI Score** - From `aiScore` field (0-100)
4. **Communication** - From `categoricalRatings.COMMUNICATION`
5. **Alignment** - From `categoricalRatings.ALIGNMENT`
6. **Engagement** - From `categoricalRatings.ENGAGEMENT`
7. Scheduled At

**Data Source:**
- `GET /api/jobs/:id/workflow` endpoint
- Returns `JobCallSummary[]` with all fields

**What You'll See:**
- Completed calls table with all scores and ratings
- Status badges (COMPLETED, FAILED, NO_ANSWER, etc.)
- Rating badges (EXCELLENT, STRONG, AVERAGE, IMPROVEMENT)
- Click to view full transcript and recording

---

## Critical Fixes & Edge Cases

### ✅ All Critical Issues Fixed

#### 1. Database Schema Updates
- ✅ Added `vapiCallId` field (unique) for webhook matching
- ✅ Added `recordingUrl` field for storing recordings
- ✅ Added indexes for performance

#### 2. Duplicate Call Prevention
- ✅ Prevents initiating call if already `IN_PROGRESS`
- ✅ Prevents initiating call if already `COMPLETED`
- ✅ Validates status transitions

#### 3. Phone Number Validation
- ✅ E.164 format validation (+1234567890)
- ✅ Removes formatting before validation
- ✅ Clear error messages

#### 4. Webhook Idempotency
- ✅ Checks if call already processed
- ✅ Verifies `vapiCallId` matches (prevents spoofing)
- ✅ Double-checks status before updating

#### 5. Transaction Safety
- ✅ All database updates wrapped in transactions
- ✅ Double-checks prevent race conditions
- ✅ Atomic updates ensure consistency

#### 6. Timeout Handling
- ✅ 30-second timeout on all Vapi API calls
- ✅ Prevents hanging requests

#### 7. Transcript Length Limits
- ✅ Minimum 50 characters (skips analysis if too short)
- ✅ Maximum 50,000 characters (truncates if too long)
- ✅ Prevents OpenAI token limit errors

#### 8. Status Transition Validation
- ✅ Only valid transitions allowed
- ✅ Clear error messages for invalid transitions

#### 9. Enhanced Error Handling
- ✅ Structured logging with context
- ✅ Environment-aware error messages
- ✅ Graceful degradation

#### 10. Webhook Security
- ✅ Checks signature in headers (Vapi standard)
- ✅ Falls back to body secret if needed
- ✅ Better logging for security issues

### Edge Cases Handled

- ✅ Duplicate call initiation
- ✅ Concurrent webhook processing
- ✅ Race conditions in status updates
- ✅ Invalid phone numbers
- ✅ Invalid status transitions
- ✅ Very long transcripts (50k+ chars)
- ✅ Very short transcripts (< 50 chars)
- ✅ Missing Vapi call IDs
- ✅ Network timeouts
- ✅ API failures
- ✅ Webhook replay attacks
- ✅ Database transaction conflicts

---

## Setup & Configuration

### Environment Variables

Add these to your `.env` file:

```env
# Required for AI calling
VAPI_API_KEY=your-vapi-api-key-here
VAPI_ASSISTANT_ID=your-single-assistant-id
VAPI_WEBHOOK_SECRET=your-webhook-secret-for-verification

# Required for transcript analysis
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

### Database Migration

Run the migration to add required fields:

```bash
cd scoutly-backend
npx prisma migrate dev --name add_vapi_fields
npx prisma generate
```

### Vapi Assistant Setup

1. **Create Assistant in Vapi Dashboard:**
   - Go to Vapi dashboard
   - Create a new assistant
   - Copy the assistant ID → Set as `VAPI_ASSISTANT_ID` in env

2. **Configure Assistant Script:**
   - Use variables from [Vapi Variables Integration](#vapi-variables-integration) section
   - Add system prompt with `{{variable_name}}` placeholders
   - Configure first message

3. **Set Webhook URL:**
   - In Vapi dashboard, set webhook URL to:
   ```
   https://your-domain.com/api/webhooks/vapi
   ```
   - Configure webhook secret (optional but recommended)

### Quick Start Checklist

- [ ] Set `VAPI_API_KEY` in environment
- [ ] Set `VAPI_ASSISTANT_ID` in environment
- [ ] Set `VAPI_WEBHOOK_SECRET` in environment
- [ ] Set `OPENAI_API_KEY` in environment
- [ ] Run database migration
- [ ] Configure Vapi assistant with variables
- [ ] Set webhook URL in Vapi dashboard
- [ ] Test with a real call

---

## API Reference

### Initiate a Call

```bash
POST /api/ai-calls/:callId/initiate
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "call-uuid",
  "status": "IN_PROGRESS",
  "vapiCallId": "vapi-call-id",
  "startedAt": "2024-01-01T12:00:00Z"
}
```

**Errors:**
- `400` - Call already in progress or completed
- `400` - Invalid phone number format
- `400` - Invalid status transition
- `404` - AI call not found

### Get Call Details

```bash
GET /api/ai-calls/:id
Authorization: Bearer <token>
```

**Response includes:**
- Call status and timestamps
- Transcript (raw + analysis)
- All scores and ratings
- Categorical ratings
- Sentiment analysis
- Recording URL

### List AI Calls

```bash
GET /api/ai-calls?jobId=xxx&status=COMPLETED&page=1&limit=20
Authorization: Bearer <token>
```

**Query Parameters:**
- `jobId` - Filter by job
- `candidateId` - Filter by candidate
- `status` - Filter by status
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

### Webhook Endpoint

```bash
POST /api/webhooks/vapi
```

**Note:** No authentication required, uses webhook secret verification.

**Webhook Payload (from Vapi):**
```json
{
  "id": "vapi-call-id",
  "status": "ended",
  "duration": 180,
  "metadata": {
    "callId": "your-call-uuid",
    "jobId": "job-uuid",
    "candidateId": "candidate-uuid",
    "consultancyId": "consultancy-uuid"
  }
}
```

---

## Testing & Troubleshooting

### Test Call Initiation

```bash
# 1. Create an AI call record first (via schedule controller)
POST /api/schedule/jobs/:jobId/ai-calls/invite

# 2. Initiate the call
POST /api/ai-calls/:callId/initiate
```

### Test Webhook (Local Development)

Use ngrok to expose your local server:

```bash
ngrok http 3000
# Use the ngrok URL in Vapi webhook settings
```

### Common Issues

#### 1. Missing VAPI_ASSISTANT_ID
- **Error**: "Vapi assistant not configured"
- **Solution**: Set `VAPI_ASSISTANT_ID` in `.env`

#### 2. Missing Candidate Phone
- **Error**: "Candidate phone number is required"
- **Solution**: Ensure candidate has phone number in database

#### 3. Invalid Phone Number
- **Error**: "Invalid phone number format"
- **Solution**: Use E.164 format (e.g., +1234567890)

#### 4. Webhook Verification Failed
- **Error**: "Invalid webhook signature"
- **Solution**: Ensure `VAPI_WEBHOOK_SECRET` matches Vapi dashboard

#### 5. Analysis Failed
- **Warning**: Logged but webhook still succeeds
- **Solution**: Check OpenAI API key and transcript length

#### 6. Duplicate Call Prevention
- **Error**: "Call is already in progress"
- **Solution**: Wait for current call to complete or check status

### Monitoring

**Watch for:**
- Webhook processing errors in logs
- Transaction conflicts
- Analysis success rates
- API timeouts
- Very long/short transcripts

**Logs to Check:**
- `✅ Call {callId} analyzed successfully` - Success
- `Failed to analyze call {callId}` - Analysis failure
- `Vapi call error` - Vapi API issues
- `Webhook for call {callId} already processed` - Duplicate webhook

---

## Files Reference

### Backend Files

**Services:**
- `scoutly-backend/src/services/vapi.service.ts` - Vapi integration
- `scoutly-backend/src/services/openai.service.ts` - Transcript analysis

**Controllers:**
- `scoutly-backend/src/controllers/aiCall.controller.ts` - Call management

**Routes:**
- `scoutly-backend/src/routes/aiCall.routes.ts` - API endpoints

**Database:**
- `scoutly-backend/prisma/schema.prisma` - AICall model
- `scoutly-backend/prisma/migrations/add_vapi_fields/migration.sql` - Migration

### Frontend Files

**Pages:**
- `scoutly-frontend/src/pages/JobDetail.tsx` - AI Calls section
- `scoutly-frontend/src/pages/AICalls.tsx` - AI Calls list page
- `scoutly-frontend/src/pages/AICallDetail.tsx` - Call detail view

**Services:**
- `scoutly-frontend/src/services/aiCallService.ts` - API client

**Types:**
- `scoutly-frontend/src/types/index.ts` - AICall interface

---

## Summary

### ✅ What You Get

**After each call completes:**
- ✅ Full transcript (stored and accessible)
- ✅ All ratings (COMMUNICATION, ALIGNMENT, ENGAGEMENT)
- ✅ All scores (AI Score, Communication, Technical, Enthusiasm)
- ✅ Sentiment analysis
- ✅ Key points extracted
- ✅ Recording URL
- ✅ Everything displayed in the AI Calls table in Jobs

### ✅ Production Ready

- ✅ All edge cases handled
- ✅ Race conditions prevented
- ✅ Comprehensive error handling
- ✅ Security measures in place
- ✅ Performance optimized
- ✅ Graceful degradation

### ✅ Next Steps

1. Run database migration
2. Set environment variables
3. Configure Vapi assistant
4. Test with real calls
5. Monitor and refine

---

**Last Updated**: After complete implementation and fixes
**Version**: 1.0.0
**Status**: ✅ Production Ready

