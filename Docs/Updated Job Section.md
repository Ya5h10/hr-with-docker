Fix Job Detail Sections with Full Features

**IMPORTANT: Only code changes. No explanations.**

### Problem

Current implementation has all steps crammed into small sections. Need each step as full-page sections (like tabs/useState) with complete features from original spec.

### Solution: Tab-Based Full Sections

**Replace current compressed layout with full tab/section system:**

1. **Use Tabs Component** (Shadcn/ui tabs) - each tab is full section
2. **Each section shows ONLY candidates relevant to that stage**
3. **Full feature implementations per section** (not reduced)

### Step 1: Source Section

**For LinkedIn Path:**

- Full-width card showing:
    - LinkedIn post preview (actual post content, image if any)
    - Post URL (clickable, opens LinkedIn)
    - Auto-scraping status: "Active - Scraping every 1 hour"
    - Last sync timestamp: "Last synced: 2 mins ago"
    - Scraped applicants count: Large number card (e.g., "12 candidates")
    - "View Scraped Candidates" button → filters to show these 12
    - Engagement metrics: Views, Clicks, Applications
    - "Pause Scraping" / "Edit Post" buttons

**For Sourcing Path:**

- AI Sourcing interface:
    - Search parameters card:
        - Skills required (multi-tag input)
        - Location (autocomplete)
        - Experience range (slider 0-20 years)
        - "Start AI Search" button
    - Progress section (if searching):
        - Progress bar: "Searching... 487 profiles scanned"
        - Found candidates: Real-time counter
        - "Pause" / "Stop" buttons
    - Results table:
        - Columns: Photo, Name, Current Role, Match Score, Source (LinkedIn/GitHub), Actions
        - Filters: Score range, Location, Skills
        - "Select All" checkbox
        - Bulk actions: "Add to Pipeline", "Launch Campaign"
    - "Launch Campaign" button → opens Campaign subsection

**Campaign Subsection (Step 1b - nested, only if Sourcing):**

- Campaign builder interface:
    - Recipient list: Shows selected sourced candidates (table)
    - Email sequence builder:
        - Email 1: Day 0 - Template selector dropdown
        - Email 2: Day 3 - Template selector
        - Email 3: Day 7 - Template selector
        - "Add Email" button
    - Preview panel (right side, 40% width):
        - Live email preview with sample data
        - Variables highlighted
    - AI call option:
        - Toggle: "Include AI screening call"
        - When: After email 2 / After email 3
        - Call script: Template selector
    - Tracking settings (checkboxes):
        - ✓ Track email opens
        - ✓ Track link clicks
        - ✓ Track responses
    - Cost calculator: "Campaign will use 240 credits (80 candidates × 3 emails)"
    - "Launch Campaign" button (primary, large)
    - "Save Draft" button
- Campaign results (after launch):
    - Status cards: Sent, Delivered, Opened, Clicked, Responded
    - Response table:
        - Columns: Candidate, Email opened, Links clicked, Responded, Status
        - Status: Interested (green), Not interested (red), No response (gray)
        - "Move Interested to Pipeline" bulk action
    - AI call results (if enabled):
        - Call completion rate
        - Average score
        - Transcripts available


### Step 2: Candidates Section

**Full candidate pipeline management:**

**View Mode Toggle:**

- Buttons: Kanban (default) | Table
- Saved in localStorage

**Kanban View:**

- Pipeline stages (horizontal scrollable columns):
    - New Applicants (count badge)
    - Scored \& Qualified (count)
    - AI Scheduled (count)
    - AI Completed (count)
    - Interview Scheduled (count)
- Each column:
    - Header with stage name, count, average days in stage
    - Vertical list of candidate cards (not tiny cards)
    - Each card (280px width, auto height):
        - Photo (48px circular)
        - Name (font-semibold)
        - Current role (text-sm, truncate)
        - Match score: Large colored badge (e.g., "85" in green circle)
        - Source badge: "LinkedIn" (blue) or "Sourced" (purple) or "Applied" (gray)
        - Days in stage: "3 days" (normal) or "15 days" (red if > 14)
        - Skills: Top 3 skills as small badges
        - Quick actions (hover overlay):
            - 👁 View profile
            - ✉️ Send email
            - 📞 Make call
            - ➡️ Move stage (dropdown)
        - Drag handle (6 dots icon)
