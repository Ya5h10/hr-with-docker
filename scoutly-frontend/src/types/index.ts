// User & Auth Types
export type UserRole = 'SUPER_ADMIN' | 'CONSULTANCY_ADMIN' | 'CONSULTANCY_RECRUITER' | 'CONSULTANCY_VIEWER' | 'CLIENT_ADMIN' | 'CLIENT_INTERVIEWER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  consultancy_id: string;
  avatar_url?: string;
  phone?: string;
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Candidate Types
export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type AICategoryRating = 'EXCELLENT' | 'STRONG' | 'AVERAGE' | 'IMPROVEMENT';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  current_role?: string;
  current_company?: string;
  location?: string;
  experience_years?: number;
  skills: Skill[];
  match_score: number;
  stage: string;
  pipeline_stage?: CandidatePipelineStage;
  job_id: string;
  job_title?: string;
  source: 'SOURCED' | 'APPLIED' | 'AI_SOURCING';
  avatar_url?: string;
  resume_url?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  salary_expectation?: number;
  notice_period?: string;
  education: Education[];
  experience: Experience[];
  certifications: Certification[];
  languages: Language[];
  created_at: string;
  updated_at: string;
  scraped_confidence?: ConfidenceLevel;
  scraped_confidence_score?: number;
}

export interface Skill {
  name: string;
  level: number; // 0-100
  years_experience?: number;
  category: 'technical' | 'soft' | 'domain' | 'language' | 'tool';
  endorsed?: boolean;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  start_date: string;
  end_date?: string;
  current: boolean;
  grade?: string;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location?: string;
  start_date: string;
  end_date?: string;
  current: boolean;
  description?: string;
  achievements?: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuing_organization: string;
  issue_date: string;
  expiry_date?: string;
  credential_id?: string;
  credential_url?: string;
}

export interface Language {
  name: string;
  proficiency: 'basic' | 'conversational' | 'professional' | 'native';
}

// Candidate Activity Types
export interface CandidateActivity {
  id: string;
  candidate_id: string;
  type: 'stage_change' | 'note_added' | 'email_sent' | 'call_made' | 'interview_scheduled' | 'document_uploaded' | 'score_updated';
  title: string;
  description: string;
  user_name: string;
  user_avatar?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

// Score History
export interface ScoreHistory {
  date: string;
  score: number;
  layer: string;
}

// AI Insights
export interface AIInsight {
  type: 'strength' | 'weakness' | 'recommendation' | 'risk';
  title: string;
  description: string;
  confidence: number; // 0-100
  impact: 'high' | 'medium' | 'low';
}

// Candidate Note
export interface CandidateNote {
  id: string;
  candidate_id: string;
  content: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

// Notification Types
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

// Credit Types (Legacy - kept for backward compatibility)
export interface LegacyCreditTransaction {
  id: string;
  user_id: string;
  type: 'purchase' | 'deduction' | 'refund';
  amount: number;
  description: string;
  balance_after: number;
  created_at: string;
}

export interface CreditState {
  balance: number;
  transactions: LegacyCreditTransaction[];
}

// Job Types
export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'PAUSED';
export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'TEMPORARY';
export type ExperienceLevel = 'ENTRY' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE';
export type WorkLocation = 'REMOTE' | 'ONSITE' | 'HYBRID';
export type SourceMethod = 'PLATFORM' | 'SOURCING' | 'HYBRID';
export type JobWorkflowStep = 'SOURCE' | 'CANDIDATES' | 'AI_CALLS' | 'INTERVIEWS' | 'OFFER' | 'ONBOARDING';
export type CandidatePipelineStage =
  | 'NEW'
  | 'SCORED'
  | 'AI_SCHEDULED'
  | 'AI_COMPLETED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED';

export type AvailabilityType = 'AI_CALL' | 'INTERVIEW';
export type AvailabilityStatus = 'AVAILABLE' | 'HELD' | 'BOOKED' | 'CANCELLED';

export interface Job {
  id: string;
  title: string;
  description: string;
  department: string;
  location: string;
  work_location: WorkLocation;
  job_type: JobType;
  experience_level: ExperienceLevel;
  status: JobStatus;
  
  // Compensation
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  
  // Requirements
  required_skills: string[];
  preferred_skills: string[];
  required_experience_years: number;
  education_requirement?: string;
  certifications_required?: string[];
  
  // Job Details
  responsibilities: string[];
  benefits: string[];
  team_size?: number;
  reports_to?: string;
  
  // Application Settings
  application_deadline?: string;
  start_date?: string;
  positions_available: number;
  
  // Hiring Team
  hiring_manager_id: string;
  hiring_manager_name?: string;
  recruiter_ids: string[];
  
  // Metadata
  consultancy_id: string;
  client_id?: string;
  client_name?: string;
  
  // Stats
  total_applicants: number;
  active_applicants: number;
  interviews_scheduled: number;
  offers_made: number;
  hired_count: number;
  
  // Timestamps
  created_at: string;
  updated_at: string;
  published_at?: string;
  closed_at?: string;
  
  // SEO & External
  job_board_url?: string;
  external_job_id?: string;
  is_featured: boolean;
  
