# Changes Implemented Today

## Scheduling & Booking System

- **AI Call Scheduling**: Recruiters can create availability slots for AI screening calls. Slots are candidate-friendly and not tied to recruiter calendars.
- **Interview Scheduling**: Similar slot-based system for human interviews, with shared availability between HR and candidates.
- **Candidate Self-Service Portal**: Candidates receive email invites with booking links. They can pick slots and reschedule without logging in.
- **Email Notifications**: Automated emails sent for AI call invites, interview invites, confirmations, and reschedules. Phone numbers only used for AI dialing.

## Sourcing Improvements

- **Confidence-Based Filtering**: All sourced candidates get an AI confidence score (45-90). Only HIGH confidence (75+) candidates automatically receive outreach emails.
- **Cost Savings**: Low and medium confidence profiles are stored but don't trigger emails, saving on email costs.
- **Confidence Display**: Job workflow shows breakdown of HIGH/MEDIUM/LOW candidates. Each candidate card displays confidence badge and score.

## AI Call Enhancements

- **Categorical Ratings**: AI calls now generate structured ratings for:
  - Communication quality
  - Technical depth
  - Motivation/enthusiasm
- **Rating Display**: Call list shows these ratings as badges for quick recruiter review.

## Database Schema Updates

- Added `scrapedConfidence` and `scrapedConfidenceScore` fields to Candidate model
- Added `categoricalRatings` JSON field to AICall model
- Added `AvailabilitySlot` model for managing booking slots
- Added booking/reschedule token fields to AICall and Interview models

## UI Updates

- Job Detail page now shows confidence breakdown in sourcing step
- Candidate pipeline displays confidence badges on each card
- AI Call scheduler panel with slot management
- Call list shows categorical ratings for completed calls
- Clear messaging that AI slots are for candidate convenience, not recruiter calendars

