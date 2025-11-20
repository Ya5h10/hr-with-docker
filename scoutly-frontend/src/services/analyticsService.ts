import api from './api';

export interface KPIMetrics {
  totalCandidates: number;
  totalCandidatesChange: number;
  placements: number;
  placementsChange: number;
  responseRate: number;
  responseRateChange: number;
  avgTimeToHire: number;
  avgTimeToHireChange: number;
}

export interface SourcePerformanceData {
  source: string;
  sourced: number;
  applied: number;
}

export interface FunnelConversionData {
  stage: string;
  count: number;
  percentage: number;
}

export interface TimeToHireData {
  month: string;
  days: number;
  hires: number;
}

export interface SkillData {
  name: string;
  value: number;
  color: string;
}

export interface InterviewSuccessData {
  type: string;
  passed: number;
  failed: number;
}

export interface CandidateSourceData {
  name: string;
  value: number;
  color: string;
}

export interface AnalyticsDashboardData {
  kpis: KPIMetrics;
  sourcePerformance: SourcePerformanceData[];
  funnelConversion: FunnelConversionData[];
  timeToHire: TimeToHireData[];
  topSkills: SkillData[];
  interviewSuccess: InterviewSuccessData[];
  candidateSources: CandidateSourceData[];
  insights: {
    bestSource: string;
    bestSourceImprovement: string;
    bottleneckStage: string;
    bottleneckRate: string;
    recommendation: string;
    recommendationDetail: string;
  };
}

export interface AnalyticsFilters {
  dateRange: '7d' | '30d' | '90d' | '1y';
  jobId?: string;
  departmentId?: string;
}

export interface ExportOptions {
  format: 'pdf' | 'xlsx' | 'csv';
  charts: string[];
  includeRawData: boolean;
}

class AnalyticsService {
  /**
   * Fetch all analytics dashboard data
   */
  async getDashboardData(filters: AnalyticsFilters): Promise<AnalyticsDashboardData> {
    const response = await api.get<AnalyticsDashboardData>('/analytics/dashboard', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch KPI metrics only
   */
  async getKPIMetrics(filters: AnalyticsFilters): Promise<KPIMetrics> {
    const response = await api.get<KPIMetrics>('/analytics/kpis', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch source performance data
   */
  async getSourcePerformance(filters: AnalyticsFilters): Promise<SourcePerformanceData[]> {
    const response = await api.get<SourcePerformanceData[]>('/analytics/source-performance', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch funnel conversion data
   */
  async getFunnelConversion(filters: AnalyticsFilters): Promise<FunnelConversionData[]> {
    const response = await api.get<FunnelConversionData[]>('/analytics/funnel-conversion', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch time to hire trend
   */
  async getTimeToHire(filters: AnalyticsFilters): Promise<TimeToHireData[]> {
    const response = await api.get<TimeToHireData[]>('/analytics/time-to-hire', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch top skills
   */
  async getTopSkills(filters: AnalyticsFilters): Promise<SkillData[]> {
    const response = await api.get<SkillData[]>('/analytics/top-skills', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch interview success rates
   */
  async getInterviewSuccess(filters: AnalyticsFilters): Promise<InterviewSuccessData[]> {
    const response = await api.get<InterviewSuccessData[]>('/analytics/interview-success', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Fetch candidate sources breakdown
   */
  async getCandidateSources(filters: AnalyticsFilters): Promise<CandidateSourceData[]> {
    const response = await api.get<CandidateSourceData[]>('/analytics/candidate-sources', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Export analytics data
   */
  async exportAnalytics(filters: AnalyticsFilters, options: ExportOptions): Promise<Blob> {
    const response = await api.post(
      '/analytics/export',
      {
        filters,
        options,
      },
      {
        responseType: 'blob',
      }
    );
    return response.data;
  }

  /**
   * Get detailed drill-down data for a specific metric
   */
  async getDrillDownData(
    metric: string,
    filters: AnalyticsFilters,
    additionalParams?: Record<string, any>
  ): Promise<any> {
    const response = await api.get(`/analytics/drill-down/${metric}`, {
      params: { ...filters, ...additionalParams },
    });
    return response.data;
  }

  /**
   * Get AI-generated insights
   */
  async getAIInsights(filters: AnalyticsFilters): Promise<any> {
    const response = await api.get('/analytics/ai-insights', {
      params: filters,
    });
    return response.data;
  }

  /**
   * Get custom report
   */
  async getCustomReport(reportConfig: any): Promise<any> {
    const response = await api.post('/analytics/custom-report', reportConfig);
    return response.data;
  }

  /**
   * Save custom dashboard layout
   */
  async saveDashboardLayout(layout: any): Promise<void> {
    await api.post('/analytics/dashboard-layout', layout);
  }

  /**
   * Get saved dashboard layout
   */
  async getDashboardLayout(): Promise<any> {
    const response = await api.get('/analytics/dashboard-layout');
    return response.data;
  }
}

export const analyticsService = new AnalyticsService();