  // Tags
  tags: string[];
  source_method?: SourceMethod | null;
  current_step?: JobWorkflowStep;
  workflow_progress?: number;
  pipeline_summary?: Record<string, number>;
  spreadsheet_id?: string;
}

export interface AvailabilitySlot {
  id: string;
  jobId: string;
  candidateId?: string;
  candidate?: {
    id: string;
    name: string;
    email?: string;
  } | null;
  type: AvailabilityType;
  status: AvailabilityStatus;
  start: string;
  end: string;
  holdsUntil?: string;
  aiCallId?: string;
  interviewId?: string;
  metadata?: Record<string, any>;
}

export interface JobFilters {
  search?: string;
  status?: JobStatus[];
  department?: string[];
  location?: string[];
  work_location?: WorkLocation[];
  job_type?: JobType[];
  experience_level?: ExperienceLevel[];
  hiring_manager_id?: string;
  client_id?: string;
  salary_min?: number;
  salary_max?: number;
  created_after?: string;
  created_before?: string;
}

export interface JobStats {
  total_jobs: number;
  published_jobs: number;
  draft_jobs: number;
  closed_jobs: number;
  total_applicants: number;
  applicants_this_week: number;
  avg_time_to_fill: number | null; // in days
  avg_time_to_fill_change: number | null;
  jobs_filled_this_month: number;
  jobs_created_this_month: number;
}

export interface JobWorkflowStepperItem {
  id: JobWorkflowStep;
  label: string;
  number: number;
  status: 'completed' | 'active' | 'upcoming';
}

export interface JobSourceStatus {
  method: SourceMethod | null;
  label: string;
  autoScrapeIntervalMinutes?: number;
  scrapedApplicants?: number;
  candidatesFound?: number;
  scoredCandidates?: number;
  readyForCampaign?: boolean;
  lastSyncAt: string;
}

export interface JobCandidateSummary {
  id: string;
  name: string;
  email: string;
  source?: string;
  skills?: string[];
  pipelineStage: CandidatePipelineStage;
  matchScore?: number;
  stage?: string;
  scrapedConfidence?: ConfidenceLevel;
  scrapedConfidenceScore?: number;
  recruiter?: {
    id: string;
    name: string;
    email?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface JobCallSummary {
  id: string;
  status: CallStatus;
  scheduledAt?: string;
  completedAt?: string;
  createdAt: string;
  duration?: number;
  aiScore?: number;
  purpose?: CallPurpose;
  categoricalRatings?: Record<string, AICategoryRating>;
  candidate: {
    id: string;
    name: string;
    email?: string;
    matchScore?: number;
  };
}

export interface JobInterviewSummary {
  id: string;
  status: InterviewStatus;
  scheduledAt: string;
  duration: number;
  type: InterviewType;
  platform?: MeetingPlatform;
  meetingLink?: string;
  candidate: {
    id: string;
    name: string;
    email?: string;
  };
}

export interface JobCommunicationSummary {
  id: string;
  type: MessageType;
  status: MessageStatus;
  direction: MessageDirection;
  subject?: string;
  createdAt: string;
  campaignId?: string;
  candidate?: {
    id: string;
    name: string;
    email?: string;
  };
  user?: {
    id: string;
    name: string;
  };
}

export interface JobCampaignSummary {
  id: string;
  name: string;
  status: CampaignStatus;
  type: CampaignType;
  createdAt: string;
  scheduledAt?: string;
  updatedAt: string;
  recipientCount: number;
}

export interface JobWorkflowSummary {
  pipeline: Record<CandidatePipelineStage, number>;
  aiCalls: {
    scheduled: number;
    completed: number;
  };
  interviews: {
    upcoming: number;
    completed: number;
  };
  communications: {
    total: number;
    automated: number;
    inbound: number;
  };
  campaigns: {
    total: number;
    active: number;
    completed: number;
  };
  confidence: Record<ConfidenceLevel, number>;
}

export interface JobWorkflowResponse {
  job: Job & {
    source_method?: SourceMethod | null;
    current_step?: JobWorkflowStep;
  };
  workflow: {
    stepper: JobWorkflowStepperItem[];
    currentStep: JobWorkflowStep;
    sourceStatus: JobSourceStatus | null;
    sourceMethod: SourceMethod | null;
  };
  summary: JobWorkflowSummary;
  candidates: JobCandidateSummary[];
  aiCalls: JobCallSummary[];
  interviews: JobInterviewSummary[];
  communications: JobCommunicationSummary[];
  campaigns: JobCampaignSummary[];
  availability: {
    aiCalls: AvailabilitySlot[];
    interviews: AvailabilitySlot[];
  };
}

export type CalendarEventType = 'AI_CALL' | 'INTERVIEW';

export interface JobCalendarEvent {
  id: string;
  type: CalendarEventType;
  jobId: string;
  jobTitle?: string;
  candidate: {
    id: string;
    name: string;
    email?: string;
  };
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  color: string;
  interviewType?: InterviewType;
  platform?: MeetingPlatform;
  meetingLink?: string;
}

export interface BookingDetails {
  type: AvailabilityType;
  job: {
    id: string;
    title: string;
  };
  candidate: {
    id: string;
    name: string;
    email?: string;
  };
  slots: AvailabilitySlot[];
  confirmedSlotId?: string | null;
}

export interface CreateJobData {
  title: string;
  description: string;
  department: string;
  location: string;
  work_location: WorkLocation;
  job_type: JobType;
  experience_level: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  required_skills: string[];
  preferred_skills?: string[];
  required_experience_years: number;
  education_requirement?: string;
  certifications_required?: string[];
  responsibilities: string[];
  benefits?: string[];
  team_size?: number;
  reports_to?: string;
  application_deadline?: string;
  start_date?: string;
  positions_available: number;
  hiring_manager_id?: string;
  recruiter_ids?: string[];
  client_id?: string;
  tags?: string[];
  source_method?: SourceMethod;
}

export interface UpdateJobData extends Partial<CreateJobData> {
  status?: JobStatus;
}

// Client Portal Types
export type FeedbackStatus = 'PENDING' | 'SUBMITTED' | 'REVIEWED';
export type FeedbackType = 'SHORTLIST_REVIEW' | 'INTERVIEW_FEEDBACK' | 'FINAL_DECISION';
export type CandidateDecision = 'APPROVED' | 'REJECTED' | 'MAYBE' | 'PENDING';

export interface ClientFeedback {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_avatar?: string;
  job_id: string;
  job_title: string;
  client_id: string;
  client_name: string;
  type: FeedbackType;
  decision: CandidateDecision;
  rating?: number; // 1-5 stars
  strengths: string[];
  concerns: string[];
  comments: string;
  interview_notes?: string;
  would_hire: boolean;
  status: FeedbackStatus;
  submitted_by: string;
  submitted_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
}

export interface ShortlistedCandidate {
  id: string;
  candidate_id: string;
  job_id: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    current_role?: string;
    current_company?: string;
    location?: string;
    avatar_url?: string;
    resume_url?: string;
    linkedin_url?: string;
    match_score: number;
    experience_years?: number;
  };
  shortlisted_at: string;
  shortlisted_by: string;
  recruiter_notes?: string;
  client_feedback?: ClientFeedback;
  interview_scheduled?: {
    date: string;
    time: string;
    type: string;
    meeting_link?: string;
  };
  status: 'NEW' | 'REVIEWED' | 'INTERVIEW_SCHEDULED' | 'INTERVIEWED' | 'APPROVED' | 'REJECTED';
}

export interface ClientJob {
  id: string;
  client_name: string;
  title: string;
  department: string;
  location: string;
  description: string;
  required_skills: string[];
  experience_level: ExperienceLevel;
  salary_range?: string;
  shortlisted_count: number;
  interviewed_count: number;
  approved_count: number;
  rejected_count: number;
  pending_feedback_count: number;
  created_at: string;
  updated_at: string;
}

export interface ClientDashboardStats {
  total_jobs: number;
  active_jobs: number;
  total_shortlisted: number;
  pending_review: number;
  interviews_scheduled: number;
  approved_candidates: number;
  avg_time_to_feedback: number; // in hours
}

export interface ClientReport {
  id: string;
  job_id: string;
  job_title: string;
  report_type: 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  period_start: string;
  period_end: string;
  metrics: {
    candidates_reviewed: number;
    feedback_submitted: number;
    interviews_completed: number;
    offers_approved: number;
    avg_response_time: number;
    satisfaction_score?: number;
  };
  generated_at: string;
  pdf_url?: string;
}

export interface CreateFeedbackData {
  candidate_id: string;
  job_id: string;
  type: FeedbackType;
  decision: CandidateDecision;
  rating?: number;
  strengths: string[];
  concerns: string[];
  comments: string;
  interview_notes?: string;
  would_hire: boolean;
}

// Campaign Types
export type CampaignType = 'EMAIL' | 'SMS' | 'LINKEDIN' | 'WHATSAPP';
export type CampaignStatus = 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
export type RecipientStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'OPENED' | 'CLICKED' | 'REPLIED' | 'BOUNCED' | 'FAILED';

export interface Campaign {
  id: string;
  name: string;
  description: string;
  type: CampaignType;
  status: CampaignStatus;
  
  // Job Association
  job_id?: string;
  job_title?: string;
  
  // Template
  template_id?: string;
  subject?: string; // For email
  message: string;
  
  // Personalization
  personalization_fields: string[]; // e.g., ['firstName', 'jobTitle', 'companyName']
  
  // Recipients
  target_audience: {
    candidate_ids?: string[];
    filters?: {
      skills?: string[];
      location?: string[];
      experience_min?: number;
      experience_max?: number;
      current_stage?: string[];
    };
  };
  total_recipients: number;
  
  // Scheduling
  schedule_type: 'IMMEDIATE' | 'SCHEDULED' | 'RECURRING';
  scheduled_at?: string;
  recurring_pattern?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    interval: number;
    end_date?: string;
  };
  
  // Analytics
  stats: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    replied: number;
    bounced: number;
    failed: number;
    unsubscribed: number;
  };
  
  // Settings
  settings: {
    track_opens: boolean;
    track_clicks: boolean;
    send_from_name: string;
    send_from_email?: string;
    send_from_phone?: string;
    reply_to_email?: string;
    throttle_rate?: number; // messages per hour
  };
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
  
