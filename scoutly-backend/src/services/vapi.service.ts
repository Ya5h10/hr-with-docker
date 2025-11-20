import axios from 'axios';

/**
 * Vapi AI Calling Service
 * Integration with Vapi for AI-powered phone calls
 * Docs: https://docs.vapi.ai/
 */
export class VapiService {
  private apiKey: string;
  private baseUrl = 'https://api.vapi.ai';

  constructor() {
    this.apiKey = process.env.VAPI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('VAPI_API_KEY not configured. AI calling features will not work.');
    }
  }

  /**
   * Initiate an AI call to a candidate
   */
  async makeCall(options: {
    phoneNumber: string;
    assistantId?: string;
    name?: string;
    metadata?: Record<string, any>;
    assistantOverrides?: {
      variableValues?: Record<string, string>;
    };
  }) {
    try {
      if (!this.apiKey) {
        throw new Error('Vapi API key not configured');
      }

      const requestBody: any = {
        customer: {
          number: options.phoneNumber,
          name: options.name,
        },
        metadata: options.metadata,
      };

      // Add assistantId if provided
      if (options.assistantId) {
        requestBody.assistantId = options.assistantId;
      }

      // Add assistantOverrides if provided
      if (options.assistantOverrides?.variableValues) {
        requestBody.assistantOverrides = {
          variableValues: options.assistantOverrides.variableValues,
        };
      }

      const response = await axios.post(
        `${this.baseUrl}/call`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 seconds timeout
        }
      );

      return {
        callId: response.data.id,
        status: response.data.status,
        startedAt: response.data.startedAt,
      };
    } catch (error: any) {
      console.error('Vapi call error:', error.response?.data || error.message);
      throw new Error('Failed to initiate AI call');
    }
  }

  /**
   * Get call details and transcript
   */
  async getCall(callId: string) {
    try {
      if (!this.apiKey) {
        throw new Error('Vapi API key not configured');
      }

      const response = await axios.get(`${this.baseUrl}/call/${callId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        timeout: 30000, // 30 seconds timeout
      });

      return {
        id: response.data.id,
        status: response.data.status,
        duration: response.data.duration,
        transcript: response.data.transcript,
        recording: response.data.recordingUrl,
        cost: response.data.cost,
        endedAt: response.data.endedAt,
      };
    } catch (error: any) {
      console.error('Vapi get call error:', error.response?.data || error.message);
      throw new Error('Failed to fetch call details');
    }
  }

  /**
   * Create a custom AI assistant for calls
   */
  async createAssistant(options: {
    name: string;
    voice: string;
    model: string;
    firstMessage: string;
    systemPrompt: string;
  }) {
    try {
      if (!this.apiKey) {
        throw new Error('Vapi API key not configured');
      }

      const response = await axios.post(
        `${this.baseUrl}/assistant`,
        {
          name: options.name,
          voice: options.voice,
          model: options.model,
          firstMessage: options.firstMessage,
          systemPrompt: options.systemPrompt,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 seconds timeout
        }
      );

      return {
        assistantId: response.data.id,
        name: response.data.name,
      };
    } catch (error: any) {
      console.error('Vapi create assistant error:', error.response?.data || error.message);
      throw new Error('Failed to create AI assistant');
    }
  }

  /**
   * Build assistant variable values from job, company, and candidate data
   * These variables will be available in the Vapi assistant script
   */
  buildAssistantVariables(data: {
    candidate: {
      name: string;
      currentRole?: string | null;
      location?: string | null;
      experience?: number | null;
    };
    job: {
      title: string;
      description: string;
      location: string;
      workLocation?: string | null;
      type?: string | null;
      salaryMin?: number | null;
      salaryMax?: number | null;
      currency?: string | null;
      requiredSkills?: string[];
      preferredSkills?: string[];
      responsibilities?: string[];
      benefits?: string[];
      experienceLevel?: string | null;
    };
    company: {
      name: string;
      domain?: string | null;
    };
  }): Record<string, string> {
    const { candidate, job, company } = data;

    // Format salary range
    let salaryRange = 'Not disclosed';
    if (job.salaryMin && job.salaryMax) {
      const currency = job.currency || 'USD';
      const currencySymbol = currency === 'USD' ? '$' : currency;
      salaryRange = `${currencySymbol}${job.salaryMin.toLocaleString()}–${currencySymbol}${job.salaryMax.toLocaleString()}`;
    } else if (job.salaryMin) {
      const currency = job.currency || 'USD';
      const currencySymbol = currency === 'USD' ? '$' : currency;
      salaryRange = `Starting at ${currencySymbol}${job.salaryMin.toLocaleString()}`;
    }

    // Format key requirements (required + preferred skills)
    const allSkills = [
      ...(job.requiredSkills || []),
      ...(job.preferredSkills || []),
    ];
    const keyRequirements = allSkills.length > 0 
      ? allSkills.join(', ') 
      : 'See job description';

    // Format responsibilities (first 5, separated by semicolons)
    const responsibilities = job.responsibilities && job.responsibilities.length > 0
      ? job.responsibilities.slice(0, 5).join('; ')
      : 'See job description';

    // Format benefits
    const benefitsList = job.benefits && job.benefits.length > 0
      ? job.benefits.join(', ')
      : 'Competitive benefits package';

    // Build company profile
    const companyProfile = company.domain 
      ? `${company.name} (${company.domain})`
      : company.name;

    // Format work location
    const workLocationText = job.workLocation || job.location || 'Not specified';
    const workTypeText = job.type || 'Full-time';

    // Format experience level
    const experienceLevelText = job.experienceLevel || 'Not specified';

    // Format candidate experience
    const candidateExperience = candidate.experience 
      ? `${candidate.experience} years`
      : 'Not specified';

    return {
      // Candidate Information
      candidate_name: candidate.name,
      candidate_current_role: candidate.currentRole || 'Not specified',
      candidate_location: candidate.location || 'Not specified',
      candidate_experience_years: candidateExperience,

      // Company Information
      company_name: company.name,
      company_profile: companyProfile,
      company_domain: company.domain || 'Not specified',

      // Job Information
      job_title: job.title,
      job_description: job.description.substring(0, 1000), // Limit to 1000 chars for Vapi
      job_location: job.location,
      work_location: workLocationText,
      work_type: workTypeText,
      experience_level: experienceLevelText,
      key_requirements: keyRequirements,
      required_skills: (job.requiredSkills || []).join(', ') || 'Not specified',
      preferred_skills: (job.preferredSkills || []).join(', ') || 'None',
      job_responsibilities: responsibilities,
      job_benefits: benefitsList,
      salary_range: salaryRange,
    };
  }

  /**
   * Bulk call initiation
   */
  async bulkCalls(calls: Array<{
    phoneNumber: string;
    name: string;
    metadata?: Record<string, any>;
    assistantOverrides?: {
      variableValues?: Record<string, string>;
    };
  }>) {
    const results = {
      successful: [] as any[],
      failed: [] as any[],
    };

    for (const call of calls) {
      try {
        const result = await this.makeCall(call);
        results.successful.push({ ...call, ...result });
      } catch (error) {
        results.failed.push({ ...call, error: 'Failed to initiate' });
      }
    }

    return results;
  }
}

export const vapiService = new VapiService();
export default vapiService;

