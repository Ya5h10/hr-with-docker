import api from './api';
import type {
  Job,
  JobFilters,
  JobStats,
  CreateJobData,
  UpdateJobData,
  JobWorkflowResponse,
  SourceMethod,
  JobCalendarEvent,
} from '@/types';

export interface JobsListResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

class JobService {
  private toIso(value?: string | Date | null): string | undefined {
    return value ? new Date(value).toISOString() : undefined;
  }

  private transformJobPayload(payload: any): Job {
    const pipelineSummary = payload?.pipelineSummary ?? {};
    const activeApplicants = Object.entries(pipelineSummary).reduce((acc, [, count]) => {
      return acc + Number(count || 0);
    }, 0);

    return {
      id: payload.id,
      title: payload.title ?? '',
      description: payload.description ?? '',
      department: payload.department ?? '',
      location: payload.location ?? '',
      work_location: payload.workLocation ?? 'REMOTE',
      job_type: payload.type ?? 'FULL_TIME',
      experience_level: payload.experienceLevel ?? 'MID',
      status: payload.status ?? 'DRAFT',
      salary_min: payload.salaryMin ?? undefined,
      salary_max: payload.salaryMax ?? undefined,
      salary_currency: payload.currency ?? 'USD',
      required_skills: payload.requiredSkills ?? [],
      preferred_skills: payload.preferredSkills ?? [],
      required_experience_years: payload.yearsExperience ?? 0,
      education_requirement: payload.education ?? undefined,
      certifications_required: payload.certifications ?? [],
      responsibilities: payload.responsibilities ?? [],
      benefits: payload.benefits ?? [],
      team_size: payload.teamSize ?? undefined,
      reports_to: payload.reportsTo ?? undefined,
      application_deadline: this.toIso(payload.applicationDeadline),
      start_date: this.toIso(payload.startDate),
      positions_available: payload.positionsAvailable ?? 1,
      hiring_manager_id: payload.createdById ?? '',
      hiring_manager_name: payload.createdBy?.name,
      recruiter_ids: payload.recruiterIds ?? [],
      consultancy_id: payload.consultancyId ?? '',
      client_id: payload.clientId ?? undefined,
      client_name: payload.client?.name,
      total_applicants: payload._count?.applications ?? 0,
      active_applicants: activeApplicants,
      interviews_scheduled: payload.interviewsScheduled ?? 0,
      offers_made: payload.offersMade ?? 0,
      hired_count: payload.hiredCount ?? 0,
      created_at: this.toIso(payload.createdAt) ?? new Date().toISOString(),
      updated_at: this.toIso(payload.updatedAt) ?? new Date().toISOString(),
      published_at: this.toIso(payload.publishedAt),
      closed_at: this.toIso(payload.closedAt),
      job_board_url: payload.jobBoardUrl ?? undefined,
      external_job_id: payload.externalJobId ?? undefined,
      is_featured: payload.isFeatured ?? false,
      tags: payload.tags ?? [],
      source_method: payload.sourceMethod ?? null,
      current_step: payload.currentStep ?? undefined,
      workflow_progress: payload.workflowProgress ?? undefined,
      pipeline_summary: pipelineSummary,
      spreadsheet_id: payload.spreadsheetId ?? undefined,
    };
  }