  // Credits
  estimated_credits: number;
  credits_used: number;
}

export interface CampaignRecipient {
  id: string;
  campaign_id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email?: string;
  candidate_phone?: string;
  status: RecipientStatus;
  personalized_message: string;
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  clicked_at?: string;
  replied_at?: string;
  bounced_reason?: string;
  error_message?: string;
}

export interface CampaignTemplate {
  id: string;
  name: string;
  description: string;
  type: CampaignType;
  category: 'SOURCING' | 'FOLLOW_UP' | 'INTERVIEW_INVITE' | 'OFFER' | 'REJECTION' | 'CUSTOM';
  subject?: string;
  message: string;
  personalization_fields: string[];
  preview_text?: string;
  is_default: boolean;
  usage_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCampaignData {
  name: string;
  description: string;
  type: CampaignType;
  job_id?: string;
  template_id?: string;
  subject?: string;
  message: string;
  target_audience: Campaign['target_audience'];
  schedule_type: 'IMMEDIATE' | 'SCHEDULED' | 'RECURRING';
  scheduled_at?: string;
  recurring_pattern?: Campaign['recurring_pattern'];
  settings: Campaign['settings'];
}

export interface CampaignAnalytics {
  campaign_id: string;
  overview: {
    total_recipients: number;
    delivery_rate: number;
    open_rate: number;
    click_rate: number;
    reply_rate: number;
    bounce_rate: number;
  };
  timeline: {
    date: string;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    replied: number;
  }[];
  top_links: {
    url: string;
    clicks: number;
  }[];
  device_stats: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  location_stats: {
    country: string;
    opens: number;
  }[];
}

// AI Call Types
export type CallStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'NO_ANSWER';
export type CallType = 'OUTBOUND' | 'INBOUND';
export type CallPurpose = 'SCREENING' | 'SOURCING' | 'INTERVIEW' | 'FOLLOW_UP' | 'OFFER' | 'CUSTOM';
export type SentimentType = 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'MIXED';

export interface AICall {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_phone: string;
  job_id?: string;
  job_title?: string;
  
  // Call Details
  type: CallType;
  purpose: CallPurpose;
  status: CallStatus;
  
  // AI Configuration
  ai_script_id?: string;
  ai_voice: string; // 'alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'
  ai_language: string; // 'en-US', 'en-GB', etc.
  ai_instructions: string;
  
  // Call Data
  phone_number: string;
  duration_seconds: number;
  recording_url?: string;
  transcript?: CallTranscript[];
  
  // Scheduling
  scheduled_at?: string;
  started_at?: string;
  ended_at?: string;
  
  // Analysis
  sentiment?: SentimentType;
  sentiment_score?: number; // -1 to 1
  ai_score?: number; // 0-100, how well candidate performed
  key_points?: string[];
  red_flags?: string[];
  questions_asked?: number;
  questions_answered?: number;
  
  // Outcome
  next_steps?: string;
  follow_up_required: boolean;
  interview_recommended: boolean;
  rejection_reason?: string;
  
  // Metadata
  cost_credits: number;
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  
  // Technical
  call_sid?: string; // Twilio/provider call ID
  error_message?: string;
}

export interface CallTranscript {
  id: string;
  speaker: 'AI' | 'CANDIDATE';
  text: string;
  timestamp: number; // seconds from start
  confidence?: number; // 0-1
  sentiment?: SentimentType;
}

export interface AIScript {
  id: string;
  name: string;
  description: string;
  purpose: CallPurpose;
  
  // Script Content
  introduction: string;
  questions: ScriptQuestion[];
  closing: string;
  
  // Configuration
  max_duration_minutes: number;
  voice: string;
  language: string;
  
  // Conditional Logic
  follow_up_rules?: {
    condition: string;
    action: string;
  }[];
  
  // Metadata
  is_default: boolean;
  usage_count: number;
  avg_score?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ScriptQuestion {
  id: string;
  question: string;
  type: 'OPEN_ENDED' | 'YES_NO' | 'RATING' | 'MULTIPLE_CHOICE';
  options?: string[];
  required: boolean;
  order: number;
  scoring_weight?: number;
  expected_answer?: string;
}

export interface CreateCallData {
  candidate_id: string;
  job_id?: string;
  purpose: CallPurpose;
  ai_script_id?: string;
  ai_voice?: string;
  ai_language?: string;
  ai_instructions: string;
  phone_number: string;
  scheduled_at?: string;
}

export interface CallAnalytics {
  total_calls: number;
  completed_calls: number;
  failed_calls: number;
  avg_duration_seconds: number;
  avg_ai_score: number;
  success_rate: number;
  interview_recommendation_rate: number;
  
  by_purpose: {
    purpose: CallPurpose;
    count: number;
    avg_score: number;
  }[];
  
  sentiment_distribution: {
    positive: number;
    neutral: number;
    negative: number;
    mixed: number;
  };
  
  timeline: {
    date: string;
    calls_made: number;
    successful: number;
  }[];
}

export interface CallScoring {
  overall_score: number;
  communication_score: number;
  technical_score: number;
  enthusiasm_score: number;
  professionalism_score: number;
  response_quality_score: number;
  
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

// Interview Types
export type InterviewStatus = 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED';
export type InterviewType = 'PHONE_SCREEN' | 'VIDEO' | 'ONSITE' | 'TECHNICAL' | 'BEHAVIORAL' | 'PANEL' | 'FINAL' | 'CULTURE_FIT';
export type InterviewMode = 'PHONE' | 'VIDEO' | 'IN_PERSON' | 'HYBRID';
export type MeetingPlatform = 'ZOOM' | 'GOOGLE_MEET' | 'MICROSOFT_TEAMS' | 'PHONE' | 'IN_PERSON' | 'OTHER';
export type TimeZone = 'America/New_York' | 'America/Chicago' | 'America/Denver' | 'America/Los_Angeles' | 'Europe/London' | 'UTC';
export type ReminderType = 'EMAIL' | 'SMS' | 'PUSH' | 'CALENDAR';

export interface Interview {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  candidate_phone?: string;
  candidate_avatar?: string;
  
  job_id: string;
  job_title: string;
  
  // Interview Details
  title: string;
  description?: string;
  type: InterviewType;
  mode: InterviewMode;
  status: InterviewStatus;
  
  // Scheduling
  scheduled_at: string;
  duration_minutes: number;
  timezone: TimeZone;
  end_time: string; // Calculated
  
  // Location/Platform
  platform?: MeetingPlatform;
  meeting_link?: string;
  meeting_id?: string;
  meeting_password?: string;
  location?: string; // For in-person
  room?: string;
  
  // Participants
  interviewers: Interviewer[];
  organizer_id: string;
  organizer_name: string;
  
  // Preparation
  preparation_notes?: string;
  topics_to_cover?: string[];
  questions?: InterviewQuestion[];
  documents?: string[]; // URLs to relevant docs
  
  // Results
  feedback?: InterviewFeedback[];
  overall_rating?: number; // 1-5
  decision?: 'STRONG_YES' | 'YES' | 'MAYBE' | 'NO' | 'STRONG_NO';
  next_round?: boolean;
  
  // Calendar Integration
  google_event_id?: string;
  outlook_event_id?: string;
  calendar_synced: boolean;
  
  // Reminders
  reminders_sent: boolean;
  reminder_times: string[]; // When to send reminders
  
  // Conflicts
  has_conflicts: boolean;
  conflicts?: InterviewConflict[];
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  rescheduled_from?: string; // Original interview ID
  
  // Recording
  recording_url?: string;
  recording_duration?: number;
  transcript_url?: string;
  
  // Notes
  internal_notes?: string;
}

export interface Interviewer {
  id: string;
  user_id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  title?: string;
  
  // Availability
  is_available: boolean;
  conflicts?: string[];
  
  // Participation
  accepted: boolean;
  response_status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'TENTATIVE';
  responded_at?: string;
  
  // Feedback
  has_submitted_feedback: boolean;
  feedback_id?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'TECHNICAL' | 'BEHAVIORAL' | 'CULTURAL' | 'EXPERIENCE' | 'SITUATIONAL';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  expected_duration_minutes: number;
  interviewer_id?: string;
  answer?: string;
  notes?: string;
}

export interface InterviewFeedback {
  id: string;
  interview_id: string;
  interviewer_id: string;
  interviewer_name: string;
  
  // Ratings (1-5)
  technical_skills: number;
  communication_skills: number;
  problem_solving: number;
  cultural_fit: number;
  overall_rating: number;
  
  // Decision
  recommendation: 'STRONG_YES' | 'YES' | 'MAYBE' | 'NO' | 'STRONG_NO';
  
  // Feedback
  strengths: string[];
  weaknesses: string[];
  key_observations: string[];
  concerns: string[];
  detailed_feedback: string;
  
  // Questions
  questions_asked?: string[];
  answers_quality?: number; // 1-5
  
  // Follow-up
  next_steps?: string;
  additional_interviews_needed: boolean;
  recommended_focus_areas?: string[];
  
