import api from './api';
import type {
  Interview,
  CreateInterviewData,
  UpdateInterviewData,
  RescheduleInterviewData,
  InterviewFeedback,
  InterviewStats,
  InterviewFilters,
  InterviewerAvailability,
  AvailabilitySlot,
  CalendarIntegration,
  BulkScheduleRequest,
  InterviewConflict,
} from '@/types';

class InterviewService {
  /**
   * Get all interviews with optional filters
   */
  async getInterviews(
    filters?: InterviewFilters,
    page: number = 1,
    limit: number = 20
  ): Promise<{ interviews: Interview[]; total: number }> {
    const response = await api.get('/interviews', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Get a single interview by ID
   */
  async getInterviewById(interviewId: string): Promise<Interview> {
    const response = await api.get<Interview>(`/interviews/${interviewId}`);
    return response.data;
  }

  /**
   * Schedule a new interview
   */
  async createInterview(data: CreateInterviewData): Promise<Interview> {
    const response = await api.post<Interview>('/interviews', data);
    return response.data;
  }

  /**
   * Update interview details
   */
  async updateInterview(interviewId: string, data: UpdateInterviewData): Promise<Interview> {
    const response = await api.patch<Interview>(`/interviews/${interviewId}`, data);
    return response.data;
  }

  /**
   * Cancel an interview
   */
  async cancelInterview(
    interviewId: string,
    reason: string,
    notifyParticipants: boolean = true
  ): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/cancel`, {
      reason,
      notify_participants: notifyParticipants,
    });
    return response.data;
  }

  /**
   * Reschedule an interview
   */
  async rescheduleInterview(
    interviewId: string,
    data: RescheduleInterviewData
  ): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/reschedule`, data);
    return response.data;
  }

