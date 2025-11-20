import api from './api';

// AI Candidate Scoring and Insights
export interface AIScore {
  overall: number;
  technical: number;
  cultural: number;
  experience: number;
  communication: number;
  confidence: number;
}

export interface AIInsight {
  type: 'strength' | 'concern' | 'recommendation' | 'prediction';
  category: string;
  title: string;
  description: string;
  confidence: number;
  severity?: 'low' | 'medium' | 'high';
}

export interface AIAnalysis {
  scores: AIScore;
  insights: AIInsight[];
  recommendations: string[];
  redFlags: {
    flag: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
  }[];
  predictions: {
    successProbability: number;
    retentionRisk: 'low' | 'medium' | 'high';
    interviewPerformance: 'low' | 'medium' | 'high';
    onboardingTime: string;
  };
  matchBreakdown: {
    skills: number;
    experience: number;
    location: number;
    salary: number;
    cultural: number;
  };
}

export interface ResumeParseResult {
  name: string;
  email: string;
  phone: string;
  location?: string;
  summary?: string;
  skills: Array<{
    name: string;
    level: number;
    category: string;
    yearsExperience?: number;
  }>;
  experience: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
    description: string;
    achievements: string[];
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field: string;
    startDate?: string;
    endDate?: string;
    grade?: string;
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    issueDate?: string;
    expiryDate?: string;
  }>;
  languages: Array<{
    name: string;
    proficiency: string;
  }>;
  confidence: number;
}

export interface SemanticSearchQuery {
  query: string;
  filters?: {
    skills?: string[];
    experience?: { min?: number; max?: number };
    location?: string[];
    salaryRange?: { min?: number; max?: number };
  };
  limit?: number;
}

export interface SemanticSearchResult {
  candidateId: string;
  matchScore: number;
  matchReasons: string[];
  highlights: {
    field: string;
    text: string;
  }[];
}

export interface CallAnalysis {
  callId: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
  sentimentScore: number;
  topics: string[];
  keyPoints: string[];
  technicalAssessment?: {
    skill: string;
    score: number;
  }[];
  communicationQuality: {
    clarity: number;
    confidence: number;
    articulation: number;
    overall: number;
  };
  interests: string[];
  concerns: string[];
  quotes: string[];
  redFlags?: Array<{
    flag: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  recommendation: 'strong_hire' | 'hire' | 'maybe' | 'pass';
  suggestedNextSteps: string[];
  confidenceScore: number;
}

class AIService {
  // Analyze candidate profile and generate AI insights
  async analyzeCandidateProfile(candidateId: string): Promise<AIAnalysis> {
    const response = await api.post(`/ai/analyze-candidate/${candidateId}`);
    return response.data;
  }

  // Generate match score between candidate and job
  async calculateMatchScore(candidateId: string, jobId: string): Promise<{
    overallScore: number;
    breakdown: AIAnalysis['matchBreakdown'];
    explanation: string;
  }> {
    const response = await api.post('/ai/match-score', {
      candidateId,
      jobId,
    });
    return response.data;
  }

  // Parse resume using AI
  async parseResume(file: File): Promise<ResumeParseResult> {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/ai/parse-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Batch parse multiple resumes
  async batchParseResumes(files: File[]): Promise<{
    successful: ResumeParseResult[];
    failed: Array<{ fileName: string; error: string }>;
  }> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('resumes', file);
    });

