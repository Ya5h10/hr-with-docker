import api from './api';
import {
  Candidate,
  CandidateActivity,
  ScoreHistory,
  AIInsight,
  CandidateNote,
} from '@/types';

class CandidateService {
  /**
   * Get single candidate by ID
   */
  async getCandidate(id: string): Promise<Candidate> {
    const response = await api.get<Candidate>(`/candidates/${id}`);
    return response.data;
  }

  /**
   * Get all candidates with filters
   */
  async getCandidates(params?: {
    job_id?: string;
    stage?: string;
    source?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ candidates: Candidate[]; total: number }> {
    const response = await api.get<{ candidates: Candidate[]; total: number }>(
      '/candidates',
      { params }
    );
    return response.data;
  }

  /**
   * Create new candidate
   */
  async createCandidate(data: Partial<Candidate>): Promise<Candidate> {
    const response = await api.post<Candidate>('/candidates', data);
    return response.data;
  }

  /**
   * Update candidate
   */
  async updateCandidate(id: string, data: Partial<Candidate>): Promise<Candidate> {
    const response = await api.put<Candidate>(`/candidates/${id}`, data);
    return response.data;
  }

  /**
   * Delete candidate
   */
  async deleteCandidate(id: string): Promise<void> {
    await api.delete(`/candidates/${id}`);
  }

  /**
   * Update candidate stage
   */
  async updateStage(id: string, stage: string): Promise<Candidate> {
    const response = await api.patch<Candidate>(`/candidates/${id}/stage`, { stage });
    return response.data;
  }

  /**
   * Get candidate activity timeline
   */
  async getActivity(candidateId: string): Promise<CandidateActivity[]> {
    const response = await api.get<CandidateActivity[]>(
      `/candidates/${candidateId}/activity`
    );
    return response.data;
  }

  /**
   * Get candidate score history
   */
  async getScoreHistory(candidateId: string): Promise<ScoreHistory[]> {
    const response = await api.get<ScoreHistory[]>(
      `/candidates/${candidateId}/score-history`
    );
    return response.data;
  }

  /**
   * Get AI insights for candidate
   */
  async getAIInsights(candidateId: string): Promise<AIInsight[]> {
    const response = await api.get<AIInsight[]>(
      `/candidates/${candidateId}/ai-insights`
    );
    return response.data;
  }

  /**
   * Get candidate notes
   */
  async getNotes(candidateId: string): Promise<CandidateNote[]> {
    const response = await api.get<CandidateNote[]>(
      `/candidates/${candidateId}/notes`
    );
    return response.data;
  }

  /**
   * Create candidate note
   */
  async createNote(
    candidateId: string,
    content: string,
    pinned = false
  ): Promise<CandidateNote> {
    const response = await api.post<CandidateNote>(
      `/candidates/${candidateId}/notes`,
      { content, pinned }
    );
    return response.data;
  }

  /**
   * Update candidate note
   */
  async updateNote(
    candidateId: string,
    noteId: string,
    content: string
  ): Promise<CandidateNote> {
    const response = await api.put<CandidateNote>(
      `/candidates/${candidateId}/notes/${noteId}`,
      { content }
    );
    return response.data;
  }

  /**
   * Delete candidate note
   */
  async deleteNote(candidateId: string, noteId: string): Promise<void> {
    await api.delete(`/candidates/${candidateId}/notes/${noteId}`);
  }

  /**
   * Upload candidate document
   */
  async uploadDocument(
    candidateId: string,
    file: File,
    type: 'resume' | 'cover_letter' | 'certificate' | 'other'
  ): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await api.post<{ url: string; filename: string }>(
      `/candidates/${candidateId}/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  }

  /**
   * Parse resume (AI-powered)
   */
  async parseResume(file: File): Promise<Partial<Candidate>> {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post<Partial<Candidate>>(
      '/candidates/parse-resume',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  }

  /**
   * Generate mock candidate (for development)
   */
  getMockCandidate(id: string): Candidate {
    return {
      id,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      phone: '+1 (555) 123-4567',
      current_role: 'Senior Frontend Developer',
      current_company: 'TechCorp Inc.',
      location: 'San Francisco, CA',
      experience_years: 8,
      skills: [
        { name: 'React', level: 95, years_experience: 5, category: 'technical', endorsed: true },
        { name: 'TypeScript', level: 90, years_experience: 4, category: 'technical', endorsed: true },
        { name: 'Node.js', level: 85, years_experience: 6, category: 'technical', endorsed: false },
        { name: 'GraphQL', level: 80, years_experience: 3, category: 'technical', endorsed: true },
        { name: 'Next.js', level: 88, years_experience: 3, category: 'technical', endorsed: false },
        { name: 'AWS', level: 75, years_experience: 4, category: 'tool', endorsed: false },
        { name: 'Docker', level: 70, years_experience: 3, category: 'tool', endorsed: false },
        { name: 'Team Leadership', level: 85, years_experience: 3, category: 'soft', endorsed: true },
        { name: 'Agile/Scrum', level: 90, years_experience: 6, category: 'domain', endorsed: true },
        { name: 'System Design', level: 82, years_experience: 4, category: 'domain', endorsed: false },
      ],
      match_score: 92,
      stage: 'screening',
      job_id: 'job-123',
      job_title: 'Senior Full-Stack Developer',
      source: 'SOURCED',
      avatar_url: 'https://i.pravatar.cc/150?img=5',
      resume_url: 'https://example.com/resume.pdf',
      linkedin_url: 'https://linkedin.com/in/sarahjohnson',
      github_url: 'https://github.com/sarahjohnson',
      portfolio_url: 'https://sarahjohnson.dev',
      salary_expectation: 150000,
      notice_period: '2 weeks',
      education: [
        {
          id: 'edu-1',
          institution: 'Stanford University',
          degree: 'Bachelor of Science',
          field_of_study: 'Computer Science',
          start_date: '2011-09-01',
          end_date: '2015-06-01',
          current: false,
          grade: '3.8 GPA',
        },
      ],
      experience: [
        {
          id: 'exp-1',
          company: 'TechCorp Inc.',
          title: 'Senior Frontend Developer',
          location: 'San Francisco, CA',
          start_date: '2020-01-01',
          current: true,
          description: 'Leading a team of 5 developers building modern web applications',
          achievements: [
            'Reduced page load time by 40% through performance optimization',
            'Led migration from JavaScript to TypeScript',
            'Mentored 3 junior developers',
          ],
        },
        {
          id: 'exp-2',
          company: 'StartupXYZ',
          title: 'Frontend Developer',
          location: 'San Francisco, CA',
          start_date: '2017-06-01',
          end_date: '2019-12-01',
          current: false,
          description: 'Built responsive web applications using React and Redux',
          achievements: [
            'Developed 15+ production features',
            'Improved test coverage from 40% to 85%',
          ],
        },
        {
          id: 'exp-3',
          company: 'Digital Agency Co.',
          title: 'Junior Web Developer',
          location: 'Los Angeles, CA',
          start_date: '2015-07-01',
          end_date: '2017-05-01',
          current: false,
          description: 'Created websites for clients using HTML, CSS, and JavaScript',
        },
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'AWS Certified Solutions Architect',
          issuing_organization: 'Amazon Web Services',
          issue_date: '2022-03-15',
          expiry_date: '2025-03-15',
          credential_id: 'AWS-SA-12345',
          credential_url: 'https://aws.amazon.com/verification/12345',
        },
        {
          id: 'cert-2',
          name: 'Professional Scrum Master I',
          issuing_organization: 'Scrum.org',
          issue_date: '2021-08-20',
        },
      ],
      languages: [
        { name: 'English', proficiency: 'native' },
        { name: 'Spanish', proficiency: 'conversational' },
      ],
      created_at: '2024-10-01T10:00:00Z',
      updated_at: '2024-11-10T15:30:00Z',
    };
  }
}

export const candidateService = new CandidateService();

