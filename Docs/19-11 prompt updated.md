Implement Scored Candidate Tables with Automated Pipeline Progression

**IMPORTANT: Apply these changes directly to code. No explanations, no markdown, no text files. Only code modifications.**

### High-Level Goal

Update the `Candidates`, `AI Calls`, and `Interviews` tabs to use detailed tables with specific scoring columns. Implement a "Move to Next Stage" functionality for bulk actions. **Introduce a configurable automation to auto-move candidates to the next stage when their score exceeds a set threshold.** Change the final pipeline step from "Communications" to "Onboarding".

***

### 1. New Feature: Automation Settings for Auto-Progression

**Objective:** Add UI controls in the `Candidates` and `AI Calls` tabs to enable and configure automatic candidate progression.

**Implementation:**

* At the top of the `Candidates` tab and the `AI Calls` tab, add a new "Automation Settings" panel.
* This panel should contain:

1. A toggle switch labeled **"Enable Auto-Move"**.
2. A number input field labeled **"Score Threshold"** (accepts values from 0-100).
3. A helper text description: "Automatically move candidates to the next stage if their Overall Score is at or above this threshold."

**Logic:**

* **For the `Candidates` tab:** If `Enable Auto-Move` is on, any candidate whose `Overall Score` meets or exceeds the `Score Threshold` should be automatically moved to the `AI Calls` stage.
* **For the `AI Calls` tab:** If `Enable Auto-Move` is on, any candidate whose `Overall AI Score` meets or exceeds the `Score Threshold` should be automatically moved to the `Interviews` stage.
* This action should trigger a UI notification (e.g., a toast: "John Doe was automatically moved to AI Calls").

***

### 2. Update `Candidates` Tab (Table View)

**Objective:** Implement a table view focused on initial scoring, with the new automation feature integrated.

**Table Columns:**

1. `Checkbox`: For bulk selection.
2. `Candidate`: Show photo, full name, and current role.
3. `Status`: Badge showing current status (e.g., "New," "Under Review," "Scored," "Auto-Moved").
4. `Overall Score`: **Color-coded badge** (e.g., 0-100). This is the primary score from resume parsing.
5. `Technical Score`: Badge or number (e.g., 8/10).
6. `Cultural Score`: Badge or number (e.g., 6/10).
7. `Source`: Icon/badge for "LinkedIn" or "Sourced".


**Functionality:**

* A primary button **"Move to AI Call"** must appear in a toolbar for manual bulk actions when one or more candidates are selected.
* The **Automation Settings** panel should be visible at the top of this tab.

***

### 3. Update `AI Calls` Tab

**Objective:** Display candidates for AI screening, showing AI-driven scores and including the auto-move automation.

**Scoring Parameters (from AI analysis):**

* **Communication Score:** How clearly the candidate speaks.
* **Alignment Score:** How well their spoken experience matches the job description.
* **Engagement Score:** Their level of enthusiasm and interest.

**Table Columns: Clicking the individual will open he transcript and AI Calls Detail Page**

1. `Checkbox`: For bulk selection.
2. `Candidate`: Show photo, full name.
3. `Call Status`: Badge for "Scheduled," "Completed," "No Answer," "Auto-Moved."
4. `Overall AI Score`: **Color-coded badge** (0-100), the main score from the call.
5. `Communication Score`: Badge or number (0-100).
6. `Alignment Score`: Badge or number (0-100).
7. `Engagement Score`: Badge or number (0-100).
8. `Scheduled Time`: Date and time of the call.

**Functionality:**

* A primary button **"Move to Interview"** must appear in the toolbar for manual bulk actions on `Completed` candidates.
* The **Automation Settings** panel should be visible at the top of this tab.

***

### 4. Update `Interviews` Tab

**Objective:** Manage the human interview scheduling process. (No scoring automation needed here, as it's a manual review step).

**Table Columns:**

1. `Checkbox`: For bulk selection.
2. `Candidate`: Show photo, full name.
3. `Interview Stage`: Badge for "Round 1," "Round 2," "Final."
4. `Interviewer(s)`: Show photo avatars of assigned interviewers.
5. `Scheduled Time`: Date and time of the interview.
6. `Feedback Status`: Badge for "Pending," "Submitted," "Overdue."
7. `Meeting Link`: Clickable icon for Google Meet/Zoom.
"

**Functionality:**

* A primary button **"Move to Offer"** must appear in the toolbar when one or more candidates with positive `Feedback Status` are selected.

***

### 5. Update Pipeline and Final Stage

**Objective:** Adjust the overall workflow to reflect the final "Onboarding" stage.

**Required Changes:**

* Update the stepper component at the top to reflect this new flow:
`1 Source` → `2 Candidates` → `3 AI Calls` → `4 Interviews` → **`5 Offer`** → **`6 Onboarding`**
* Rename the `Communications` tab to **`Onboarding`** and design its layout for onboarding checklists and tasks.

Do not Modify Campaigns tab, keep it as it is as its related to sourcing.

***

### Summary of Actions for Cursor:

1. **Add the "Automation Settings" panel** to the `Candidates` and `AI Calls` tabs.
2. **Implement the core logic** for automatically moving candidates when their score meets the threshold and the feature is enabled.
3. **Implement the specified table views** for `Candidates`, `AI Calls`, and `Interviews`.
4. **Add context-aware bulk action buttons** ("Move to AI Call," "Move to Interview," "Move to Offer").
5. **Update the main stepper** and rename the final tab to `Onboarding`.
