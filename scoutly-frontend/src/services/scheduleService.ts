import api from './api';
import type { AvailabilitySlot, AvailabilityType, BookingDetails } from '@/types';

class ScheduleService {
  async getAvailability(
    jobId: string,
    params?: {
      type?: AvailabilityType;
      status?: string;
    }
  ): Promise<AvailabilitySlot[]> {
    const response = await api.get<{ slots: AvailabilitySlot[] }>(`/schedule/jobs/${jobId}/availability`, {
      params,
    });
    return response.data.slots;
  }

  async createSlot(
    jobId: string,
    data: {
      type: AvailabilityType;
      start: string;
      durationMinutes?: number;
      end?: string;
      candidateId?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<AvailabilitySlot> {
    const response = await api.post<{ slot: AvailabilitySlot }>(`/schedule/jobs/${jobId}/availability`, data);
    return response.data.slot;
  }

  async deleteSlot(jobId: string, slotId: string): Promise<void> {
    await api.delete(`/schedule/jobs/${jobId}/availability/${slotId}`);
  }

  async sendAICallInvite(
    jobId: string,
    data: {
      candidateId: string;
      slotIds?: string[];
      purpose?: string;
    }
  ) {
    const response = await api.post(`/schedule/jobs/${jobId}/ai-calls/invite`, data);
    return response.data;
  }

  async sendInterviewInvite(
    jobId: string,
    data: {
      candidateId: string;
      slotIds?: string[];
      interviewType?: string;
      durationMinutes?: number;
    }
  ) {
    const response = await api.post(`/schedule/jobs/${jobId}/interviews/invite`, data);
    return response.data;
  }

  async getBookingDetails(token: string): Promise<BookingDetails> {
    const response = await api.get<BookingDetails>(`/schedule/booking/${token}`);
    return response.data;
  }

  async confirmBooking(token: string, slotId: string) {
    const response = await api.post(`/schedule/booking/${token}/confirm`, { slotId });
    return response.data;
  }

  async rescheduleBooking(token: string, slotId: string) {
    const response = await api.post(`/schedule/booking/${token}/reschedule`, { slotId });
    return response.data;
  }
}

export const scheduleService = new ScheduleService();
export default scheduleService;

