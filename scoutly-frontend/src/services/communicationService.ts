import api from './api';
import type {
  Message,
  MessageThread,
  MessageTemplate,
  SendMessageData,
  BulkMessageData,
  MessageFilters,
  CommunicationStats,
  InboxSettings,
  QuickReply,
  EmailProvider,
} from '@/types';

class CommunicationService {
  /**
   * Get all messages with filters
   */
  async getMessages(
    filters?: MessageFilters,
    page: number = 1,
    limit: number = 50
  ): Promise<{ messages: Message[]; total: number }> {
    const response = await api.get('/communications/messages', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Get a single message by ID
   */
  async getMessageById(messageId: string): Promise<Message> {
    const response = await api.get<Message>(`/communications/messages/${messageId}`);
    return response.data;
  }

  /**
   * Send a message (email or SMS)
   */
  async sendMessage(data: SendMessageData): Promise<Message> {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'attachments' && Array.isArray(value)) {
        value.forEach((file) => formData.append('attachments', file));
      } else if (value !== undefined) {
        formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    });

    const response = await api.post<Message>('/communications/messages', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  /**
   * Send bulk messages
   */
  async sendBulkMessages(data: BulkMessageData): Promise<{
    sent: number;
    failed: number;
    results: Message[];
    errors: string[];
  }> {
    const response = await api.post('/communications/messages/bulk', data);
    return response.data;
  }

  /**
   * Save message as draft
   */
  async saveDraft(data: Partial<SendMessageData>): Promise<Message> {
    const response = await api.post<Message>('/communications/messages/draft', data);
    return response.data;
  }

  /**
   * Update draft message
   */
  async updateDraft(messageId: string, data: Partial<SendMessageData>): Promise<Message> {
    const response = await api.patch<Message>(`/communications/messages/${messageId}`, data);
    return response.data;
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId: string): Promise<void> {
    await api.delete(`/communications/messages/${messageId}`);
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/read`);
    return response.data;
  }

  /**
   * Mark message as unread
   */
  async markAsUnread(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/unread`);
    return response.data;
  }

  /**
   * Star message
   */
  async starMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/star`);
    return response.data;
  }

  /**
   * Unstar message
   */
  async unstarMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/unstar`);
    return response.data;
  }

  /**
   * Archive message
   */
  async archiveMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/archive`);
    return response.data;
  }

  /**
   * Unarchive message
   */
  async unarchiveMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/unarchive`);
    return response.data;
  }

  /**
   * Mark as spam
   */
  async markAsSpam(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/spam`);
    return response.data;
  }

  /**
   * Get message threads
   */
  async getThreads(
    filters?: MessageFilters,
    page: number = 1,
    limit: number = 20
  ): Promise<{ threads: MessageThread[]; total: number }> {
    const response = await api.get('/communications/threads', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Get a single thread with messages
   */
  async getThreadById(threadId: string): Promise<{
    thread: MessageThread;
    messages: Message[];
  }> {
    const response = await api.get(`/communications/threads/${threadId}`);
    return response.data;
  }

  /**
   * Mark thread as read
   */
  async markThreadAsRead(threadId: string): Promise<MessageThread> {
    const response = await api.post<MessageThread>(`/communications/threads/${threadId}/read`);
    return response.data;
  }

  /**
   * Archive thread
   */
  async archiveThread(threadId: string): Promise<MessageThread> {
    const response = await api.post<MessageThread>(`/communications/threads/${threadId}/archive`);
    return response.data;
  }

  /**
   * Get message templates
   */
  async getTemplates(type?: 'EMAIL' | 'SMS', category?: string): Promise<MessageTemplate[]> {
    const response = await api.get<MessageTemplate[]>('/communications/templates', {
      params: { type, category },
    });
    return response.data;
  }

  /**
   * Get a single template
   */
  async getTemplateById(templateId: string): Promise<MessageTemplate> {
    const response = await api.get<MessageTemplate>(`/communications/templates/${templateId}`);
    return response.data;
  }

  /**
   * Create template
   */
  async createTemplate(data: Omit<MessageTemplate, 'id' | 'usage_count' | 'last_used_at' | 'created_by' | 'created_by_name' | 'created_at' | 'updated_at'>): Promise<MessageTemplate> {
    const response = await api.post<MessageTemplate>('/communications/templates', data);
    return response.data;
  }

  /**
   * Update template
   */
  async updateTemplate(templateId: string, data: Partial<MessageTemplate>): Promise<MessageTemplate> {
    const response = await api.patch<MessageTemplate>(`/communications/templates/${templateId}`, data);
    return response.data;
  }

  /**
   * Delete template
   */
  async deleteTemplate(templateId: string): Promise<void> {
    await api.delete(`/communications/templates/${templateId}`);
  }

  /**
   * Preview template with variables
   */
  async previewTemplate(templateId: string, variables: Record<string, string>): Promise<{
    subject?: string;
    body: string;
    html_content?: string;
  }> {
    const response = await api.post(`/communications/templates/${templateId}/preview`, { variables });
    return response.data;
  }

  /**
   * Get communication statistics
   */
  async getStats(filters?: {
    date_from?: string;
    date_to?: string;
    job_id?: string;
    campaign_id?: string;
  }): Promise<CommunicationStats> {
    const response = await api.get<CommunicationStats>('/communications/stats', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Get inbox settings
   */
  async getInboxSettings(): Promise<InboxSettings> {
    const response = await api.get<InboxSettings>('/communications/settings');
    return response.data;
  }

  /**
   * Update inbox settings
   */
  async updateInboxSettings(settings: Partial<InboxSettings>): Promise<InboxSettings> {
    const response = await api.patch<InboxSettings>('/communications/settings', settings);
    return response.data;
  }

  /**
   * Get quick replies
   */
  async getQuickReplies(): Promise<QuickReply[]> {
    const response = await api.get<QuickReply[]>('/communications/quick-replies');
    return response.data;
  }

  /**
   * Create quick reply
   */
  async createQuickReply(data: Omit<QuickReply, 'id' | 'usage_count' | 'created_by' | 'created_at' | 'updated_at'>): Promise<QuickReply> {
    const response = await api.post<QuickReply>('/communications/quick-replies', data);
    return response.data;
  }

  /**
   * Update quick reply
   */
  async updateQuickReply(quickReplyId: string, data: Partial<QuickReply>): Promise<QuickReply> {
    const response = await api.patch<QuickReply>(`/communications/quick-replies/${quickReplyId}`, data);
    return response.data;
  }

  /**
   * Delete quick reply
   */
  async deleteQuickReply(quickReplyId: string): Promise<void> {
    await api.delete(`/communications/quick-replies/${quickReplyId}`);
  }

  /**
   * Get email providers
   */
  async getEmailProviders(): Promise<EmailProvider[]> {
    const response = await api.get<EmailProvider[]>('/communications/providers');
    return response.data;
  }

  /**
   * Connect email provider
   */
  async connectEmailProvider(provider: 'GMAIL' | 'OUTLOOK', authCode: string): Promise<EmailProvider> {
    const response = await api.post<EmailProvider>('/communications/providers/connect', {
      provider,
      auth_code: authCode,
    });
    return response.data;
  }

  /**
   * Disconnect email provider
   */
  async disconnectEmailProvider(providerId: string): Promise<void> {
    await api.delete(`/communications/providers/${providerId}`);
  }

  /**
   * Sync email provider
   */
  async syncEmailProvider(providerId: string): Promise<{
    synced_messages: number;
    last_synced_at: string;
  }> {
    const response = await api.post(`/communications/providers/${providerId}/sync`);
    return response.data;
  }

  /**
   * Get scheduled messages
   */
  async getScheduledMessages(): Promise<Message[]> {
    const response = await api.get<Message[]>('/communications/scheduled');
    return response.data;
  }

  /**
   * Cancel scheduled message
   */
  async cancelScheduledMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/cancel`);
    return response.data;
  }

  /**
   * Reschedule message
   */
  async rescheduleMessage(messageId: string, scheduledAt: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/reschedule`, {
      scheduled_at: scheduledAt,
    });
    return response.data;
  }

  /**
   * Get unread count
   */
  async getUnreadCount(): Promise<{
    total: number;
    emails: number;
    sms: number;
  }> {
    const response = await api.get('/communications/unread-count');
    return response.data;
  }

  /**
   * Search messages
   */
  async searchMessages(query: string, filters?: MessageFilters): Promise<Message[]> {
    const response = await api.get<Message[]>('/communications/search', {
      params: { query, ...filters },
    });
    return response.data;
  }

  /**
   * Export messages
   */
  async exportMessages(filters?: MessageFilters, format: 'csv' | 'xlsx' = 'xlsx'): Promise<Blob> {
    const response = await api.post(
      '/communications/export',
      { filters, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Get message delivery status
   */
  async getDeliveryStatus(messageId: string): Promise<{
    status: string;
    delivered_at?: string;
    opened_at?: string;
    clicked_at?: string;
    failed_reason?: string;
    bounce_reason?: string;
  }> {
    const response = await api.get(`/communications/messages/${messageId}/status`);
    return response.data;
  }

  /**
   * Retry failed message
   */
  async retryMessage(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/retry`);
    return response.data;
  }

  /**
   * Get conversation with candidate
   */
  async getCandidateConversation(candidateId: string): Promise<Message[]> {
    const response = await api.get<Message[]>(`/communications/candidates/${candidateId}/messages`);
    return response.data;
  }

  /**
   * Get drafts
   */
  async getDrafts(): Promise<Message[]> {
    const response = await api.get<Message[]>('/communications/drafts');
    return response.data;
  }

  /**
   * Send draft
   */
  async sendDraft(messageId: string): Promise<Message> {
    const response = await api.post<Message>(`/communications/messages/${messageId}/send`);
    return response.data;
  }
}

export const communicationService = new CommunicationService();

