# Backend API Requirements for Scoutly Frontend

This document outlines all the API endpoints that the Scoutly frontend expects from the backend.

## Base Configuration

```
Base URL: Configured via VITE_API_URL environment variable
Default: http://localhost:3000
Production: https://api.yourdomain.com
```

## Authentication

All authenticated requests must include:
```
Authorization: Bearer <JWT_TOKEN>
```

Token refresh is handled automatically by the frontend when a 401 response is received.

---

## 🔐 Authentication Endpoints

### POST /api/auth/register
Register a new user/consultancy

**Request Body:**
```json
{
  "email": "string",
  "password": "string",
  "name": "string",
  "consultancyName": "string",
  "phone": "string"
}
```

**Response:**
```json
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "ADMIN",
    "consultancyId": "string"
  },
  "tokens": {
    "accessToken": "string",
    "refreshToken": "string"
  }
}
```

---

### POST /api/auth/login
User login

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "RECRUITER",
    "consultancyId": "string",
    "permissions": ["string"]
  },
  "tokens": {
    "accessToken": "string",
    "refreshToken": "string"
  }
}
```

---

### POST /api/auth/refresh
Refresh access token

**Request Body:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "accessToken": "string",
  "refreshToken": "string"
}
```

---

### POST /api/auth/logout
Logout user

**Request Body:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

### GET /api/auth/me
Get current user profile

**Response:**
```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "role": "RECRUITER",
  "consultancyId": "string",
  "permissions": ["string"],
  "avatar": "string",
  "phone": "string",
  "createdAt": "ISO8601"
}
```

---

## 👥 Candidate Endpoints

### GET /api/candidates
List candidates with pagination and filters

**Query Parameters:**
- `page`: number (default: 1)
- `limit`: number (default: 20)
- `search`: string
- `stage`: string
- `status`: string
- `skills`: string[] (comma-separated)
- `minScore`: number
- `maxScore`: number
- `sortBy`: string
- `sortOrder`: "asc" | "desc"

**Response:**
```json
{
  "candidates": [
    {
      "id": "string",
      "name": "string",
      "email": "string",
      "phone": "string",
      "avatar": "string",
      "currentRole": "string",
      "company": "string",
      "location": "string",
      "experience": "number",
      "skills": ["string"],
      "stage": "string",
      "status": "string",
      "matchScore": "number",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

---

### GET /api/candidates/:id
Get candidate details

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "phone": "string",
  "avatar": "string",
  "currentRole": "string",
  "company": "string",
  "location": "string",
  "experience": "number",
  "skills": ["string"],
  "stage": "string",
  "status": "string",
  "matchScore": "number",
  "scores": {
    "technical": "number",
    "cultural": "number",
    "experience": "number",
    "communication": "number"
  },
  "aiInsights": {
    "strengths": ["string"],
    "concerns": ["string"],
    "recommendations": ["string"],
    "culturalFit": "number"
  },
  "resume": "string",
  "linkedin": "string",
  "github": "string",
  "portfolio": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

---

### POST /api/candidates
Create new candidate

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "currentRole": "string",
  "company": "string",
  "location": "string",
  "experience": "number",
  "skills": ["string"],
  "resume": "string",
  "linkedin": "string"
}
```

---

### PUT /api/candidates/:id
Update candidate

**Request Body:** (partial update supported)
```json
{
  "stage": "string",
  "status": "string",
  "matchScore": "number"
}
```

---

### DELETE /api/candidates/:id
Delete candidate

**Response:**
```json
{
  "message": "Candidate deleted successfully"
}
```

---

### GET /api/candidates/:id/activities
Get candidate activity timeline

**Response:**
```json
{
  "activities": [
    {
      "id": "string",
      "type": "note" | "email" | "call" | "interview" | "status_change",
      "title": "string",
      "description": "string",
      "user": {
        "id": "string",
        "name": "string",
        "avatar": "string"
      },
      "timestamp": "ISO8601"
    }
  ]
}
```

---

### POST /api/candidates/:id/notes
Add note to candidate

**Request Body:**
```json
{
  "content": "string",
  "type": "general" | "interview" | "screening"
}
```

---

### GET /api/candidates/:id/documents
Get candidate documents

**Response:**
```json
{
  "documents": [
    {
      "id": "string",
      "name": "string",
      "type": "resume" | "cover_letter" | "certificate" | "other",
      "url": "string",
      "size": "number",
      "uploadedAt": "ISO8601"
    }
  ]
}
```

---

## 💼 Job Endpoints

### GET /api/jobs
List jobs

**Query Parameters:**
- `page`: number
- `limit`: number
- `search`: string
- `status`: "draft" | "active" | "paused" | "closed"
- `type`: "full_time" | "part_time" | "contract" | "freelance"

**Response:**
```json
{
  "jobs": [
    {
      "id": "string",
      "title": "string",
      "company": "string",
      "location": "string",
      "type": "full_time",
      "status": "active",
      "applicants": "number",
      "views": "number",
      "createdAt": "ISO8601"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 50 }
}
```

---

### GET /api/jobs/:id
Get job details

**Response:**
```json
{
  "id": "string",
  "title": "string",
  "description": "string",
  "requirements": ["string"],
  "responsibilities": ["string"],
  "company": "string",
  "location": "string",
  "type": "full_time",
  "experienceLevel": "mid",
  "workLocation": "hybrid",
  "salary": {
    "min": "number",
    "max": "number",
    "currency": "USD"
  },
  "skills": ["string"],
  "status": "active",
  "applicants": "number",
  "views": "number",
  "createdAt": "ISO8601"
}
```

---