- Drag \& drop between columns (react-beautiful-dnd)
- "Add Candidate" button at top (opens upload/import modal)
- Filters panel (slide-in from right):
    - Match score range
    - Source filter
    - Skills filter
    - Date added range
    - "Apply" / "Reset" buttons

**Table View:**

- Full data table (TanStack Table):
    - Columns: Select (checkbox), Candidate (photo + name), Current Role, Match Score, Stage, Source, Days in Stage, Last Activity, Actions
    - Sortable: Score, Days, Last Activity
    - Search bar (debounced): Name, email, skills
    - Pagination: 50 per page
    - Bulk select: Checkbox column
    - Bulk actions toolbar (appears when selected):
        - Move to stage (dropdown)
        - Send bulk email
        - Make bulk calls
        - Add tags
        - Export CSV
- Row click: Navigate to candidate profile

**Empty State:**

- "No candidates in this stage yet"
- Illustration
- "Add candidates or wait for sourcing to complete"


### Step 3: AI Calls Section

**Call Management Interface:**

**Filter Tabs (sub-navigation):**

- All Calls (count)
- Scheduled (count)
- Completed (count)
- Failed (count)

**Scheduled Calls Table:**

- Columns: Candidate (photo + name), Scheduled Time, Call Type (Screening/Follow-up), Status, Actions
- Status badges: Pending, In Progress, Completed, Failed
- Scheduled time with timezone
- Actions:
    - "Reschedule" (opens datetime picker modal)
    - "Cancel" (confirmation dialog)
    - "Call Now" (if recruiter-initiated)
- Sort by: Scheduled time, Candidate name
- Search: Candidate name
- "Schedule New Call" button (opens modal):
    - Candidate selector (dropdown, only candidates in AI Scheduled stage)
    - Date/time picker
    - Call type: Screening / Technical / Follow-up
    - Call script template selector
    - "Schedule" button

**Completed Calls List:**

- Card-based layout (not tiny):
    - Each call card (full width, not compressed):
        - Header row:
            - Candidate photo + name (large, clickable to profile)
            - Call date/time
            - Duration (e.g., "12m 34s")
            - Overall score: Large colored badge (85/100 in green)
        - Call summary (AI-generated, 2-3 sentences):
            - "Candidate demonstrated strong React knowledge..."
        - Scoring breakdown (horizontal bars):
            - Technical: 80/100
            - Communication: 90/100
            - Enthusiasm: 85/100
            - Confidence: 75/100
        - Key highlights (bullet points, max 5):
            - ✓ 5 years React experience
            - ✓ Strong problem-solving
            - ⚠ Limited TypeScript exposure
        - Red flags (if any):
            - ⚠ Hesitant about relocation
        - Action buttons:
            - "View Full Transcript" (opens modal with full conversation)
            - "Listen to Recording" (audio player)
            - "Move to Interview" (moves candidate to next stage)
            - "Reject" (with reason)
        - Transcript modal:
            - Speaker labels: AI Assistant | Candidate
            - Timestamps for each exchange
            - Search/filter within transcript
            - Download transcript (TXT/PDF)
            - Highlight important sections
- Pagination: 20 per page
- Filters:
    - Score range
    - Date range
    - Call outcome: Passed / Failed / Needs Review
- Export: CSV with all call data

**Failed Calls Table:**

- Columns: Candidate, Scheduled Time, Failure Reason, Retry Count, Actions
- Failure reasons: "No answer", "Invalid number", "Technical error"
- Actions:
    - "Retry Call" (reschedules)
    - "Contact Manually" (opens email composer)

**Bulk Call Initiator:**

- "Initiate Bulk AI Calls" button
- Modal:
    - Select candidates (multi-select from AI Scheduled stage)
    - Schedule options: Immediate / Scheduled time
    - Call script template
    - Cost display: "50 calls = 100 credits"
    - "Start Calls" button
- Progress tracker (if immediate):
    - "Calling 15/50 candidates..."
    - Success/failure counts update live
    - Can cancel mid-process

