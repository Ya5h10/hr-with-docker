import api from './api';
import type {
  ClientDashboardStats,
  ClientJob,
  ShortlistedCandidate,
  ClientFeedback,
  CreateFeedbackData,
  ClientReport,
} from '@/types';

class ClientPortalService {
  /**
   * Get client dashboard statistics
   */
  async getDashboardStats(): Promise<ClientDashboardStats> {
    const response = await api.get<ClientDashboardStats>('/client-portal/stats');
    return response.data;
  }

  /**
   * Get all jobs assigned to the client
   */
  async getClientJobs(): Promise<ClientJob[]> {
    const response = await api.get<ClientJob[]>('/client-portal/jobs');
    return response.data;
  }

  /**
   * Get a specific job details
   */
  async getJobById(jobId: string): Promise<ClientJob> {
    const response = await api.get<ClientJob>(`/client-portal/jobs/${jobId}`);
    return response.data;
  }

  /**
   * Get shortlisted candidates for a specific job
   */
  async getShortlistedCandidates(jobId: string): Promise<ShortlistedCandidate[]> {
    const response = await api.get<ShortlistedCandidate[]>(
      `/client-portal/jobs/${jobId}/shortlist`
    );
    return response.data;
  }

  /**
   * Get all shortlisted candidates across all jobs
   */
  async getAllShortlistedCandidates(): Promise<ShortlistedCandidate[]> {
    const response = await api.get<ShortlistedCandidate[]>('/client-portal/shortlist');
    return response.data;
  }

  /**
   * Get a specific shortlisted candidate detail
   */
  async getShortlistedCandidateById(
    candidateId: string,
    jobId: string
  ): Promise<ShortlistedCandidate> {
    const response = await api.get<ShortlistedCandidate>(
      `/client-portal/jobs/${jobId}/shortlist/${candidateId}`
    );
    return response.data;
  }

  /**
   * Submit feedback for a candidate
   */
  async submitFeedback(data: CreateFeedbackData): Promise<ClientFeedback> {
    const response = await api.post<ClientFeedback>('/client-portal/feedback', data);
    return response.data;
  }

  /**
   * Update existing feedback
   */
  async updateFeedback(feedbackId: string, data: Partial<CreateFeedbackData>): Promise<ClientFeedback> {
    const response = await api.patch<ClientFeedback>(
      `/client-portal/feedback/${feedbackId}`,
      data
    );
    return response.data;
  }

  /**
   * Get feedback history for a candidate
   */
  async getCandidateFeedback(candidateId: string, jobId: string): Promise<ClientFeedback[]> {
    const response = await api.get<ClientFeedback[]>(
      `/client-portal/candidates/${candidateId}/feedback`,
      {
        params: { job_id: jobId },
      }
    );
    return response.data;
  }

  /**
   * Get all feedback submitted by client
   */
  async getAllFeedback(): Promise<ClientFeedback[]> {
    const response = await api.get<ClientFeedback[]>('/client-portal/feedback');
    return response.data;
  }

  /**
   * Get pending feedback items
   */
  async getPendingFeedback(): Promise<ShortlistedCandidate[]> {
    const response = await api.get<ShortlistedCandidate[]>(
      '/client-portal/feedback/pending'
    );
    return response.data;
  }

  /**
   * Approve a candidate (shortcut for positive feedback)
   */
  async approveCandidate(candidateId: string, jobId: string, comments?: string): Promise<ClientFeedback> {
    const response = await api.post<ClientFeedback>(
      `/client-portal/candidates/${candidateId}/approve`,
      {
        job_id: jobId,
        comments,
      }
    );
    return response.data;
  }

  /**
   * Reject a candidate (shortcut for negative feedback)
   */
  async rejectCandidate(
    candidateId: string,
    jobId: string,
    reason: string
  ): Promise<ClientFeedback> {
    const response = await api.post<ClientFeedback>(
      `/client-portal/candidates/${candidateId}/reject`,
      {
        job_id: jobId,
        reason,
      }
    );
    return response.data;
  }

  /**
   * Request more information about a candidate
   */
  async requestMoreInfo(candidateId: string, jobId: string, questions: string[]): Promise<void> {
    await api.post(`/client-portal/candidates/${candidateId}/request-info`, {
      job_id: jobId,
      questions,
    });
  }

  /**
   * Schedule an interview (if client has permission)
   */
  async scheduleInterview(
    candidateId: string,
    jobId: string,
    data: {
      date: string;
      time: string;
      type: string;
      duration_minutes: number;
      interviewers: string[];
      notes?: string;
    }
  ): Promise<void> {
    await api.post(`/client-portal/candidates/${candidateId}/schedule-interview`, {
      job_id: jobId,
      ...data,
    });
  }

  /**
   * Get reports for a specific job
   */
  async getJobReports(jobId: string): Promise<ClientReport[]> {
    const response = await api.get<ClientReport[]>(
      `/client-portal/jobs/${jobId}/reports`
    );
    return response.data;
  }

  /**
   * Get all reports for client
   */
  async getAllReports(): Promise<ClientReport[]> {
    const response = await api.get<ClientReport[]>('/client-portal/reports');
    return response.data;
  }

  /**
   * Generate a new report
   */
  async generateReport(
    jobId: string,
    reportType: 'WEEKLY' | 'MONTHLY' | 'CUSTOM',
    periodStart?: string,
    periodEnd?: string
  ): Promise<ClientReport> {
    const response = await api.post<ClientReport>('/client-portal/reports/generate', {
      job_id: jobId,
      report_type: reportType,
      period_start: periodStart,
      period_end: periodEnd,
    });
    return response.data;
  }

  /**
   * Download report as PDF
   */
  async downloadReport(reportId: string): Promise<Blob> {
    const response = await api.get(`/client-portal/reports/${reportId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Get client notifications
   */
  async getNotifications(): Promise<any[]> {
    const response = await api.get('/client-portal/notifications');
    return response.data;
  }

  /**
   * Mark notification as read
   */
  async markNotificationRead(notificationId: string): Promise<void> {
    await api.patch(`/client-portal/notifications/${notificationId}/read`);
  }

  /**
   * Get interview schedule for client
   */
  async getInterviewSchedule(): Promise<any[]> {
    const response = await api.get('/client-portal/interviews');
    return response.data;
  }

  /**
   * Download candidate resume
   */
  async downloadResume(candidateId: string): Promise<Blob> {
    const response = await api.get(`/client-portal/candidates/${candidateId}/resume`, {
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Get candidate profile (limited view for clients)
   */
  async getCandidateProfile(candidateId: string, jobId: string): Promise<any> {
    const response = await api.get(
      `/client-portal/candidates/${candidateId}/profile`,
      {
        params: { job_id: jobId },
      }
    );
    return response.data;
  }

  /**
   * Export shortlist as PDF/Excel
   */
  async exportShortlist(
    jobId: string,
    format: 'pdf' | 'xlsx'
  ): Promise<Blob> {
    const response = await api.post(
      `/client-portal/jobs/${jobId}/export-shortlist`,
      { format },
      { responseType: 'blob' }
    );
    return response.data;
  }
}

export const clientPortalService = new ClientPortalService();