  // Metadata
  submitted_at: string;
  time_to_submit_hours: number;
}

export interface InterviewConflict {
  type: 'INTERVIEWER_BUSY' | 'ROOM_BOOKED' | 'CANDIDATE_UNAVAILABLE' | 'OVERLAPPING_INTERVIEW';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  conflicting_event_id?: string;
  conflicting_event_title?: string;
  affected_participant?: string;
  suggestions?: string[];
}

export interface CreateInterviewData {
  candidate_id: string;
  job_id: string;
  title: string;
  description?: string;
  type: InterviewType;
  mode: InterviewMode;
  scheduled_at: string;
  duration_minutes: number;
  timezone: TimeZone;
  platform?: MeetingPlatform;
  location?: string;
  room?: string;
  interviewer_ids: string[];
  preparation_notes?: string;
  topics_to_cover?: string[];
  reminder_times?: number[]; // Minutes before interview
}

export interface UpdateInterviewData extends Partial<CreateInterviewData> {
  status?: InterviewStatus;
  meeting_link?: string;
  meeting_id?: string;
  meeting_password?: string;
}

export interface RescheduleInterviewData {
  scheduled_at: string;
  duration_minutes?: number;
  reason: string;
  notify_participants: boolean;
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
  is_available: boolean;
  interviewer_ids?: string[];
  conflicts?: string[];
}

export interface InterviewerAvailability {
  user_id: string;
  name: string;
  email: string;
  avatar?: string;
  
  // Daily availability
  available_slots: AvailabilitySlot[];
  busy_slots: {
    start_time: string;
    end_time: string;
    event_title: string;
  }[];
  
  // General availability
  working_hours: {
    start: string; // HH:MM
    end: string;
  };
  timezone: TimeZone;
  
  // Preferences
  max_interviews_per_day: number;
  interviews_today: number;
  preferred_interview_types?: InterviewType[];
}

export interface CalendarIntegration {
  id: string;
  user_id: string;
  provider: 'GOOGLE' | 'MICROSOFT' | 'APPLE' | 'OTHER';
  email: string;
  
  // OAuth
  access_token: string;
  refresh_token: string;
  token_expires_at: string;
  
  // Settings
  is_primary: boolean;
  sync_enabled: boolean;
  auto_create_events: boolean;
  auto_update_events: boolean;
  
  // Sync Status
  last_synced_at?: string;
  sync_status: 'SYNCED' | 'SYNCING' | 'ERROR' | 'DISCONNECTED';
  sync_error?: string;
  
  // Metadata
  connected_at: string;
  updated_at: string;
}

export interface InterviewStats {
  total_interviews: number;
  upcoming_interviews: number;
  completed_interviews: number;
  cancelled_interviews: number;
  no_shows: number;
  
  avg_duration_minutes: number;
  avg_rating: number;
  avg_time_to_feedback_hours: number;
  
  by_type: {
    type: InterviewType;
    count: number;
    avg_rating: number;
  }[];
  
  by_decision: {
    decision: string;
    count: number;
    percentage: number;
  }[];
  
  interviewer_stats: {
    user_id: string;
    name: string;
    interviews_conducted: number;
    avg_rating_given: number;
    feedback_response_rate: number;
  }[];
  
  timeline: {
    date: string;
    scheduled: number;
    completed: number;
    cancelled: number;
  }[];
  
  conversion_rate: number; // % that move forward
}

export interface InterviewFilters {
  status?: InterviewStatus[];
  type?: InterviewType[];
  mode?: InterviewMode[];
  date_from?: string;
  date_to?: string;
  candidate_id?: string;
  job_id?: string;
  interviewer_id?: string;
  search?: string;
}

export interface BulkScheduleRequest {
  candidate_ids: string[];
  job_id: string;
  type: InterviewType;
  mode: InterviewMode;
  duration_minutes: number;
  interviewer_ids: string[];
  preferred_date_range: {
    start: string;
    end: string;
  };
  timezone: TimeZone;
}

// Communication Types
export type MessageType = 'EMAIL' | 'SMS' | 'WHATSAPP';
export type MessageStatus = 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'BOUNCED';
export type MessageDirection = 'INBOUND' | 'OUTBOUND';
export type ThreadStatus = 'ACTIVE' | 'ARCHIVED' | 'SPAM';

export interface Message {
  id: string;
  type: MessageType;
  direction: MessageDirection;
  status: MessageStatus;
  
  // Participants
  from_user_id?: string;
  from_name: string;
  from_email?: string;
  from_phone?: string;
  
  to_candidate_id?: string;
  to_name: string;
  to_email?: string;
  to_phone?: string;
  
  // Content
  subject?: string; // For emails
  body: string;
  plain_text?: string;
  html_content?: string;
  
  // Attachments
  attachments?: MessageAttachment[];
  
  // Threading
  thread_id: string;
  in_reply_to?: string;
  reply_count: number;
  
  // Context
  job_id?: string;
  job_title?: string;
  campaign_id?: string;
  campaign_name?: string;
  
  // Tracking
  opened_at?: string;
  clicked_at?: string;
  open_count: number;
  click_count: number;
  
  // Scheduling
  scheduled_at?: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  failed_at?: string;
  
  // Error handling
  error_message?: string;
  bounce_reason?: string;
  
  // Templates
  template_id?: string;
  template_name?: string;
  variables?: Record<string, string>;
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  
  // Provider
  provider?: 'SENDGRID' | 'TWILIO' | 'AWS_SES' | 'MAILGUN';
  provider_message_id?: string;
  
  // SMS specific
  sms_segments?: number;
  sms_cost?: number;
  
  // Flags
  is_starred: boolean;
  is_archived: boolean;
  is_spam: boolean;
}

export interface MessageThread {
  id: string;
  
  // Participants
  candidate_id: string;
  candidate_name: string;
  candidate_email?: string;
  candidate_phone?: string;
  candidate_avatar?: string;
  
  // Thread info
  subject?: string;
  preview: string;
  message_count: number;
  
  // Latest message
  last_message_at: string;
  last_message_from: string;
  last_message_preview: string;
  
  // Status
  status: ThreadStatus;
  has_unread: boolean;
  unread_count: number;
  
  // Context
  job_id?: string;
  job_title?: string;
  
  // Flags
  is_starred: boolean;
  is_archived: boolean;
  
  // Participants
  participants: {
    user_id: string;
    name: string;
    email?: string;
    avatar?: string;
  }[];
  
  // Metadata
  created_at: string;
  updated_at: string;
}

export interface MessageAttachment {
  id: string;
  filename: string;
  size_bytes: number;
  mime_type: string;
  url: string;
  thumbnail_url?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  description?: string;
  type: MessageType;
  category: 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'REJECTION' | 'FOLLOW_UP' | 'GENERAL' | 'CUSTOM';
  
  // Content
  subject?: string; // For emails
  body: string;
  plain_text?: string;
  html_content?: string;
  
  // Variables
  variables: TemplateVariable[];
  
  // Usage
  usage_count: number;
  last_used_at?: string;
  
  // Settings
  is_default: boolean;
  is_system: boolean;
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface TemplateVariable {
  key: string;
  label: string;
  description?: string;
  default_value?: string;
  required: boolean;
  type: 'TEXT' | 'NUMBER' | 'DATE' | 'URL';
}

export interface SendMessageData {
  type: MessageType;
  to_candidate_id?: string;
  to_email?: string;
  to_phone?: string;
  subject?: string;
  body: string;
  html_content?: string;
  template_id?: string;
  variables?: Record<string, string>;
  attachments?: File[];
  job_id?: string;
  campaign_id?: string;
  scheduled_at?: string;
  thread_id?: string;
}

export interface BulkMessageData {
  type: MessageType;
  recipient_ids: string[]; // Candidate IDs
  subject?: string;
  body: string;
  html_content?: string;
  template_id?: string;
  variables_map?: Record<string, Record<string, string>>; // candidate_id -> variables
  job_id?: string;
  scheduled_at?: string;
}

export interface MessageFilters {
  type?: MessageType[];
  status?: MessageStatus[];
  direction?: MessageDirection[];
  date_from?: string;
  date_to?: string;
  candidate_id?: string;
  job_id?: string;
  campaign_id?: string;
  search?: string;
  is_starred?: boolean;
  is_unread?: boolean;
  thread_id?: string;
}

export interface CommunicationStats {
  total_messages: number;
  emails_sent: number;
  sms_sent: number;
  