**Analytics Card (top of section):**

- Total calls made (this job)
- Success rate: 85% (calls completed / attempted)
- Average duration: 11m 22s
- Average score: 78/100
- Conversion rate: 65% (calls → interviews)


### Step 4: Interviews Section

**Interview Scheduling \& Management:**

**Filter Tabs:**

- Upcoming (count)
- Completed (count)
- Cancelled (count)
- All

**Upcoming Interviews:**

- Calendar view (react-big-calendar):
    - Month / Week / Day views (toggle)
    - Each interview event shows:
        - Candidate name + photo
        - Time slot
        - Interviewer name
        - Interview type: Technical / Cultural / Final
        - Status: Confirmed / Pending
    - Click event: Opens interview details modal
- List view (alternative to calendar):
    - Cards sorted by date
    - Each card:
        - Date/time (large, prominent)
        - Candidate info (photo, name, current role)
        - Interviewer(s): Photos in stack
        - Interview type badge
        - Meeting link (Zoom/Google Meet icon + link)
        - Actions:
            - "Join Meeting" button (if within 10 mins)
            - "Send Reminder" (email/AI call)
            - "Reschedule" (datetime picker)
            - "Cancel" (confirmation)
        - Days until interview: "In 2 days"

**Schedule New Interview:**

- "Schedule Interview" button (opens modal)
- Form:
    - Step 1: Select Candidate
        - Dropdown (only candidates in AI Completed or Interview stages)
        - Shows: Photo, name, AI call score
    - Step 2: Interview Details
        - Interview type: Screening / Technical / Manager / Final (radio)
        - Round number: Auto-increments
        - Date/time picker (with timezone)
        - Duration: 30m / 45m / 1h / Custom
    - Step 3: Interviewers
        - Multi-select: Team members + client interviewers
        - Primary interviewer (required)
        - Additional interviewers (optional)
    - Step 4: Meeting Setup
        - Meeting platform toggle: Google Meet | Zoom | Manual
        - If Google/Zoom: "Generate Link" button (auto-creates meeting)
        - If Manual: Text input for external link
        - Meeting link preview
    - Step 5: Notifications
        - Checkboxes:
            - ✓ Send email to candidate
            - ✓ Send calendar invite to interviewers
            - ✓ Send reminder 24h before
            - ✓ Send reminder 1h before (AI call option)
    - Step 6: Interview Guide
        - Template selector: Technical questions / Behavioral / Custom
        - Preview questions
        - "Attach custom document" (PDF upload)
    - "Schedule Interview" button
- After scheduling:
    - Success toast
    - Calendar event created
    - Emails sent
    - Meeting link active

**Completed Interviews:**

- List of past interviews:
    - Card layout:
        - Date/time + duration
        - Candidate info
        - Interviewer(s)
        - Feedback status:
            - ✓ Feedback submitted (green)
            - ⏳ Pending feedback (yellow)
            - ⚠ Overdue (red if > 24h)
        - Overall recommendation badge:
            - Strong Hire (green)
            - Hire (light green)
            - Maybe (yellow)
            - No Hire (red)
        - Actions:
            - "View Feedback" (opens detailed feedback)
            - "Add Feedback" (if not submitted)
            - "Schedule Next Round" (if positive)
- Feedback detail modal:
    - Interviewer name + photo
    - Interview date
    - Scores (sliders):
        - Technical skills: 4/5
        - Problem solving: 5/5
        - Communication: 4/5
        - Cultural fit: 3/5
    - Written feedback (rich text)
    - Overall recommendation: Strong Hire / Hire / Maybe / No Hire
    - Next steps: Schedule next round / Make offer / Reject
- "Submit Feedback" form (for interviewers):
    - Same structure as view, but editable
    - Required fields: Scores, Overall recommendation
    - Optional: Written feedback

**Interview Analytics (top cards):**

- Total interviews scheduled: 45
- Completed: 38 (84%)
- No-shows: 3 (7%)
- Average interview score: 3.8/5
- Hire rate: 68% (positive interviews → offers)


### Step 5: Communications Section

**Job-Specific Communications Hub:**

**Tab Navigation:**

