import api from './api';
import type {
  AICall,
  CreateCallData,
  AIScript,
  CallAnalytics,
  CallScoring,
  CallStatus,
  CallTranscript,
} from '@/types';

class AICallService {
  /**
   * Get all AI calls with optional filters
   */
  async getCalls(
    filters?: {
      status?: CallStatus[];
      purpose?: string[];
      candidate_id?: string;
      job_id?: string;
      date_from?: string;
      date_to?: string;
    },
    page: number = 1,
    limit: number = 20
  ): Promise<{ calls: AICall[]; total: number }> {
    const response = await api.get('/ai-calls', {
      params: { ...filters, page, limit },
    });
    return response.data;
  }

  /**
   * Get a single call by ID
   */
  async getCallById(callId: string): Promise<AICall> {
    const response = await api.get<AICall>(`/ai-calls/${callId}`);
    return response.data;
  }

  /**
   * Schedule a new AI call
   */
  async createCall(data: CreateCallData): Promise<AICall> {
    const response = await api.post<AICall>('/ai-calls', data);
    return response.data;
  }

  /**
   * Update call details
   */
  async updateCall(callId: string, data: Partial<CreateCallData>): Promise<AICall> {
    const response = await api.patch<AICall>(`/ai-calls/${callId}`, data);
    return response.data;
  }

  /**
   * Cancel a scheduled call
   */
  async cancelCall(callId: string): Promise<AICall> {
    const response = await api.post<AICall>(`/ai-calls/${callId}/cancel`);
    return response.data;
  }

  /**
   * Initiate call immediately (for scheduled calls)
   */
  async initiateCall(callId: string): Promise<AICall> {
    const response = await api.post<AICall>(`/ai-calls/${callId}/initiate`);
    return response.data;
  }

  /**
   * Get call transcript
   */
  async getTranscript(callId: string): Promise<CallTranscript[]> {
    const response = await api.get<CallTranscript[]>(`/ai-calls/${callId}/transcript`);
    return response.data;
  }

  /**
   * Get call recording URL
   */
  async getRecording(callId: string): Promise<{ url: string; duration: number }> {
    const response = await api.get(`/ai-calls/${callId}/recording`);
    return response.data;
  }

  /**
   * Get call scoring/analysis
   */
  async getCallScoring(callId: string): Promise<CallScoring> {
    const response = await api.get<CallScoring>(`/ai-calls/${callId}/scoring`);
    return response.data;
  }

  /**
   * Get AI call analytics
   */
  async getAnalytics(filters?: {
    date_from?: string;
    date_to?: string;
    job_id?: string;
  }): Promise<CallAnalytics> {
    const response = await api.get<CallAnalytics>('/ai-calls/analytics', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Get all AI scripts
   */
  async getScripts(purpose?: string): Promise<AIScript[]> {
    const response = await api.get<AIScript[]>('/ai-calls/scripts', {
      params: { purpose },
    });
    return response.data;
  }

  /**
   * Get a single script by ID
   */
  async getScriptById(scriptId: string): Promise<AIScript> {
    const response = await api.get<AIScript>(`/ai-calls/scripts/${scriptId}`);
    return response.data;
  }

  /**
   * Create a new AI script
   */
  async createScript(data: Omit<AIScript, 'id' | 'usage_count' | 'avg_score' | 'created_by' | 'created_at' | 'updated_at'>): Promise<AIScript> {
    const response = await api.post<AIScript>('/ai-calls/scripts', data);
    return response.data;
  }

  /**
   * Update an AI script
   */
  async updateScript(scriptId: string, data: Partial<AIScript>): Promise<AIScript> {
    const response = await api.patch<AIScript>(`/ai-calls/scripts/${scriptId}`, data);
    return response.data;
  }

  /**
   * Delete an AI script
   */
  async deleteScript(scriptId: string): Promise<void> {
    await api.delete(`/ai-calls/scripts/${scriptId}`);
  }

  /**
   * Test AI script with sample data
   */
  async testScript(scriptId: string, testData: {
    candidate_name: string;
    job_title: string;
  }): Promise<{ preview: string }> {
    const response = await api.post(`/ai-calls/scripts/${scriptId}/test`, testData);
    return response.data;
  }

  /**
   * Get available AI voices
   */
  async getVoices(): Promise<{
    id: string;
    name: string;
    gender: string;
    language: string;
    sample_url: string;
  }[]> {
    const response = await api.get('/ai-calls/voices');
    return response.data;
  }

  /**
   * Get supported languages
   */
  async getLanguages(): Promise<{
    code: string;
    name: string;
    native_name: string;
  }[]> {
    const response = await api.get('/ai-calls/languages');
    return response.data;
  }

  /**
   * Estimate cost for a call
   */
  async estimateCost(duration_minutes: number): Promise<{ credits: number; cost_usd: number }> {
    const response = await api.post('/ai-calls/estimate-cost', { duration_minutes });
    return response.data;
  }

  /**
   * Bulk schedule calls
   */
  async bulkSchedule(calls: CreateCallData[]): Promise<{
    success: number;
    failed: number;
    results: AICall[];
  }> {
    const response = await api.post('/ai-calls/bulk-schedule', { calls });
    return response.data;
  }

  /**
   * Get call statistics
   */
  async getStats(): Promise<{
    total_calls: number;
    calls_this_week: number;
    avg_score: number;
    recommendation_rate: number;
  }> {
    const response = await api.get('/ai-calls/stats');
    return response.data;
  }

  /**
   * Export call data
   */
  async exportCalls(
    filters?: { date_from?: string; date_to?: string },
    format: 'csv' | 'xlsx' = 'xlsx'
  ): Promise<Blob> {
    const response = await api.post(
      '/ai-calls/export',
      { filters, format },
      { responseType: 'blob' }
    );
    return response.data;
  }

  /**
   * Get call summary (AI-generated)
   */
  async getCallSummary(callId: string): Promise<{
    summary: string;
    highlights: string[];
    action_items: string[];
  }> {
    const response = await api.get(`/ai-calls/${callId}/summary`);
    return response.data;
  }

  /**
   * Retry failed call
   */
  async retryCall(callId: string): Promise<AICall> {
    const response = await api.post<AICall>(`/ai-calls/${callId}/retry`);
    return response.data;
  }

  /**
   * Get call insights (AI analysis)
   */
  async getInsights(callId: string): Promise<{
    candidate_fit: number;
    communication_quality: number;
    technical_knowledge: number;
    enthusiasm_level: number;
    concerns: string[];
    strengths: string[];
    recommendation: string;
  }> {
    const response = await api.get(`/ai-calls/${callId}/insights`);
    return response.data;
  }

  /**
   * Download transcript as PDF
   */
  async downloadTranscript(callId: string): Promise<Blob> {
    const response = await api.get(`/ai-calls/${callId}/transcript/download`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export const aiCallService = new AICallService();