  // Status breakdown
  delivered: number;
  opened: number;
  clicked: number;
  failed: number;
  bounced: number;
  
  // Rates
  delivery_rate: number;
  open_rate: number;
  click_rate: number;
  bounce_rate: number;
  
  // Response
  response_rate: number;
  avg_response_time_hours: number;
  
  // By type
  by_type: {
    type: MessageType;
    count: number;
    delivered: number;
    opened: number;
  }[];
  
  // Timeline
  timeline: {
    date: string;
    sent: number;
    delivered: number;
    opened: number;
  }[];
  
  // Templates
  top_templates: {
    template_id: string;
    template_name: string;
    usage_count: number;
    open_rate: number;
  }[];
}

export interface InboxSettings {
  user_id: string;
  
  // Notifications
  email_notifications: boolean;
  push_notifications: boolean;
  notification_sound: boolean;
  
  // Auto-reply
  auto_reply_enabled: boolean;
  auto_reply_message?: string;
  
  // Signature
  email_signature?: string;
  
  // Display
  messages_per_page: number;
  default_view: 'INBOX' | 'THREADS' | 'SENT';
  
  // Filters
  show_archived: boolean;
  show_spam: boolean;
  
  updated_at: string;
}

export interface QuickReply {
  id: string;
  name: string;
  shortcut: string;
  message: string;
  type: MessageType;
  
  usage_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EmailProvider {
  id: string;
  user_id: string;
  provider: 'GMAIL' | 'OUTLOOK' | 'IMAP' | 'EXCHANGE';
  email: string;
  
  // OAuth
  access_token?: string;
  refresh_token?: string;
  token_expires_at?: string;
  
  // IMAP/SMTP
  imap_host?: string;
  imap_port?: number;
  smtp_host?: string;
  smtp_port?: number;
  
  // Settings
  is_primary: boolean;
  sync_enabled: boolean;
  
  // Status
  sync_status: 'SYNCED' | 'SYNCING' | 'ERROR' | 'DISCONNECTED';
  last_synced_at?: string;
  sync_error?: string;
  
  connected_at: string;
  updated_at: string;
}

// Credit System Types
export type TransactionType = 'PURCHASE' | 'USAGE' | 'REFUND' | 'BONUS' | 'ADJUSTMENT' | 'TRANSFER';
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
export type PaymentMethodType = 'CREDIT_CARD' | 'DEBIT_CARD' | 'BANK_TRANSFER' | 'PAYPAL' | 'STRIPE' | 'INVOICE';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED' | 'DISPUTED';
export type UsageCategory = 'AI_SCREENING' | 'AI_CALLS' | 'SMS' | 'EMAIL' | 'BACKGROUND_CHECK' | 'JOB_POSTING' | 'RESUME_PARSING' | 'OTHER';
export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY' | 'ONE_TIME';
export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'SUSPENDED' | 'TRIAL';

export interface CreditBalance {
  user_id: string;
  organization_id: string;
  
  // Balance
  current_balance: number;
  total_purchased: number;
  total_used: number;
  total_bonus: number;
  
  // Limits
  credit_limit?: number;
  low_balance_threshold: number;
  auto_recharge_enabled: boolean;
  auto_recharge_amount?: number;
  auto_recharge_threshold?: number;
  
  // Expiry
  has_expiring_credits: boolean;
  expiring_credits?: {
    amount: number;
    expires_at: string;
  }[];
  
  // Metadata
  last_transaction_at?: string;
  updated_at: string;
}

export interface CreditTransaction {
  id: string;
  organization_id: string;
  
  // Transaction details
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  balance_before: number;
  balance_after: number;
  
  // Description
  description: string;
  category?: UsageCategory;
  
  // Related entities
  user_id?: string;
  user_name?: string;
  related_entity_id?: string;
  related_entity_type?: 'CANDIDATE' | 'JOB' | 'CAMPAIGN' | 'CALL' | 'MESSAGE';
  
  // Payment (for purchases)
  payment_id?: string;
  payment_method?: PaymentMethodType;
  payment_status?: PaymentStatus;
  amount_paid?: number;
  currency?: string;
  
  // Refund
  refund_id?: string;
  refund_reason?: string;
  refunded_at?: string;
  
  // Metadata
  created_by?: string;
  created_by_name?: string;
  created_at: string;
  completed_at?: string;
  
  // Additional info
  metadata?: Record<string, any>;
  receipt_url?: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  description: string;
  
  // Credits
  credits: number;
  bonus_credits: number;
  total_credits: number;
  
  // Pricing
  price: number;
  currency: string;
  price_per_credit: number;
  discount_percentage?: number;
  
  // Features
  features: string[];
  is_popular: boolean;
  is_custom: boolean;
  
  // Validity
  validity_days?: number;
  
  // Metadata
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  organization_id: string;
  package_id?: string;
  
  // Plan details
  name: string;
  description?: string;
  credits_per_cycle: number;
  price: number;
  currency: string;
  billing_cycle: BillingCycle;
  
  // Status
  status: SubscriptionStatus;
  is_trial: boolean;
  trial_ends_at?: string;
  
  // Billing
  current_period_start: string;
  current_period_end: string;
  next_billing_date?: string;
  
  // Payment
  payment_method_id?: string;
  payment_method_last4?: string;
  payment_method_brand?: string;
  
  // Auto-renewal
  auto_renew: boolean;
  cancel_at_period_end: boolean;
  cancelled_at?: string;
  cancellation_reason?: string;
  
  // Metadata
  created_at: string;
  updated_at: string;
  
  // Provider
  stripe_subscription_id?: string;
  stripe_customer_id?: string;
}

export interface Payment {
  id: string;
  organization_id: string;
  
  // Payment details
  amount: number;
  currency: string;
  status: PaymentStatus;
  
  // Method
  payment_method: PaymentMethodType;
  payment_method_last4?: string;
  payment_method_brand?: string;
  
  // Related
  transaction_id?: string;
  subscription_id?: string;
  package_id?: string;
  invoice_id?: string;
  
  // Description
  description: string;
  
  // Stripe
  stripe_payment_intent_id?: string;
  stripe_charge_id?: string;
  
  // Status tracking
  attempted_at?: string;
  succeeded_at?: string;
  failed_at?: string;
  failure_reason?: string;
  
  // Receipt
  receipt_url?: string;
  receipt_number?: string;
  
  // Refund
  refunded: boolean;
  refunded_at?: string;
  refund_amount?: number;
  refund_reason?: string;
  
  // Metadata
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  organization_id: string;
  invoice_number: string;
  
  // Amounts
  subtotal: number;
  tax: number;
  total: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  
  // Status
  status: 'DRAFT' | 'OPEN' | 'PAID' | 'VOID' | 'UNCOLLECTIBLE';
  
  // Dates
  invoice_date: string;
  due_date?: string;
  paid_at?: string;
  
  // Line items
  line_items: InvoiceLineItem[];
  
  // Payment
  payment_id?: string;
  subscription_id?: string;
  
  // Files
  pdf_url?: string;
  
  // Billing info
  billing_email: string;
  billing_name: string;
  billing_address?: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
  };
  
  // Notes
  notes?: string;
  
  // Metadata
  created_at: string;
  updated_at: string;
  
  // Provider
  stripe_invoice_id?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  tax_rate?: number;
  tax_amount?: number;
}

export interface UsageStats {
  // Current period
  period_start: string;
  period_end: string;
  
  // Overall usage
  total_credits_used: number;
  credits_remaining: number;
  usage_percentage: number;
  
  // By category
  by_category: {
    category: UsageCategory;
    credits_used: number;
    percentage: number;
    count: number;
  }[];
  
  // Timeline
  daily_usage: {
    date: string;
    credits_used: number;
    by_category: Record<string, number>;
  }[];
  
  // Trends
  avg_daily_usage: number;
  projected_monthly_usage: number;
  days_until_depleted?: number;
  