    const response = await api.post('/ai/batch-parse-resumes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Semantic search for candidates
  async semanticSearch(query: SemanticSearchQuery): Promise<{
    results: SemanticSearchResult[];
    total: number;
    queryUnderstanding: string;
  }> {
    const response = await api.post('/ai/semantic-search', query);
    return response.data;
  }

  // AI-powered candidate sourcing
  async sourceCandidates(jobId: string, options: {
    platforms: ('linkedin' | 'github' | 'stackoverflow' | 'indeed')[];
    maxCandidates: number;
    filters?: any;
  }): Promise<{
    jobId: string;
    candidatesFound: number;
    candidates: any[];
    creditsUsed: number;
  }> {
    const response = await api.post(`/ai/source-candidates/${jobId}`, options);
    return response.data;
  }

  // Analyze AI call transcript
  async analyzeCallTranscript(callId: string): Promise<CallAnalysis> {
    const response = await api.get(`/ai/analyze-call/${callId}`);
    return response.data;
  }

  // Generate call script using AI
  async generateCallScript(options: {
    purpose: string;
    jobTitle: string;
    companyName: string;
    keyPoints: string[];
    tone?: 'professional' | 'friendly' | 'casual';
  }): Promise<{
    script: string;
    estimatedDuration: number;
    suggestions: string[];
  }> {
    const response = await api.post('/ai/generate-call-script', options);
    return response.data;
  }

  // Get AI-powered recommendations for a candidate
  async getCandidateRecommendations(candidateId: string): Promise<{
    nextActions: Array<{
      action: string;
      reason: string;
      priority: 'high' | 'medium' | 'low';
    }>;
    similarCandidates: Array<{
      id: string;
      name: string;
      matchScore: number;
      reason: string;
    }>;
    jobRecommendations: Array<{
      jobId: string;
      jobTitle: string;
      matchScore: number;
      reason: string;
    }>;
  }> {
    const response = await api.get(`/ai/candidate-recommendations/${candidateId}`);
    return response.data;
  }

  // Predict candidate success
  async predictCandidateSuccess(candidateId: string, jobId: string): Promise<{
    successProbability: number;
    factors: Array<{
      factor: string;
      impact: 'positive' | 'negative' | 'neutral';
      weight: number;
    }>;
    confidence: number;
    explanation: string;
  }> {
    const response = await api.post('/ai/predict-success', {
      candidateId,
      jobId,
    });
    return response.data;
  }

  // Generate interview questions using AI
  async generateInterviewQuestions(options: {
    candidateId: string;
    jobId: string;
    interviewType: string;
    numQuestions?: number;
  }): Promise<{
    questions: Array<{
      question: string;
      category: string;
      difficulty: 'easy' | 'medium' | 'hard';
      followUps: string[];
    }>;
  }> {
    const response = await api.post('/ai/generate-interview-questions', options);
    return response.data;
  }

  // Analyze interview feedback using AI
  async analyzeInterviewFeedback(interviewId: string): Promise<{
    overallAssessment: string;
    strengths: string[];
    weaknesses: string[];
    recommendation: 'strong_hire' | 'hire' | 'maybe' | 'pass';
    confidence: number;
  }> {
    const response = await api.get(`/ai/analyze-interview/${interviewId}`);
    return response.data;
  }

  // AI-powered email generation
  async generateEmail(options: {
    purpose: 'outreach' | 'follow-up' | 'interview-invite' | 'offer' | 'rejection';
    candidateId: string;
    jobId?: string;
    tone?: 'professional' | 'friendly' | 'formal';
    keyPoints?: string[];
  }): Promise<{
    subject: string;
    body: string;
    suggestions: string[];
  }> {
    const response = await api.post('/ai/generate-email', options);
    return response.data;
  }

  // Predict salary expectations
  async predictSalary(candidateId: string): Promise<{
    estimatedRange: { min: number; max: number };
    confidence: number;
    factors: string[];
  }> {
    const response = await api.get(`/ai/predict-salary/${candidateId}`);
    return response.data;
  }

  // Get AI insights for analytics
  async getAnalyticsInsights(timeRange: string): Promise<{
    insights: Array<{
      type: 'trend' | 'anomaly' | 'recommendation';
      title: string;
      description: string;
      actionable: boolean;
      priority: 'high' | 'medium' | 'low';
    }>;
    predictions: {
      nextMonthHires: number;
      timeToHireChange: number;
      topPerformingSource: string;
    };
  }> {
    const response = await api.get('/ai/analytics-insights', {
      params: { timeRange },
    });
    return response.data;
  }

  // Detect duplicate candidates using AI
  async detectDuplicates(candidateId: string): Promise<{
    possibleDuplicates: Array<{
      candidateId: string;
      name: string;
      matchProbability: number;
      matchReasons: string[];
    }>;
  }> {
    const response = await api.get(`/ai/detect-duplicates/${candidateId}`);
    return response.data;
  }

  // AI-powered skill extraction from text
  async extractSkills(text: string): Promise<{
    skills: Array<{
      name: string;
      category: string;
      confidence: number;
    }>;
  }> {
    const response = await api.post('/ai/extract-skills', { text });
    return response.data;
  }

  // Get AI training status and usage
  async getAIStatus(): Promise<{
    modelsActive: boolean;
    creditsRemaining: number;
    usageStats: {
      resumesParsed: number;
      callsAnalyzed: number;
      searchesPerformed: number;
      candidatesSourced: number;
    };
    lastUpdated: string;
  }> {
    const response = await api.get('/ai/status');
    return response.data;
  }
}

export const aiService = new AIService();
export default aiService;