  /**
   * Get all jobs with optional filters
   */
  async getJobs(
    filters?: JobFilters,
    page: number = 1,
    limit: number = 20
  ): Promise<JobsListResponse> {
    try {
    const response = await api.get<{ jobs: any[]; pagination?: any }>('/jobs', {
      params: {
        ...filters,
        page,
        limit,
      },
    });

    // Transform backend response format to frontend format
    const backendData = response.data;
    const pagination = backendData.pagination || {};
    
    return {
      jobs: (backendData.jobs || []).map((job: any) => this.transformJobPayload(job)),
      total: pagination.total || 0,
      page: pagination.page || page,
      limit: pagination.limit || limit,
      total_pages: pagination.totalPages || 0,
    };
    } catch (error: any) {
      console.error('Error fetching jobs:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
        baseURL: api.defaults.baseURL,
      });
      throw error;
    }
  }

  /**
   * Get a single job by ID
   */
  async getJobById(jobId: string): Promise<Job> {
    try {
    const response = await api.get<Job>(`/jobs/${jobId}`);
    return this.transformJobPayload(response.data);
    } catch (error: any) {
      console.error('Error fetching job by ID:', {
        jobId,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
        baseURL: api.defaults.baseURL,
      });
      throw error;
    }
  }

  /**
   * Create a new job
   */
  async createJob(data: CreateJobData): Promise<Job> {
    // Transform frontend form data (snake_case) to backend format (camelCase)
    const backendData: any = {
      title: data.title,
      description: data.description,
      department: data.department,
      location: data.location,
      workLocation: data.work_location,
      type: data.job_type,
      experienceLevel: data.experience_level,
      salaryMin: data.salary_min,
      salaryMax: data.salary_max,
      currency: data.salary_currency,
      requiredSkills: data.required_skills || [],
      preferredSkills: data.preferred_skills || [],
      yearsExperience: data.required_experience_years,
      education: data.education_requirement,
      responsibilities: data.responsibilities || [],
      benefits: data.benefits || [],
      tags: data.tags || [],
      positionsAvailable: data.positions_available || 1,
      applicationDeadline: data.application_deadline,
      sourceMethod: data.source_method ?? 'PLATFORM',
    };
    
    const response = await api.post<Job>('/jobs', backendData);
    return this.transformJobPayload(response.data);
  }

  /**
   * Update an existing job
   */
  async updateJob(jobId: string, data: UpdateJobData): Promise<Job> {
    // Transform frontend form data (snake_case) to backend format (camelCase)
    const backendData: any = {};
    if (data.title !== undefined) backendData.title = data.title;
    if (data.description !== undefined) backendData.description = data.description;
    if (data.department !== undefined) backendData.department = data.department;
    if (data.location !== undefined) backendData.location = data.location;
    if (data.work_location !== undefined) backendData.workLocation = data.work_location;
    if (data.job_type !== undefined) backendData.type = data.job_type;
    if (data.experience_level !== undefined) backendData.experienceLevel = data.experience_level;
    if (data.salary_min !== undefined) backendData.salaryMin = data.salary_min;
    if (data.salary_max !== undefined) backendData.salaryMax = data.salary_max;
    if (data.salary_currency !== undefined) backendData.currency = data.salary_currency;
    if (data.required_skills !== undefined) backendData.requiredSkills = data.required_skills;
    if (data.preferred_skills !== undefined) backendData.preferredSkills = data.preferred_skills;
    if (data.required_experience_years !== undefined) backendData.yearsExperience = data.required_experience_years;
    if (data.education_requirement !== undefined) backendData.education = data.education_requirement;
    if (data.responsibilities !== undefined) backendData.responsibilities = data.responsibilities;
    if (data.benefits !== undefined) backendData.benefits = data.benefits;
    if (data.tags !== undefined) backendData.tags = data.tags;
    if (data.status !== undefined) backendData.status = data.status;
    if (data.positions_available !== undefined) backendData.positionsAvailable = data.positions_available;
    if (data.application_deadline !== undefined) backendData.applicationDeadline = data.application_deadline;
    if (data.source_method !== undefined) backendData.sourceMethod = data.source_method;
    
    const response = await api.patch<Job>(`/jobs/${jobId}`, backendData);
    return this.transformJobPayload(response.data);
  }

  /**
   * Delete a job
   */
  async deleteJob(jobId: string): Promise<void> {
    await api.delete(`/jobs/${jobId}`);
  }

  /**
   * Publish a job (change status to PUBLISHED)
   */
  async publishJob(jobId: string): Promise<Job> {
    const response = await api.post<Job>(`/jobs/${jobId}/publish`);
    return this.transformJobPayload(response.data);
  }

  /**
   * Unpublish a job (change status to PAUSED)
   */
  async unpublishJob(jobId: string): Promise<Job> {
    const response = await api.post<Job>(`/jobs/${jobId}/unpublish`);
    return this.transformJobPayload(response.data);
  }

  /**
   * Close a job (change status to CLOSED)
   */
  async closeJob(jobId: string): Promise<Job> {
    const response = await api.post<Job>(`/jobs/${jobId}/close`);
    return this.transformJobPayload(response.data);
  }

  /**
   * Reopen a closed job
   */
  async reopenJob(jobId: string): Promise<Job> {
    const response = await api.post<Job>(`/jobs/${jobId}/reopen`);
    return this.transformJobPayload(response.data);
  }

  /**
   * Duplicate a job
   */
  async duplicateJob(jobId: string): Promise<Job> {
    const response = await api.post<Job>(`/jobs/${jobId}/duplicate`);
    return this.transformJobPayload(response.data);
  }

  /**
   * Get job statistics
   */
  async getJobStats(): Promise<JobStats> {
    const response = await api.get<JobStats>('/jobs/stats');
    return response.data;
  }

  /**
   * Get candidates for a specific job
   */
  async getJobCandidates(jobId: string, page: number = 1, limit: number = 20): Promise<any> {
    const response = await api.get(`/jobs/${jobId}/candidates`, {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get job activity/timeline
   */
  async getJobActivity(jobId: string): Promise<any[]> {
    const response = await api.get(`/jobs/${jobId}/activity`);
    return response.data;
  }

  /**
   * Add a team member to a job
   */
  async addTeamMember(jobId: string, userId: string, role: string): Promise<void> {
    await api.post(`/jobs/${jobId}/team`, {
      user_id: userId,
      role,
    });
  }

  /**
   * Remove a team member from a job
   */
  async removeTeamMember(jobId: string, userId: string): Promise<void> {
    await api.delete(`/jobs/${jobId}/team/${userId}`);
  }

  /**
   * Get available departments (for filters)
   */
  async getDepartments(): Promise<string[]> {
    const response = await api.get<string[]>('/jobs/departments');
    return response.data;
  }

  /**
   * Get available locations (for filters)
   */
  async getLocations(): Promise<string[]> {
    const response = await api.get<string[]>('/jobs/locations');
    return response.data;
  }

  /**
   * Get hiring managers
   */
  async getHiringManagers(): Promise<any[]> {
    const response = await api.get('/users/hiring-managers');
    return response.data;
  }

  /**
   * Get recruiters
   */
  async getRecruiters(): Promise<any[]> {
    const response = await api.get('/users/recruiters');
    return response.data;
  }

  /**
   * Export jobs data
   */
  async exportJobs(filters?: JobFilters, format: 'csv' | 'xlsx' | 'pdf' = 'xlsx'): Promise<Blob> {
    const response = await api.post(
      '/jobs/export',
      { filters, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Get job templates
   */
  async getJobTemplates(): Promise<any[]> {
    const response = await api.get('/jobs/templates');
    return response.data;
  }

  /**
   * Create job from template
   */
  async createFromTemplate(templateId: string, overrides?: Partial<CreateJobData>): Promise<Job> {
    const response = await api.post<Job>('/jobs/from-template', {
      template_id: templateId,
      overrides,
    });
    return this.transformJobPayload(response.data);
  }

  /**
   * Get job board preview URL
   */
  async getJobBoardUrl(jobId: string): Promise<string> {
    const response = await api.get<{ url: string }>(`/jobs/${jobId}/board-url`);
    return response.data.url;
  }

  /**
   * Post job to external boards
   */
  async postToJobBoards(
    jobId: string,
    boards: string[]
  ): Promise<{ success: string[]; failed: string[] }> {
    const response = await api.post(`/jobs/${jobId}/post-to-boards`, { boards });
    return response.data;
  }

  /**
   * Get job analytics
   */
  async getJobAnalytics(jobId: string): Promise<any> {
    const response = await api.get(`/jobs/${jobId}/analytics`);
    return response.data;
  }

  /**
   * Fetch job workflow details
   */
  async getJobWorkflow(jobId: string): Promise<JobWorkflowResponse> {
    try {
      const response = await api.get<JobWorkflowResponse>(`/jobs/${jobId}/workflow`);
      const workflowData = response.data;

      if (!workflowData?.job) {
        throw new Error('Job workflow response missing job details');
      }

      return {
        ...workflowData,
        job: this.transformJobPayload(workflowData.job),
      };
    } catch (error: any) {
      console.error('Error fetching job workflow:', {
        jobId,
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
        baseURL: api.defaults.baseURL,
      });
      throw error;
    }
  }

  /**
   * Update job source method (LinkedIn vs Sourcing)
   */
  async updateSourceMethod(jobId: string, sourceMethod: SourceMethod): Promise<Job> {
    const response = await api.patch<Job>(`/jobs/${jobId}/source-method`, { sourceMethod });
    return this.transformJobPayload(response.data);
  }

  /**
   * Get calendar events (AI calls + interviews) across jobs
   */
  async getCalendarEvents(params?: {
    jobId?: string;
    candidateId?: string;
    eventType?: 'AI_CALL' | 'INTERVIEW';
    dateFrom?: string;
    dateTo?: string;
  }): Promise<JobCalendarEvent[]> {
    const response = await api.get<{ events: JobCalendarEvent[] }>('/jobs/calendar/events', {
      params: {
        jobId: params?.jobId,
        candidateId: params?.candidateId,
        eventType: params?.eventType,
        dateFrom: params?.dateFrom,
        dateTo: params?.dateTo,
      },
    });
    return response.data.events;
  }

  /**
   * Fetch candidates from Google Sheets for a job
   */
  async fetchCandidatesFromSheet(jobId: string): Promise<{ created: number; skipped: number; message?: string }> {
    const response = await api.post<{ created: number; skipped: number; message?: string }>(
      `/jobs/${jobId}/fetch-candidates`
    );
    return response.data;
  }
}

export const jobService = new JobService();