  // Top consumers
  top_activities: {
    activity: string;
    category: UsageCategory;
    credits_used: number;
    count: number;
  }[];
}

export interface AutoRechargeSettings {
  enabled: boolean;
  threshold: number;
  amount: number;
  package_id?: string;
  payment_method_id: string;
  max_recharges_per_month?: number;
  notification_enabled: boolean;
  
  // Status
  last_recharge_at?: string;
  recharges_this_month: number;
  
  updated_at: string;
}

export interface CreditAlert {
  id: string;
  organization_id: string;
  
  // Alert type
  type: 'LOW_BALANCE' | 'HIGH_USAGE' | 'EXPIRING_CREDITS' | 'FAILED_PAYMENT' | 'AUTO_RECHARGE';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  
  // Message
  title: string;
  message: string;
  
  // Data
  current_balance?: number;
  threshold?: number;
  credits_expiring?: number;
  expires_at?: string;
  
  // Status
  is_read: boolean;
  is_dismissed: boolean;
  
  // Actions
  action_url?: string;
  action_text?: string;
  
  // Metadata
  created_at: string;
  read_at?: string;
  dismissed_at?: string;
}

export interface PurchaseCreditData {
  package_id: string;
  payment_method_id: string;
  billing_email?: string;
  billing_name?: string;
  billing_address?: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
  };
  save_payment_method?: boolean;
}

export interface CreateSubscriptionData {
  package_id: string;
  billing_cycle: BillingCycle;
  payment_method_id: string;
  billing_email: string;
  billing_name: string;
  trial_days?: number;
}

export interface CreditFilters {
  type?: TransactionType[];
  status?: TransactionStatus[];
  category?: UsageCategory[];
  date_from?: string;
  date_to?: string;
  user_id?: string;
  min_amount?: number;
  max_amount?: number;
}

export interface BillingInfo {
  organization_id: string;
  
  // Contact
  billing_email: string;
  billing_name: string;
  billing_phone?: string;
  
  // Address
  address_line1: string;
  address_line2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
  
  // Tax
  tax_id?: string;
  tax_id_type?: string;
  
  // Payment methods
  default_payment_method_id?: string;
  
  updated_at: string;
}

export interface PaymentMethodData {
  id: string;
  organization_id: string;
  
  // Type
  type: PaymentMethodType;
  
  // Card details
  card_brand?: string;
  card_last4?: string;
  card_exp_month?: number;
  card_exp_year?: number;
  
  // Bank details
  bank_name?: string;
  account_last4?: string;
  
  // Status
  is_default: boolean;
  is_expired: boolean;
  
  // Billing
  billing_name: string;
  billing_email?: string;
  
  // Provider
  stripe_payment_method_id?: string;
  
  // Metadata
  created_at: string;
  updated_at: string;
}

// Advanced Search Types
export type SearchType = 'BASIC' | 'ADVANCED' | 'AI' | 'BOOLEAN';
export type SearchResultType = 'CANDIDATE' | 'JOB' | 'COMPANY' | 'ALL';
export type SortOrder = 'RELEVANCE' | 'DATE_DESC' | 'DATE_ASC' | 'NAME_ASC' | 'NAME_DESC' | 'SCORE_DESC' | 'SCORE_ASC';
export type BooleanOperator = 'AND' | 'OR' | 'NOT';

export interface SearchQuery {
  id?: string;
  query: string;
  type: SearchType;
  result_type: SearchResultType;
  
  // Filters
  filters?: SearchFilters;
  
  // Boolean search
  boolean_operators?: BooleanOperator[];
  
  // AI search
  ai_context?: string;
  semantic_search?: boolean;
  
  // Sorting
  sort_by: SortOrder;
  
  // Pagination
  page?: number;
  limit?: number;
  
  // Metadata
  created_at?: string;
  created_by?: string;
}

export interface SearchFilters {
  // Location
  location?: string;
  country?: string[];
  city?: string[];
  remote_only?: boolean;
  willing_to_relocate?: boolean;
  
  // Skills & Experience
  skills?: string[];
  skills_match?: 'ANY' | 'ALL';
  years_of_experience?: {
    min?: number;
    max?: number;
  };
  seniority_level?: string[];
  
  // Education
  education_level?: string[];
  universities?: string[];
  degrees?: string[];
  fields_of_study?: string[];
  
  // Work History
  current_companies?: string[];
  past_companies?: string[];
  current_titles?: string[];
  industries?: string[];
  
  // Availability
  availability?: 'IMMEDIATE' | 'TWO_WEEKS' | 'ONE_MONTH' | 'FLEXIBLE';
  notice_period_days?: {
    min?: number;
    max?: number;
  };
  
  // Compensation
  current_salary?: {
    min?: number;
    max?: number;
    currency?: string;
  };
  expected_salary?: {
    min?: number;
    max?: number;
    currency?: string;
  };
  
  // Job Preferences
  job_types?: string[];
  work_locations?: string[];
  preferred_industries?: string[];
  
  // Status
  candidate_status?: string[];
  pipeline_stage?: string[];
  tags?: string[];
  
  // Source
  source?: string[];
  referred_by?: string;
  
  // Activity
  last_active?: {
    from?: string;
    to?: string;
  };
  created_date?: {
    from?: string;
    to?: string;
  };
  last_contacted?: {
    from?: string;
    to?: string;
  };
  
  // Scores
  match_score?: {
    min?: number;
    max?: number;
  };
  ai_score?: {
    min?: number;
    max?: number;
  };
  
  // Languages
  languages?: string[];
  language_proficiency?: string[];
  
  // Certifications
  certifications?: string[];
  
  // Custom fields
  custom_fields?: Record<string, any>;
}

export interface SearchResult {
  // Result metadata
  id: string;
  type: SearchResultType;
  score: number; // Relevance score 0-100
  
  // Candidate data (for CANDIDATE results)
  candidate?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    title: string;
    location: string;
    skills: string[];
    experience_years: number;
    current_company?: string;
    match_score?: number;
    status: string;
    stage?: string;
  };
  
  // Job data (for JOB results)
  job?: {
    id: string;
    title: string;
    company: string;
    location: string;
    job_type: string;
    posted_date: string;
    applicants_count: number;
  };
  
  // Highlights
  highlights?: {
    field: string;
    matched_text: string;
  }[];
  
  // Reasons for match
  match_reasons?: string[];
  
  // Metadata
  created_at?: string;
  updated_at?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
  
  // Aggregations
  aggregations?: {
    by_location: { location: string; count: number }[];
    by_skills: { skill: string; count: number }[];
    by_experience: { range: string; count: number }[];
    by_company: { company: string; count: number }[];
  };
  
  // Query info
  query_time_ms: number;
  search_type: SearchType;
  
  // Suggestions
  suggestions?: string[];
  did_you_mean?: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  description?: string;
  
  // Search query
  query: SearchQuery;
  
  // Settings
  is_favorite: boolean;
  is_alert_enabled: boolean;
  alert_frequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'INSTANT';
  
  // Results
  result_count?: number;
  last_run_at?: string;
  
  // Sharing
  is_shared: boolean;
  shared_with?: string[];
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  
  // Usage
  run_count: number;
  last_used_at?: string;
}

export interface SearchHistory {
  id: string;
  query: SearchQuery;
  
  // Results
  result_count: number;
  clicked_results?: string[];
  
  // Metadata
  searched_at: string;
  user_id: string;
  user_name: string;
  
  // Saved
  is_saved: boolean;
  saved_search_id?: string;
}

export interface SearchSuggestion {
  text: string;
  type: 'SKILL' | 'TITLE' | 'COMPANY' | 'LOCATION' | 'KEYWORD';
  count?: number;
  confidence?: number;
}

export interface BooleanSearchQuery {
  terms: BooleanSearchTerm[];
  raw_query: string;
}

export interface BooleanSearchTerm {
  field?: string;
  value: string;
  operator?: BooleanOperator;
  exclude?: boolean;
  exact_match?: boolean;
  wildcard?: boolean;
}

export interface AISearchContext {
  role_description?: string;
  required_skills?: string[];
  nice_to_have_skills?: string[];
  company_culture?: string;
  team_description?: string;
  challenges?: string[];
  growth_opportunities?: string[];
}

export interface SearchTemplate {
  id: string;
  name: string;
  description: string;
  category: 'TECHNICAL' | 'SALES' | 'MARKETING' | 'EXECUTIVE' | 'CUSTOM';
  
