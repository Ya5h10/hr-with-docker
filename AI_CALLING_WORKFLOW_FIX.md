# AI Calling Workflow - Issue & Fix

## Problem
When clicking "Send scheduling links" in the AI Calls tab, you get errors like:
- "No AI call record found for this candidate"
- "Create AI calls before sending scheduling links"

## Root Cause
The system moves candidates to `AI_SCHEDULED` stage but doesn't create AI call records. The "Send scheduling links" feature requires existing AI call records.

## Current Broken Flow
1. Candidates move to AI_SCHEDULED stage ✓
2. **AI call records NOT created** ✗
3. Try to send scheduling links → FAIL (no records exist)

## Proper Workflow

### Option A: Use the Schedule Service (Recommended)

**Backend endpoint exists:**
- `POST /api/schedule/jobs/:jobId/ai-calls/invite`

**What it does:**
1. Creates an AI call record
2. Links it to availability slots
3. Generates booking token
4. Sends email with scheduling link

**Frontend code to use:**
```typescript
import { scheduleService } from '@/services/scheduleService';

// When moving candidate to AI stage:
await scheduleService.sendAICallInvite(jobId, {
  candidateId: candidate.id,
  slotIds: [], // Optional: specific slots
  purpose: 'SCREENING'
});
```

### Option B: Create Availability Slots First

If you want more control:

1. **Create availability slots:**
```typescript
import { scheduleService } from '@/services/scheduleService';

await scheduleService.createSlot(jobId, {
  type: 'AI_CALL',
  start: '2025-01-20T10:00:00Z',
  durationMinutes: 30
});
```

2. **Send AI call invite** (creates call record + sends email):
```typescript
await scheduleService.sendAICallInvite(jobId, {
  candidateId: candidate.id,
  purpose: 'SCREENING'
});
```

### Option C: Separate Flow (More Manual)

1. Create AI call record using backend endpoint (needs to be added)
2. Generate scheduling link (current generateSchedulingLink works)
3. Send email

## Quick Fix Implementation

Update the `moveCandidatesToStage` function in `JobDetail.tsx` to create AI call records:

```typescript
const moveCandidatesToStage = async (candidateIds: string[], stage: CandidatePipelineStage) => {
  if (!candidateIds.length) return;
  try {
    // Update pipeline stages
    const results = await Promise.allSettled(
      candidateIds.map((candidateId) => candidateService.updateStage(candidateId, stage))
    );
    
    // If moving to AI stages, create AI call records
    if (stage === 'AI_SCHEDULED' && id) {
      const successfulIds = results
        .map((result, index) => result.status === 'fulfilled' ? candidateIds[index] : null)
        .filter(Boolean) as string[];
      
      // Create AI call invites
      await Promise.allSettled(
        successfulIds.map((candidateId) =>
          scheduleService.sendAICallInvite(id, {
            candidateId,
            purpose: 'SCREENING',
          }).catch(err => {
            console.error(`Failed to create AI call for ${candidateId}:`, err);
            // Don't fail the whole operation
          })
        )
      );
    }
    
    const successCount = results.filter((result) => result.status === 'fulfilled').length;
    if (successCount) {
      toast({
        title: 'Pipeline updated',
        description: `Moved ${successCount} candidate(s) to ${PIPELINE_STAGE_LABELS[stage]}.`,
      });
      refreshWorkflow();
    }
  } catch (error: any) {
    toast({
      title: 'Unable to move candidates',
      description: error?.response?.data?.message ?? error?.message ?? 'Please try again.',
      variant: 'destructive',
    });
  }
};
```

## Alternative: Simplify the UI Flow

Instead of two separate steps:
1. Move to AI stage
2. Send scheduling links

Combine into one action:
- Button: "Schedule AI Calls" → Creates records + sends emails in one step

## Environment Variables Needed

Make sure these are set:
```env
VAPI_API_KEY=347804af-5e36-40fe-a458-53151d28e150
VAPI_ASSISTANT_ID=3a09ad9a-7dd3-4435-8f7c-be4d0d9e5d15
APP_URL=http://your-domain.com
```

## Testing Steps

1. Move candidates to AI_SCHEDULED
2. Check that AI call records are created (backend logs or DB)
3. Try "Send scheduling links"
4. Verify emails are sent
5. Click scheduling link
6. Candidate should see available slots

## Missing Piece: Availability Slots

The backend requires availability slots to exist. You need to either:
1. Create slots manually via UI (if available)
2. Create slots programmatically
3. Auto-generate slots when creating AI calls

**Backend check:**
```sql
SELECT * FROM "availability_slots" WHERE job_id = 'your-job-id' AND type = 'AI_CALL';
```

If no slots exist, the scheduling link generation will fail with:
"No available slots found. Please create availability slots first."

