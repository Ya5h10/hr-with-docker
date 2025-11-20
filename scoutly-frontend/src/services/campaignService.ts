import api from './api';
import type {
  Campaign,
  CreateCampaignData,
  CampaignRecipient,
  CampaignTemplate,
  CampaignAnalytics,
  CampaignStatus,
} from '@/types';

export interface CampaignsListResponse {
  campaigns: Campaign[];
  total: number;
  page: number;
  limit: number;
}

class CampaignService {
  /**
   * Get all campaigns with optional filters
   */
  async getCampaigns(
    filters?: {
      status?: CampaignStatus[];
      type?: string[];
      job_id?: string;
    },
    page: number = 1,
    limit: number = 20
  ): Promise<CampaignsListResponse> {
    const response = await api.get<CampaignsListResponse>('/campaigns', {
      params: {
        ...filters,
        page,
        limit,
      },
    });
    return response.data;
  }

  /**
   * Get a single campaign by ID
   */
  async getCampaignById(campaignId: string): Promise<Campaign> {
    const response = await api.get<Campaign>(`/campaigns/${campaignId}`);
    return response.data;
  }

  /**
   * Create a new campaign
   */
  async createCampaign(data: CreateCampaignData): Promise<Campaign> {
    const response = await api.post<Campaign>('/campaigns', data);
    return response.data;
  }

  /**
   * Update an existing campaign
   */
  async updateCampaign(campaignId: string, data: Partial<CreateCampaignData>): Promise<Campaign> {
    const response = await api.patch<Campaign>(`/campaigns/${campaignId}`, data);
    return response.data;
  }

  /**
   * Delete a campaign
   */
  async deleteCampaign(campaignId: string): Promise<void> {
    await api.delete(`/campaigns/${campaignId}`);
  }

  /**
   * Launch a campaign (send immediately or schedule)
   */
  async launchCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/launch`);
    return response.data;
  }

  /**
   * Pause a running campaign
   */
  async pauseCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/pause`);
    return response.data;
  }

  /**
   * Resume a paused campaign
   */
  async resumeCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/resume`);
    return response.data;
  }

  /**
   * Cancel a campaign
   */
  async cancelCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/cancel`);
    return response.data;
  }

  /**
   * Duplicate a campaign
   */
  async duplicateCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/duplicate`);
    return response.data;
  }

  /**
   * Get campaign recipients
   */
  async getCampaignRecipients(
    campaignId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ recipients: CampaignRecipient[]; total: number }> {
    const response = await api.get(`/campaigns/${campaignId}/recipients`, {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get campaign analytics
   */
  async getCampaignAnalytics(campaignId: string): Promise<CampaignAnalytics> {
    const response = await api.get<CampaignAnalytics>(`/campaigns/${campaignId}/analytics`);
    return response.data;
  }

  /**
   * Test send campaign to specific email/phone
   */
  async testCampaign(
    campaignId: string,
    test_recipient: { email?: string; phone?: string }
  ): Promise<void> {
    await api.post(`/campaigns/${campaignId}/test`, test_recipient);
  }

  /**
   * Preview personalized message for a candidate
   */
  async previewMessage(campaignId: string, candidateId: string): Promise<{ preview: string }> {
    const response = await api.get(`/campaigns/${campaignId}/preview/${candidateId}`);
    return response.data;
  }

  /**
   * Get estimated reach for campaign filters
   */
  async getEstimatedReach(filters: Campaign['target_audience']): Promise<{ count: number; candidates: any[] }> {
    const response = await api.post('/campaigns/estimate-reach', filters);
    return response.data;
  }

  /**
   * Get all campaign templates
   */
  async getTemplates(type?: string): Promise<CampaignTemplate[]> {
    const response = await api.get<CampaignTemplate[]>('/campaigns/templates', {
      params: { type },
    });
    return response.data;
  }

  /**
   * Get a single template by ID
   */
  async getTemplateById(templateId: string): Promise<CampaignTemplate> {
    const response = await api.get<CampaignTemplate>(`/campaigns/templates/${templateId}`);
    return response.data;
  }

  /**
   * Create a new template
   */
  async createTemplate(data: Omit<CampaignTemplate, 'id' | 'usage_count' | 'created_by' | 'created_at' | 'updated_at'>): Promise<CampaignTemplate> {
    const response = await api.post<CampaignTemplate>('/campaigns/templates', data);
    return response.data;
  }

  /**
   * Update a template
   */
  async updateTemplate(templateId: string, data: Partial<CampaignTemplate>): Promise<CampaignTemplate> {
    const response = await api.patch<CampaignTemplate>(`/campaigns/templates/${templateId}`, data);
    return response.data;
  }

  /**
   * Delete a template
   */
  async deleteTemplate(templateId: string): Promise<void> {
    await api.delete(`/campaigns/templates/${templateId}`);
  }

  /**
   * Get campaign statistics overview
   */
  async getCampaignStats(): Promise<{
    total_campaigns: number;
    active_campaigns: number;
    total_sent: number;
    avg_open_rate: number;
    avg_reply_rate: number;
  }> {
    const response = await api.get('/campaigns/stats');
    return response.data;
  }

  /**
   * Export campaign data
   */
  async exportCampaign(campaignId: string, format: 'csv' | 'xlsx' = 'xlsx'): Promise<Blob> {
    const response = await api.get(`/campaigns/${campaignId}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Get campaign performance comparison
   */
  async compareCampaigns(campaignIds: string[]): Promise<any> {
    const response = await api.post('/campaigns/compare', { campaign_ids: campaignIds });
    return response.data;
  }

  /**
   * Get unsubscribed recipients
   */
  async getUnsubscribed(): Promise<any[]> {
    const response = await api.get('/campaigns/unsubscribed');
    return response.data;
  }

  /**
   * Get bounced recipients
   */
  async getBounced(campaignId?: string): Promise<any[]> {
    const response = await api.get('/campaigns/bounced', {
      params: { campaign_id: campaignId },
    });
    return response.data;
  }

  /**
   * Validate email list
   */
  async validateEmails(emails: string[]): Promise<{
    valid: string[];
    invalid: string[];
  }> {
    const response = await api.post('/campaigns/validate-emails', { emails });
    return response.data;
  }

  /**
   * Get personalization field suggestions
   */
  async getPersonalizationFields(): Promise<{
    field: string;
    label: string;
    example: string;
  }[]> {
    const response = await api.get('/campaigns/personalization-fields');
    return response.data;
  }

  /**
   * Schedule campaign for later
   */
  async scheduleCampaign(campaignId: string, scheduledAt: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/schedule`, {
      scheduled_at: scheduledAt,
    });
    return response.data;
  }

  /**
   * Unschedule a scheduled campaign
   */
  async unscheduleCampaign(campaignId: string): Promise<Campaign> {
    const response = await api.post<Campaign>(`/campaigns/${campaignId}/unschedule`);
    return response.data;
  }
}

export const campaignService = new CampaignService();