  // Template query
  query_template: Partial<SearchQuery>;
  
  // Variables
  variables?: {
    name: string;
    label: string;
    type: 'TEXT' | 'NUMBER' | 'SELECT' | 'MULTI_SELECT';
    options?: string[];
    required: boolean;
  }[];
  
  // Metadata
  is_system: boolean;
  usage_count: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SearchAlert {
  id: string;
  saved_search_id: string;
  saved_search_name: string;
  
  // Alert settings
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'INSTANT';
  enabled: boolean;
  
  // Conditions
  min_new_results?: number;
  notify_on_match_score?: number;
  
  // Notifications
  email_enabled: boolean;
  push_enabled: boolean;
  
  // Last alert
  last_sent_at?: string;
  new_results_count?: number;
  
  // Metadata
  created_at: string;
  updated_at: string;
}

export interface CreateSavedSearchData {
  name: string;
  description?: string;
  query: SearchQuery;
  is_favorite?: boolean;
  is_alert_enabled?: boolean;
  alert_frequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'INSTANT';
  is_shared?: boolean;
  shared_with?: string[];
}

export interface BulkActionRequest {
  result_ids: string[];
  action: 'ADD_TO_JOB' | 'ADD_TO_CAMPAIGN' | 'ADD_TAG' | 'CHANGE_STAGE' | 'EXPORT' | 'EMAIL';
  action_data?: {
    job_id?: string;
    campaign_id?: string;
    tag?: string;
    stage?: string;
    email_template_id?: string;
  };
}

export interface SearchAnalytics {
  // Usage
  total_searches: number;
  searches_this_week: number;
  avg_search_time_ms: number;
  
  // Popular
  popular_queries: {
    query: string;
    count: number;
    avg_results: number;
  }[];
  
  popular_filters: {
    filter: string;
    value: string;
    count: number;
  }[];
  
  // Results
  avg_results_per_search: number;
  zero_result_rate: number;
  click_through_rate: number;
  
  // Saved searches
  saved_searches_count: number;
  active_alerts_count: number;
  
  // Timeline
  searches_timeline: {
    date: string;
    searches: number;
    avg_results: number;
  }[];
}

// Reports & Export Types
export type ReportType = 'CANDIDATE' | 'JOB' | 'PIPELINE' | 'HIRING' | 'RECRUITER' | 'SOURCE' | 'FINANCIAL' | 'CUSTOM';
export type ReportFormat = 'PDF' | 'EXCEL' | 'CSV' | 'JSON' | 'POWERPOINT';
export type ChartType = 'BAR' | 'LINE' | 'PIE' | 'DONUT' | 'AREA' | 'SCATTER' | 'FUNNEL' | 'TABLE';
export type DateRange = 'TODAY' | 'YESTERDAY' | 'THIS_WEEK' | 'LAST_WEEK' | 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_QUARTER' | 'LAST_QUARTER' | 'THIS_YEAR' | 'LAST_YEAR' | 'CUSTOM';
export type AggregationType = 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX' | 'DISTINCT';
export type ScheduleFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';

export interface Report {
  id: string;
  name: string;
  description?: string;
  type: ReportType;
  
  // Configuration
  config: ReportConfig;
  
  // Data
  data?: ReportData;
  
  // Visualization
  charts: ReportChart[];
  
  // Metadata
  is_template: boolean;
  is_favorite: boolean;
  is_shared: boolean;
  shared_with?: string[];
  
  // Schedule
  is_scheduled: boolean;
  schedule?: ReportSchedule;
  
  // Stats
  view_count: number;
  last_generated_at?: string;
  generation_time_ms?: number;
  
  // Ownership
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface ReportConfig {
  // Date range
  date_range: DateRange;
  custom_date_from?: string;
  custom_date_to?: string;
  
  // Filters
  filters?: {
    job_ids?: string[];
    candidate_status?: string[];
    pipeline_stages?: string[];
    sources?: string[];
    recruiters?: string[];
    departments?: string[];
    locations?: string[];
    tags?: string[];
  };
  
  // Metrics
  metrics: ReportMetric[];
  
  // Grouping
  group_by?: string[];
  
  // Sorting
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
  
  // Limit
  limit?: number;
}

export interface ReportMetric {
  id: string;
  name: string;
  field: string;
  aggregation: AggregationType;
  format?: 'NUMBER' | 'CURRENCY' | 'PERCENTAGE' | 'DURATION';
  show_trend?: boolean;
  show_comparison?: boolean;
}

export interface ReportChart {
  id: string;
  title: string;
  type: ChartType;
  
  // Data
  metric_id: string;
  dimension?: string;
  
  // Visualization
  color_scheme?: string;
  show_legend?: boolean;
  show_values?: boolean;
  
  // Layout
  width?: number;
  height?: number;
  position?: {
    row: number;
    col: number;
  };
}

export interface ReportData {
  metrics: {
    [key: string]: {
      value: number;
      trend?: number;
      comparison?: number;
      formatted?: string;
    };
  };
  
  series: {
    [key: string]: {
      labels: string[];
      values: number[];
    };
  };
  
  tables: {
    [key: string]: {
      columns: string[];
      rows: any[][];
    };
  };
}

export interface ReportSchedule {
  frequency: ScheduleFrequency;
  day_of_week?: number;
  day_of_month?: number;
  time: string;
  timezone: string;
  
  // Recipients
  recipients: string[];
  
  // Format
  formats: ReportFormat[];
  
  // Next run
  next_run_at: string;
  last_run_at?: string;
  
  // Status
  enabled: boolean;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: ReportType;
  
  // Template config
  config_template: Partial<ReportConfig>;
  charts_template: Partial<ReportChart>[];
  
  // Preview
  preview_image?: string;
  
  // Metadata
  is_system: boolean;
  usage_count: number;
  created_at: string;
}

export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  
  // Layout
  layout: DashboardLayout;
  
  // Widgets
  widgets: DashboardWidget[];
  
  // Settings
  refresh_interval?: number;
  is_default: boolean;
  is_shared: boolean;
  shared_with?: string[];
  
  // Metadata
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardLayout {
  columns: number;
  row_height: number;
  gap: number;
}

export interface DashboardWidget {
  id: string;
  type: 'METRIC' | 'CHART' | 'TABLE' | 'REPORT';
  
  // Content
  report_id?: string;
  chart_id?: string;
  metric_id?: string;
  
  // Position
  position: {
    row: number;
    col: number;
    width: number;
    height: number;
  };
  
  // Settings
  title?: string;
  refresh_on_load?: boolean;
}

export interface ExportRequest {
  type: 'REPORT' | 'DATA' | 'DASHBOARD';
  format: ReportFormat;
  
  // Report export
  report_id?: string;
  
  // Data export
  data_type?: 'CANDIDATES' | 'JOBS' | 'APPLICATIONS' | 'INTERVIEWS' | 'COMMUNICATIONS';
  filters?: any;
  
  // Dashboard export
  dashboard_id?: string;
  
  // Options
  include_charts?: boolean;
  include_raw_data?: boolean;
  page_size?: 'A4' | 'LETTER' | 'LEGAL';
  orientation?: 'PORTRAIT' | 'LANDSCAPE';
}

export interface ExportJob {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  
  // Request
  request: ExportRequest;
  
  // Result
  file_url?: string;
  file_size?: number;
  error_message?: string;
  
  // Metadata
  created_by: string;
  created_at: string;
  completed_at?: string;
  expires_at?: string;
}

export interface CreateReportData {
  name: string;
  description?: string;
  type: ReportType;
  config: ReportConfig;
  charts: Omit<ReportChart, 'id'>[];
  is_favorite?: boolean;
  is_shared?: boolean;
  shared_with?: string[];
}

export interface CreateDashboardData {
  name: string;
  description?: string;
  layout: DashboardLayout;
  widgets: Omit<DashboardWidget, 'id'>[];
  is_default?: boolean;
  is_shared?: boolean;
  shared_with?: string[];
}

export interface ReportAnalytics {
  total_reports: number;
  total_exports: number;
  popular_reports: {
    report_id: string;
    report_name: string;
    view_count: number;
    export_count: number;
  }[];
  