  /**
   * Confirm interview (by interviewer)
   */
  async confirmInterview(interviewId: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/confirm`);
    return response.data;
  }

  /**
   * Mark interview as no-show
   */
  async markNoShow(interviewId: string, notes?: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/no-show`, { notes });
    return response.data;
  }

  /**
   * Start interview (mark as in-progress)
   */
  async startInterview(interviewId: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/start`);
    return response.data;
  }

  /**
   * Complete interview
   */
  async completeInterview(interviewId: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/complete`);
    return response.data;
  }

  /**
   * Check for scheduling conflicts
   */
  async checkConflicts(
    candidateId: string,
    interviewerIds: string[],
    scheduledAt: string,
    durationMinutes: number
  ): Promise<{ has_conflicts: boolean; conflicts: InterviewConflict[] }> {
    const response = await api.post('/interviews/check-conflicts', {
      candidate_id: candidateId,
      interviewer_ids: interviewerIds,
      scheduled_at: scheduledAt,
      duration_minutes: durationMinutes,
    });
    return response.data;
  }

  /**
   * Get interviewer availability
   */
  async getInterviewerAvailability(
    userId: string,
    dateFrom: string,
    dateTo: string
  ): Promise<InterviewerAvailability> {
    const response = await api.get<InterviewerAvailability>(
      `/interviews/availability/${userId}`,
      {
        params: { date_from: dateFrom, date_to: dateTo },
      }
    );
    return response.data;
  }

  /**
   * Get available time slots for multiple interviewers
   */
  async findAvailableSlots(
    interviewerIds: string[],
    candidateId: string,
    dateFrom: string,
    dateTo: string,
    durationMinutes: number
  ): Promise<AvailabilitySlot[]> {
    const response = await api.post<AvailabilitySlot[]>('/interviews/find-slots', {
      interviewer_ids: interviewerIds,
      candidate_id: candidateId,
      date_from: dateFrom,
      date_to: dateTo,
      duration_minutes: durationMinutes,
    });
    return response.data;
  }

  /**
   * Submit interview feedback
   */
  async submitFeedback(
    interviewId: string,
    feedback: Omit<InterviewFeedback, 'id' | 'interview_id' | 'interviewer_id' | 'interviewer_name' | 'submitted_at' | 'time_to_submit_hours'>
  ): Promise<InterviewFeedback> {
    const response = await api.post<InterviewFeedback>(
      `/interviews/${interviewId}/feedback`,
      feedback
    );
    return response.data;
  }

  /**
   * Get feedback for an interview
   */
  async getFeedback(interviewId: string): Promise<InterviewFeedback[]> {
    const response = await api.get<InterviewFeedback[]>(`/interviews/${interviewId}/feedback`);
    return response.data;
  }

  /**
   * Get my feedback for an interview
   */
  async getMyFeedback(interviewId: string): Promise<InterviewFeedback | null> {
    const response = await api.get<InterviewFeedback>(`/interviews/${interviewId}/my-feedback`);
    return response.data;
  }

  /**
   * Update feedback
   */
  async updateFeedback(
    feedbackId: string,
    data: Partial<InterviewFeedback>
  ): Promise<InterviewFeedback> {
    const response = await api.patch<InterviewFeedback>(`/interviews/feedback/${feedbackId}`, data);
    return response.data;
  }

  /**
   * Get interview statistics
   */
  async getStats(filters?: {
    date_from?: string;
    date_to?: string;
    job_id?: string;
    interviewer_id?: string;
  }): Promise<InterviewStats> {
    const response = await api.get<InterviewStats>('/interviews/stats', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Get upcoming interviews for current user
   */
  async getMyUpcomingInterviews(): Promise<Interview[]> {
    const response = await api.get<Interview[]>('/interviews/my-upcoming');
    return response.data;
  }

  /**
   * Get interviews I'm conducting
   */
  async getMyInterviews(
    filters?: InterviewFilters,
    page: number = 1,
    limit: number = 20
  ): Promise<{ interviews: Interview[]; total: number }> {
    const response = await api.get('/interviews/my-interviews', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Generate meeting link (Zoom, Google Meet, etc.)
   */
  async generateMeetingLink(
    interviewId: string,
    platform: 'ZOOM' | 'GOOGLE_MEET' | 'MICROSOFT_TEAMS'
  ): Promise<{
    meeting_link: string;
    meeting_id: string;
    meeting_password?: string;
  }> {
    const response = await api.post(`/interviews/${interviewId}/generate-meeting`, { platform });
    return response.data;
  }

  /**
   * Send interview reminders
   */
  async sendReminders(interviewId: string): Promise<{ sent: number; failed: number }> {
    const response = await api.post(`/interviews/${interviewId}/send-reminders`);
    return response.data;
  }

  /**
   * Export interviews
   */
  async exportInterviews(
    filters?: InterviewFilters,
    format: 'csv' | 'xlsx' = 'xlsx'
  ): Promise<Blob> {
    const response = await api.post(
      '/interviews/export',
      { filters, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Bulk schedule interviews
   */
  async bulkSchedule(request: BulkScheduleRequest): Promise<{
    scheduled: number;
    failed: number;
    results: Interview[];
    errors: string[];
  }> {
    const response = await api.post('/interviews/bulk-schedule', request);
    return response.data;
  }

  /**
   * Get calendar integrations
   */
  async getCalendarIntegrations(): Promise<CalendarIntegration[]> {
    const response = await api.get<CalendarIntegration[]>('/integrations/calendar');
    return response.data;
  }

  /**
   * Connect calendar (Google/Outlook)
   */
  async connectCalendar(
    provider: 'GOOGLE' | 'MICROSOFT',
    authCode: string
  ): Promise<CalendarIntegration> {
    const response = await api.post<CalendarIntegration>('/integrations/calendar/connect', {
      provider,
      auth_code: authCode,
    });
    return response.data;
  }

  /**
   * Disconnect calendar
   */
  async disconnectCalendar(integrationId: string): Promise<void> {
    await api.delete(`/integrations/calendar/${integrationId}`);
  }

  /**
   * Sync calendar
   */
  async syncCalendar(integrationId: string): Promise<{
    synced_events: number;
    last_synced_at: string;
  }> {
    const response = await api.post(`/integrations/calendar/${integrationId}/sync`);
    return response.data;
  }

  /**
   * Update calendar integration settings
   */
  async updateCalendarSettings(
    integrationId: string,
    settings: {
      sync_enabled?: boolean;
      auto_create_events?: boolean;
      auto_update_events?: boolean;
    }
  ): Promise<CalendarIntegration> {
    const response = await api.patch<CalendarIntegration>(
      `/integrations/calendar/${integrationId}`,
      settings
    );
    return response.data;
  }

  /**
   * Get interview recording
   */
  async getRecording(interviewId: string): Promise<{ url: string; duration: number }> {
    const response = await api.get(`/interviews/${interviewId}/recording`);
    return response.data;
  }

  /**
   * Get interview transcript
   */
  async getTranscript(interviewId: string): Promise<{ url: string; text: string }> {
    const response = await api.get(`/interviews/${interviewId}/transcript`);
    return response.data;
  }

  /**
   * Add internal notes to interview
   */
  async addNotes(interviewId: string, notes: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/notes`, { notes });
    return response.data;
  }

  /**
   * Get interview preparation materials
   */
  async getPreparationMaterials(interviewId: string): Promise<{
    candidate_resume_url: string;
    job_description: string;
    suggested_questions: string[];
    candidate_background: string;
  }> {
    const response = await api.get(`/interviews/${interviewId}/preparation`);
    return response.data;
  }

  /**
   * Get suggested interview times (AI-powered)
   */
  async getSuggestedTimes(
    candidateId: string,
    interviewerIds: string[],
    durationMinutes: number,
    preferredDateRange: { start: string; end: string }
  ): Promise<{
    slot: AvailabilitySlot;
    score: number;
    reason: string;
  }[]> {
    const response = await api.post('/interviews/suggest-times', {
      candidate_id: candidateId,
      interviewer_ids: interviewerIds,
      duration_minutes: durationMinutes,
      preferred_date_range: preferredDateRange,
    });
    return response.data;
  }

  /**
   * Accept interview invitation (for interviewers)
   */
  async acceptInvitation(interviewId: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/accept`);
    return response.data;
  }

  /**
   * Decline interview invitation
   */
  async declineInvitation(interviewId: string, reason?: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/decline`, { reason });
    return response.data;
  }

  /**
   * Mark as tentative
   */
  async markTentative(interviewId: string, reason?: string): Promise<Interview> {
    const response = await api.post<Interview>(`/interviews/${interviewId}/tentative`, { reason });
    return response.data;
  }
}

export const interviewService = new InterviewService();

