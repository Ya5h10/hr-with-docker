IMPORTANT: Apply these changes directly to code. No explanations, no markdown, no text files. Only code modifications.

Restructure Scoutly App with Sequential Job-Centric Workflow

### Overview

Restructure the entire app to make each **Job** the central hub with a clear step-by-step sequential workflow. Remove standalone Candidates, AI Calls, Communications, Campaigns, and Interviews pages. Nest all functionality inside individual job contexts with strong visual hierarchy and clear sequential indicators.[^1]

### Core Structural Changes

**1. Jobs Page Enhancement:**

- On each job card, add two small action buttons next to the job title:
    - **"Post to LinkedIn"** button (icon + label)
    - **"Sourcing"** button (icon + label)
- Make it visually clear these are mutually exclusive starting points
- Add visual badges/indicators showing which path was chosen and current step progress

**2. Individual Job Detail View (New Sequential Layout):**
When clicking into a job, show a clear step-by-step workflow with numbered stages:

#### **Step 1: Source Candidates**

- **If "Post to LinkedIn" was selected:**
    - Display LinkedIn post status and preview
    - Show auto-scraping schedule (every 1 hour)
    - Display count of scraped applicants + last sync time
- **If "Sourcing" was selected:**
    - Show sourcing progress and candidates found
    - Display scoring results
    - **Button: "Launch Campaign"** → Opens Step 1b


#### **Step 1b: Campaign (Only if Sourcing path):**

- Outreach campaign interface
- AI-generated email templates
- Show response tracking
- Captured contact details feed into Step 2


#### **Step 2: Candidates (Job-Specific)**

- **Critical:** Only show candidates for THIS job (filtered by job_id)
- Display candidates in a pipeline/kanban view with stages:
    - New Applicants
    - Scored \& Qualified
    - AI Call Scheduled
    - AI Call Completed
    - Human Interview Scheduled
- Each candidate card shows:
    - Score
    - Source (LinkedIn/Sourcing Campaign)
    - Current stage
    - Next action


#### **Step 3: AI Screening Calls**

- Automatic scheduling triggers for qualified candidates
- Email confirmation system with timing options
- List of scheduled/completed AI calls for this job
- For each call:
    - Candidate name + score
    - Scheduled time
    - Call status (Pending/Completed)
    - **View Transcript** button
    - Call recording + analysis


#### **Step 4: Interview Scheduling**

- Only shows candidates who passed AI screening
- Meeting setup interface per candidate:
    - **Toggle: Google Meet / Zoom**
    - Auto-generate meeting link
    - Send calendar invite
    - Time zone handling
- Track interview status


#### **Step 5: Communications Hub (Job-Specific)**

- All email/SMS threads with candidates for THIS job
- Automated messages log (AI campaigns, confirmations, scheduling)
- Manual message composer
- Template library


### Visual Hierarchy \& UX Requirements

**Sequential Indicators:**

- Use a **progress stepper** component at the top of each job detail view
- Show: Source → Candidates → AI Calls → Interviews → Offer
- Highlight current active steps
- Use connecting lines/arrows to emphasize flow
- Add step numbers (1, 2, 3, 4, 5) with icons

**Button Hierarchy:**

- Primary CTA buttons: High contrast, larger size (e.g., "Post to LinkedIn", "Launch Campaign", "Schedule AI Call")
- Secondary actions: Outlined buttons, smaller
- Tertiary actions: Text buttons or icons

**Layout Structure:**

- Left sidebar: Job overview + source buttons
- Main content: Sequential steps in vertical flow or accordion
- Each step expands to show details when active
- Completed steps collapse but show summary stats
- Use cards with clear borders/shadows to separate steps

**Data Flow Clarity:**

- Add arrow icons (→) between stages
- Show candidate counts moving through pipeline
- Use color coding:
    - Blue for LinkedIn path
    - Purple for Sourcing path
    - Green for completed steps
    - Orange for in-progress


### Navigation Changes

**Remove from main sidebar:**

- ~~Candidates~~ (now inside Jobs)
- ~~AI Calls~~ (now inside Jobs)
- ~~Communications~~ (now inside Jobs)
- ~~Campaigns~~ (now inside Jobs)
- ~~Interviews~~ (now inside Jobs)

**Keep in main sidebar:**

- Dashboard
- Jobs (main view)
- **Calendar** (NEW - replaces Interviews tab)
    - Unified calendar showing all interviews across all jobs
    - Color-coded by job
    - Filter by job
- Analytics
- Credits
- Settings

**Calendar Tab Requirements:**

- Show all scheduled AI calls + human interviews
- Click interview → navigate to that job's Interview step
- Month/week/day views
- Filter by job, candidate, interview type


### Technical Implementation Notes

**Database/State Changes:**

- Add `source_method` field to jobs ("linkedin" | "sourcing")
- Add `job_id` foreign key to all candidates, calls, communications
- Track `current_step` for each job
- Add `candidate_stage` enum (new, scored, ai_scheduled, ai_completed, interview_scheduled, etc.)

**Component Structure:**

```
JobDetailView
  ├─ JobHeader (with Source buttons)
  ├─ ProgressStepper (Steps 1-5)
  ├─ Step1_Source (LinkedIn or Sourcing)
  │   └─ CampaignModule (conditional)
  ├─ Step2_Candidates (filtered by job_id)
  ├─ Step3_AICalls (filtered by job_id)
  ├─ Step4_Interviews (filtered by job_id)
  └─ Step5_Communications (filtered by job_id)
```

**Workflow Automation:**

- LinkedIn path: Auto-scrape → Auto-score → Auto-schedule AI calls
- Sourcing path: Find → Score → Campaign → Capture → Auto-schedule AI calls
- Both paths: AI call completion → Flag for human interview scheduling


### Priority Focus

1. Nest all features inside job-specific context
2. Make sequential flow visually obvious (stepper + numbers + arrows)
3. Two clear entry buttons (LinkedIn/Sourcing) on job cards
4. Job-filtered data views (no mixing candidates from different jobs)
5. Move Interviews functionality inside jobs, extract unified Calendar outside

Apply these changes while maintaining existing functionality for LinkedIn posting, candidate scraping, AI calls, transcripts, scoring, and meeting link generation. Ensure the UI clearly guides users through: Choose source method → Collect candidates → Screen with AI → Schedule interviews → Communicate.