  popular_formats: {
    format: ReportFormat;
    count: number;
  }[];
  
  scheduled_reports: number;
  active_dashboards: number;
  
  avg_generation_time_ms: number;
  
  timeline: {
    date: string;
    reports_generated: number;
    exports_created: number;
  }[];
}

// Integrations Hub Types
export type IntegrationType = 'ATS' | 'JOB_BOARD' | 'BACKGROUND_CHECK' | 'ASSESSMENT' | 'VIDEO_INTERVIEW' | 'CALENDAR' | 'EMAIL' | 'SMS' | 'SOCIAL_MEDIA' | 'API' | 'WEBHOOK' | 'CUSTOM';
export type IntegrationStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR' | 'PENDING' | 'EXPIRED';
export type SyncDirection = 'INBOUND' | 'OUTBOUND' | 'BIDIRECTIONAL';
export type SyncStatus = 'SYNCING' | 'SYNCED' | 'FAILED' | 'PAUSED';
export type WebhookEvent = 'CANDIDATE_CREATED' | 'CANDIDATE_UPDATED' | 'JOB_CREATED' | 'JOB_UPDATED' | 'APPLICATION_RECEIVED' | 'INTERVIEW_SCHEDULED' | 'OFFER_SENT' | 'HIRE_COMPLETED';

export interface Integration {
  id: string;
  name: string;
  description: string;
  type: IntegrationType;
  provider: string;
  
  // Status
  status: IntegrationStatus;
  is_enabled: boolean;
  
  // Configuration
  config: IntegrationConfig;
  
  // OAuth
  oauth_connected: boolean;
  oauth_expires_at?: string;
  
  // Sync
  sync_direction: SyncDirection;
  sync_status: SyncStatus;
  last_sync_at?: string;
  next_sync_at?: string;
  sync_frequency?: number; // minutes
  
  // Stats
  total_syncs: number;
  successful_syncs: number;
  failed_syncs: number;
  records_synced: number;
  
  // Error
  error_message?: string;
  error_count: number;
  
  // Metadata
  logo_url?: string;
  website_url?: string;
  documentation_url?: string;
  support_email?: string;
  
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface IntegrationConfig {
  // API credentials
  api_key?: string;
  api_secret?: string;
  api_url?: string;
  
  // OAuth
  client_id?: string;
  client_secret?: string;
  access_token?: string;
  refresh_token?: string;
  
  // Sync settings
  auto_sync?: boolean;
  sync_candidates?: boolean;
  sync_jobs?: boolean;
  sync_applications?: boolean;
  
  // Field mapping
  field_mappings?: FieldMapping[];
  
  // Filters
  sync_filters?: {
    candidate_status?: string[];
    job_status?: string[];
    date_from?: string;
  };
  
  // Custom settings
  custom_settings?: Record<string, any>;
}

export interface FieldMapping {
  source_field: string;
  target_field: string;
  transform?: 'UPPERCASE' | 'LOWERCASE' | 'TRIM' | 'DATE_FORMAT' | 'CUSTOM';
  default_value?: string;
  required: boolean;
}

export interface ATSIntegration extends Integration {
  type: 'ATS';
  
  // ATS specific
  ats_config: {
    import_candidates: boolean;
    export_candidates: boolean;
    import_jobs: boolean;
    export_jobs: boolean;
    sync_applications: boolean;
    sync_interviews: boolean;
    sync_offers: boolean;
  };
}

export interface JobBoardIntegration extends Integration {
  type: 'JOB_BOARD';
  
  // Job board specific
  job_board_config: {
    auto_post_jobs: boolean;
    job_templates?: string[];
    posting_budget?: number;
    featured_listings: boolean;
  };
}

export interface BackgroundCheckIntegration extends Integration {
  type: 'BACKGROUND_CHECK';
  
  // Background check specific
  background_check_config: {
    check_types: ('CRIMINAL' | 'EMPLOYMENT' | 'EDUCATION' | 'CREDIT' | 'REFERENCE')[];
    auto_trigger: boolean;
    trigger_stage?: string;
    turnaround_time_days: number;
  };
}

export interface Webhook {
  id: string;
  name: string;
  url: string;
  
  // Events
  events: WebhookEvent[];
  
  // Security
  secret: string;
  verify_ssl: boolean;
  
  // Headers
  headers?: Record<string, string>;
  
  // Status
  is_active: boolean;
  
  // Stats
  total_deliveries: number;
  successful_deliveries: number;
  failed_deliveries: number;
  last_delivery_at?: string;
  last_delivery_status?: 'SUCCESS' | 'FAILED';
  
  // Retry
  retry_on_failure: boolean;
  max_retries: number;
  
  created_at: string;
  updated_at: string;
}

export interface WebhookDelivery {
  id: string;
  webhook_id: string;
  event: WebhookEvent;
  
  // Request
  request_url: string;
  request_method: string;
  request_headers: Record<string, string>;
  request_body: any;
  
  // Response
  response_status?: number;
  response_body?: string;
  response_time_ms?: number;
  
  // Status
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  error_message?: string;
  retry_count: number;
  
  // Metadata
  created_at: string;
  delivered_at?: string;
}

export interface APIKey {
  id: string;
  name: string;
  key: string;
  
  // Permissions
  scopes: string[];
  
  // Rate limiting
  rate_limit?: number;
  rate_limit_window?: number;
  
  // Usage
  total_requests: number;
  last_used_at?: string;
  
  // Status
  is_active: boolean;
  expires_at?: string;
  
  created_by: string;
  created_at: string;
}

export interface SyncJob {
  id: string;
  integration_id: string;
  integration_name: string;
  
  // Type
  sync_type: 'FULL' | 'INCREMENTAL';
  direction: SyncDirection;
  
  // Status
  status: SyncStatus;
  progress: number;
  
  // Stats
  records_processed: number;
  records_created: number;
  records_updated: number;
  records_failed: number;
  
  // Timing
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  
  // Error
  error_message?: string;
  error_details?: any;
}

export interface IntegrationLog {
  id: string;
  integration_id: string;
  integration_name: string;
  
  // Event
  event_type: 'SYNC' | 'API_CALL' | 'WEBHOOK' | 'ERROR' | 'CONFIG_CHANGE';
  action: string;
  
  // Details
  message: string;
  details?: any;
  
  // Status
  level: 'INFO' | 'WARNING' | 'ERROR';
  
  // Metadata
  created_at: string;
}

export interface IntegrationTemplate {
  id: string;
  name: string;
  description: string;
  type: IntegrationType;
  provider: string;
  
  // Template
  config_template: Partial<IntegrationConfig>;
  
  // Info
  logo_url: string;
  website_url: string;
  documentation_url: string;
  
  // Features
  features: string[];
  supported_entities: string[];
  
  // Popularity
  is_popular: boolean;
  usage_count: number;
  
  // Requirements
  requires_oauth: boolean;
  requires_api_key: boolean;
}

export interface CreateIntegrationData {
  name: string;
  type: IntegrationType;
  provider: string;
  config: IntegrationConfig;
  sync_direction: SyncDirection;
  is_enabled?: boolean;
}

export interface CreateWebhookData {
  name: string;
  url: string;
  events: WebhookEvent[];
  secret?: string;
  verify_ssl?: boolean;
  headers?: Record<string, string>;
}

export interface CreateAPIKeyData {
  name: string;
  scopes: string[];
  rate_limit?: number;
  expires_at?: string;
}

export interface IntegrationAnalytics {
  total_integrations: number;
  active_integrations: number;
  
  by_type: {
    type: IntegrationType;
    count: number;
    active: number;
  }[];
  
  sync_stats: {
    total_syncs: number;
    successful_syncs: number;
    failed_syncs: number;
    avg_sync_time_ms: number;
  };
  
  api_stats: {
    total_requests: number;
    successful_requests: number;
    failed_requests: number;
    avg_response_time_ms: number;
  };
  
  webhook_stats: {
    total_webhooks: number;
    total_deliveries: number;
    successful_deliveries: number;
    failed_deliveries: number;
  };
  
  timeline: {
    date: string;
    syncs: number;
    api_calls: number;
    webhook_deliveries: number;
  }[];
}

