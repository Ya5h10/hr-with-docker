import api from './api';

export interface AICallSchedulingDetails {
  call: {
    id: string;
    status: string;
    purpose: string;
    scheduledAt?: string;
    candidateConfirmedAt?: string;
  };
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  job: {
    id: string;
    title: string;
    description: string;
    location: string;
    createdBy: {
      name: string;
      email: string;
    };
  };
  slots: Array<{
    id: string;
    start: string;
    end: string;
    status: string;
    isBooked: boolean;
    isAvailable: boolean;
  }>;
  bookedSlotId: string | null;
  expiresAt: string;
}

class AICallSchedulingService {
  async generateSchedulingLink(
    callId: string,
    options?: { regenerate?: boolean; sendEmail?: boolean; message?: string }
  ) {
    const response = await api.post<{
      callId: string;
      token: string;
      schedulingUrl: string;
      expiresAt: string;
      availableSlotsCount: number;
      emailSent: boolean;
    }>(`/ai-calls/${callId}/generate-scheduling-link`, options ?? {});
    return response.data;
  }

  async getSchedulingDetails(token: string): Promise<AICallSchedulingDetails> {
    const response = await api.get<AICallSchedulingDetails>(`/ai-call/${token}`);
    return response.data;
  }

  async bookSlot(token: string, slotId: string) {
    const response = await api.post<{
      success: boolean;
      slot: any;
      call: any;
      message: string;
    }>(`/ai-call/${token}/book`, { slotId });
    return response.data;
  }

  async rescheduleSlot(token: string, slotId: string) {
    const response = await api.post<{
      success: boolean;
      slot: any;
      call: any;
      message: string;
    }>(`/ai-call/${token}/reschedule`, { slotId });
    return response.data;
  }
}

export const aiCallSchedulingService = new AICallSchedulingService();
export default aiCallSchedulingService;

