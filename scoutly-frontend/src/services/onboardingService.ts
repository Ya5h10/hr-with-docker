import api from './api';

export interface OnboardingDocument {
  id: string;
  jobId: string;
  name: string;
  type: 'CONTRACT' | 'OFFER_LETTER' | 'POLICY' | 'OTHER';
  url: string;
  size: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface JobOnboardingForm {
  id: string;
  jobId: string;
  formUrl: string;
  token: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingFormSubmission {
  id: string;
  candidateId: string;
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  jobId: string;
  formData: any;
  signedDocuments?: string[];
  status: 'SUBMITTED' | 'PENDING';
  token: string;
  submittedAt?: string;
  createdAt: string;
}

export interface OnboardingFormData {
  form: {
    id: string;
    formUrl: string;
    status: string;
  };
  documents: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    size: number;
  }>;
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  job: {
    id: string;
    title: string;
  };
  submission: {
    id: string;
    status: string;
    submittedAt?: string;
  };
}

class OnboardingService {
  // Document management
  async uploadDocument(jobId: string, file: File, type: string): Promise<OnboardingDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await api.post<{ document: OnboardingDocument }>(
      `/jobs/${jobId}/onboarding/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.document;
  }

  async getDocuments(jobId: string): Promise<OnboardingDocument[]> {
    const response = await api.get<{ documents: OnboardingDocument[] }>(
      `/jobs/${jobId}/onboarding/documents`
    );
    return response.data.documents;
  }

  async deleteDocument(jobId: string, documentId: string): Promise<void> {
    await api.delete(`/jobs/${jobId}/onboarding/documents/${documentId}`);
  }

  // Form management
  async createForm(jobId: string): Promise<{ formId: string; formUrl: string }> {
    const response = await api.post<{ formId: string; formUrl: string }>(
      `/jobs/${jobId}/onboarding/form`
    );
    return response.data;
  }

  async getForm(jobId: string): Promise<JobOnboardingForm> {
    const response = await api.get<{ form: JobOnboardingForm }>(
      `/jobs/${jobId}/onboarding/form`
    );
    return response.data.form;
  }

  // Email sending
  async sendOnboardingEmail(
    jobId: string,
    data: {
      candidateIds: string[];
      formUrl: string;
      message: string;
    }
  ): Promise<{ sent: number; failed: number }> {
    const response = await api.post<{ sent: number; failed: number }>(
      `/jobs/${jobId}/onboarding/send-email`,
      data
    );
    return response.data;
  }

  // Form submission tracking
  async getSubmissions(jobId: string): Promise<OnboardingFormSubmission[]> {
    const response = await api.get<{ submissions: OnboardingFormSubmission[] }>(
      `/jobs/${jobId}/onboarding/submissions`
    );
    return response.data.submissions;
  }

  // Public routes (no auth)
  async getFormByToken(token: string): Promise<OnboardingFormData> {
    const response = await api.get<OnboardingFormData>(`/onboarding/${token}`);
    return response.data;
  }

  async submitForm(
    token: string,
    formData: any,
    signedDocuments?: File[]
  ): Promise<{ success: boolean; submissionId: string }> {
    const submitFormData = new FormData();
    submitFormData.append('formData', JSON.stringify(formData));
    
    if (signedDocuments && signedDocuments.length > 0) {
      signedDocuments.forEach((file) => {
        submitFormData.append('signedDocuments', file);
      });
    }

    const response = await api.post<{ success: boolean; submissionId: string }>(
      `/onboarding/${token}/submit`,
      submitFormData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }
}

export const onboardingService = new OnboardingService();
export default onboardingService;