### POST /api/jobs
Create job

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "requirements": ["string"],
  "responsibilities": ["string"],
  "company": "string",
  "location": "string",
  "type": "full_time",
  "experienceLevel": "mid",
  "workLocation": "hybrid",
  "salary": {
    "min": "number",
    "max": "number",
    "currency": "USD"
  },
  "skills": ["string"]
}
```

---

### PUT /api/jobs/:id
Update job

---

### DELETE /api/jobs/:id
Delete job

---

### POST /api/jobs/:id/publish
Publish job

---

### POST /api/jobs/:id/unpublish
Unpublish job

---

## 📊 Analytics Endpoints

### GET /api/analytics/overview
Get dashboard overview

**Response:**
```json
{
  "kpis": {
    "totalCandidates": "number",
    "activeCandidates": "number",
    "placementRate": "number",
    "avgTimeToHire": "number"
  },
  "trends": {
    "candidatesGrowth": "number",
    "placementsGrowth": "number"
  }
}
```

---

### GET /api/analytics/pipeline
Get pipeline metrics

**Response:**
```json
{
  "stages": [
    {
      "name": "string",
      "count": "number",
      "conversionRate": "number"
    }
  ]
}
```

---

### GET /api/analytics/performance
Get performance metrics

---

### GET /api/analytics/export
Export analytics data

**Query Parameters:**
- `format`: "csv" | "xlsx" | "pdf"
- `startDate`: ISO8601
- `endDate`: ISO8601

---

## 📧 Campaign Endpoints

### GET /api/campaigns
List campaigns

### POST /api/campaigns
Create campaign

**Request Body:**
```json
{
  "name": "string",
  "type": "email" | "sms",
  "subject": "string",
  "content": "string",
  "recipients": ["candidateId"],
  "scheduleAt": "ISO8601"
}
```

### GET /api/campaigns/:id
Get campaign details

### POST /api/campaigns/:id/start
Start campaign

### POST /api/campaigns/:id/pause
Pause campaign

---

## 📞 AI Call Endpoints

### GET /api/calls
List AI calls

### POST /api/calls
Schedule AI call

**Request Body:**
```json
{
  "candidateId": "string",
  "purpose": "screening" | "follow_up" | "interview",
  "scheduledAt": "ISO8601",
  "scriptId": "string"
}
```

### GET /api/calls/:id
Get call details

### GET /api/calls/:id/transcript
Get call transcript

---

## 📅 Interview Endpoints

### GET /api/interviews
List interviews

### POST /api/interviews
Schedule interview

**Request Body:**
```json
{
  "candidateId": "string",
  "jobId": "string",
  "type": "phone" | "video" | "in_person",
  "scheduledAt": "ISO8601",
  "duration": "number",
  "interviewers": ["userId"],
  "location": "string",
  "meetingLink": "string"
}
```

### GET /api/interviews/:id
Get interview details

### PUT /api/interviews/:id
Update interview

### POST /api/interviews/:id/reschedule
Reschedule interview

---

## 💬 Communication Endpoints

### GET /api/messages
List messages

**Query Parameters:**
- `type`: "inbox" | "sent" | "drafts" | "scheduled"
- `status`: "unread" | "read"

### POST /api/messages
Send message

**Request Body:**
```json
{
  "to": ["email"],
  "subject": "string",
  "body": "string",
  "type": "email" | "sms"
}
```

### GET /api/messages/threads/:id
Get message thread

### POST /api/messages/bulk
Send bulk messages

---

## 💳 Credit Endpoints

### GET /api/credits/balance
Get credit balance

**Response:**
```json
{
  "balance": "number",
  "reserved": "number",
  "available": "number"
}
```

### GET /api/credits/packages
List credit packages

### POST /api/credits/purchase
Purchase credits

**Request Body:**
```json
{
  "packageId": "string",
  "paymentMethodId": "string"
}
```

### GET /api/credits/transactions
Get transaction history

---

## 🔍 Search Endpoints

### POST /api/search
Perform search

**Request Body:**
```json
{
  "query": "string",
  "filters": {
    "skills": ["string"],
    "experience": { "min": 0, "max": 10 },
    "location": "string"
  },
  "type": "ai" | "boolean" | "keyword"
}
```

### GET /api/search/saved
List saved searches

### POST /api/search/saved
Save search

---

## 📈 Report Endpoints

### GET /api/reports
List reports

### POST /api/reports
Create report

### GET /api/reports/:id
Get report

### POST /api/reports/:id/export
Export report

---

## 🔗 Integration Endpoints

### GET /api/integrations
List integrations

### POST /api/integrations
Create integration

### GET /api/integrations/:id
Get integration details

### POST /api/integrations/:id/sync
Trigger sync

### GET /api/integrations/webhooks
List webhooks

### POST /api/integrations/webhooks
Create webhook

---

## 🔒 CORS Configuration

Your backend must allow CORS from your frontend domain:

```javascript
// Express.js example
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://your-app.vercel.app',
    'https://app.yourdomain.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 📝 Notes

1. All dates should be in ISO 8601 format
2. All endpoints require authentication except `/api/auth/login` and `/api/auth/register`
3. Pagination is consistent across all list endpoints
4. Error responses should follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

5. Success responses for mutations:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

---

## 🚀 Quick Backend Setup

If you don't have a backend yet, you can use mock data or build one with:

- **Node.js + Express**: Fast and flexible
- **NestJS**: Enterprise-grade, TypeScript
- **Django + DRF**: Python-based
- **Ruby on Rails**: Convention over configuration
- **Laravel**: PHP framework

Or use a BaaS (Backend as a Service):
- **Supabase**: PostgreSQL + Auth + Storage
- **Firebase**: Google's BaaS
- **AWS Amplify**: AWS services

---

For a complete API implementation example, see the backend repository or contact the development team.