- All Communications (count)
- Emails (count)
- AI Calls (count)
- Notes (count)

**All Communications View:**

- Unified timeline (newest first):
    - Each entry is a card:
        - Icon (email/call/note)
        - Type badge
        - Candidate name + photo
        - Subject/summary (first 100 chars)
        - Timestamp (relative: "2 hours ago")
        - Status indicators (for emails/calls)
        - "View Details" button
- Filters:
    - Type: All / Emails / Calls / Notes
    - Candidate (multi-select dropdown)
    - Date range
    - Status (for emails): Sent / Delivered / Opened / Replied
- Search: Full-text search across all communications
- Export: CSV

**Emails Tab:**

- Table view:
    - Columns: Candidate, Subject, Sent Date, Status (badges), Engagement Score, Actions
    - Status: Multiple badges (Sent, Delivered, Opened 3x, Clicked, Replied)
    - Engagement score: Color-coded 0-100
    - Actions: "View" / "Reply" / "Forward"
    - Click row: Opens email detail view (full preview, tracking timeline, reply option)
- "Compose Email" button (opens composer modal)
- Bulk actions: Select multiple → Send follow-up, Mark as archived

**AI Calls Tab:**

- Same as Step 3 completed calls, but filtered to this job only
- Quick actions directly in table

**Notes Tab:**

- Timeline of all notes added to candidates for this job:
    - Note card:
        - Author photo + name
        - Candidate name (linked to profile)
        - Timestamp
        - Note content (rich text, collapsible if long)
        - Edit/delete buttons (if author)
- "Add Note" button (opens modal):
    - Candidate selector (dropdown)
    - Note type: General / Interview / Phone Screen / Offer Discussion
    - Content: Rich text editor
    - "Save Note" button
- Filter by candidate, author, note type

**Quick Actions Bar (top):**

- "Send Bulk Email" button
- "Schedule Bulk AI Calls" button
- "Add Note" button
- Export: "Download Communications Log" (PDF)

***

### Implementation Notes

**1. State Management:**

- Use tabs (Shadcn/ui Tabs component) with `value` prop to control active section
- Default to "Source" tab (Step 1)
- URL sync: `/jobs/:jobId?tab=candidates` (browser back/forward works)
- Store last viewed tab in localStorage per job

**2. Data Fetching:**

- Each section: Separate React Query hook
- Fetch data when tab becomes active (not all at once)
- Cache for 5 minutes (staleTime: 300000)
- Real-time updates via WebSocket per section

**3. Filters \& Search:**

- All filters stored in URL query params (shareable links)
- Debounce search inputs (500ms)
- "Apply Filters" button (batch API call)
- "Reset" clears all filters

**4. Bulk Actions:**

- Checkbox column on all tables
- "Select All" / "Deselect All"
- Floating action toolbar appears when >0 selected
- Show count: "15 candidates selected"
- Disable actions if no permission

**5. Empty States:**

- Each section has custom empty state
- Relevant illustration
- Primary CTA button
- Helper text

**6. Loading States:**

- Skeleton loaders matching section layout
- Spinner on buttons during actions
- Progress bars for long operations (bulk calls, campaigns)

**7. Source Method Logic:**

- LinkedIn button selected: Show LinkedIn path in Step 1
- Sourcing button selected: Show Sourcing path in Step 1
- Path stored in job model (`source_method` field)
- Cannot change after candidates added (show locked message)

**8. Responsive:**

- Desktop: Full layout
- Tablet: Tables convert to scrollable, filters in drawer
- Mobile: Tabs become vertical accordion, cards stack

**9. Permissions:**

- Hide "Edit" buttons if VIEWER role
- Hide "Delete" if not ADMIN
- Show read-only message if no permission

**10. Real-Time:**

- WebSocket subscribe: `job:${jobId}:section_name`
- Events: `candidate_added`, `stage_changed`, `call_completed`, `email_sent`, etc.
- Optimistic updates: UI changes immediately, revert if API fails
- Toast notifications for major events

***

**Apply these changes to replace the current compressed layout. Each step becomes a full-featured section.**
<span style="display:none">[^1][^2]</span>

<div align="center">⁂</div>

	Keep the Job status steps visible above

