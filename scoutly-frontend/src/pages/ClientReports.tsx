import React, { useState } from 'react';
import { Download, FileText, Calendar, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import type { ClientReport } from '@/types';

const ClientReports: React.FC = () => {
  const [selectedJob, setSelectedJob] = useState<string>('all');

  // Mock reports data
  const reports: ClientReport[] = [
    {
      id: 'report-1',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      report_type: 'MONTHLY',
      period_start: '2025-01-01',
      period_end: '2025-01-31',
      metrics: {
        candidates_reviewed: 8,
        feedback_submitted: 8,
        interviews_completed: 3,
        offers_approved: 2,
        avg_response_time: 16,
        satisfaction_score: 4.5,
      },
      generated_at: '2025-02-01T10:00:00Z',
      pdf_url: '/reports/jan-2025.pdf',
    },
    {
      id: 'report-2',
      job_id: 'job-2',
      job_title: 'Product Manager',
      report_type: 'MONTHLY',
      period_start: '2025-01-01',
      period_end: '2025-01-31',
      metrics: {
        candidates_reviewed: 6,
        feedback_submitted: 5,
        interviews_completed: 2,
        offers_approved: 1,
        avg_response_time: 24,
        satisfaction_score: 4.0,
      },
      generated_at: '2025-02-01T10:00:00Z',
      pdf_url: '/reports/pm-jan-2025.pdf',
    },
  ];

  const overallMetrics = {
    totalCandidatesReviewed: reports.reduce((sum, r) => sum + r.metrics.candidates_reviewed, 0),
    totalFeedback: reports.reduce((sum, r) => sum + r.metrics.feedback_submitted, 0),
    totalInterviews: reports.reduce((sum, r) => sum + r.metrics.interviews_completed, 0),
    totalOffers: reports.reduce((sum, r) => sum + r.metrics.offers_approved, 0),
    avgResponseTime: Math.round(
      reports.reduce((sum, r) => sum + r.metrics.avg_response_time, 0) / reports.length
    ),
  };

  const handleDownload = (reportId: string) => {
    // Download report as PDF
    const report = reports.find(r => r.id === reportId);
    if (report) {
      // In production: fetch report PDF and download
      // For now, create a simple download
      const link = document.createElement('a');
      link.href = '#'; // Would be actual PDF URL
      link.download = `${report.job_title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      // toast.success('Report downloaded');
    }
  };

  const handleGenerateNew = () => {
    // Navigate to report generation page or show modal
    // In production: would trigger report generation
    // toast.info('Report generation started');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Reports & Analytics</h1>
              <p className="text-muted-foreground mt-1">
                Track your hiring performance and feedback metrics
              </p>
            </div>
            <button
              onClick={handleGenerateNew}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <FileText className="h-4 w-4" />
              Generate New Report
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {/* Overall Metrics */}
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Overall Performance</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Candidates Reviewed</p>
              <p className="text-3xl font-bold text-primary-600">
                {overallMetrics.totalCandidatesReviewed}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Feedback Submitted</p>
              <p className="text-3xl font-bold text-success-600">
                {overallMetrics.totalFeedback}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Interviews</p>
              <p className="text-3xl font-bold text-blue-600">
                {overallMetrics.totalInterviews}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Offers Approved</p>
              <p className="text-3xl font-bold text-warning-600">
                {overallMetrics.totalOffers}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Avg Response Time</p>
              <p className="text-3xl font-bold text-purple-600">
                {overallMetrics.avgResponseTime}h
              </p>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Jobs</option>
            <option value="job-1">Senior Full-Stack Developer</option>
            <option value="job-2">Product Manager</option>
            <option value="job-3">UX Designer</option>
          </select>
        </div>

        {/* Reports List */}
        <div className="space-y-6">
          {reports.map((report) => (
            <div key={report.id} className="bg-card border rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold mb-1">{report.job_title}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(report.period_start).toLocaleDateString()} -{' '}
                        {new Date(report.period_end).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded text-xs font-medium">
                      {report.report_type}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(report.id)}
                  className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="text-center p-4 bg-accent rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{report.metrics.candidates_reviewed}</p>
                  <p className="text-xs text-muted-foreground mt-1">Reviewed</p>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <CheckCircle className="h-5 w-5 text-success-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{report.metrics.feedback_submitted}</p>
                  <p className="text-xs text-muted-foreground mt-1">Feedback</p>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <Calendar className="h-5 w-5 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{report.metrics.interviews_completed}</p>
                  <p className="text-xs text-muted-foreground mt-1">Interviews</p>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <FileText className="h-5 w-5 text-warning-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{report.metrics.offers_approved}</p>
                  <p className="text-xs text-muted-foreground mt-1">Offers</p>
                </div>
                <div className="text-center p-4 bg-accent rounded-lg">
                  <Clock className="h-5 w-5 text-orange-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{report.metrics.avg_response_time}h</p>
                  <p className="text-xs text-muted-foreground mt-1">Avg Response</p>
                </div>
                {report.metrics.satisfaction_score && (
                  <div className="text-center p-4 bg-accent rounded-lg">
                    <TrendingUp className="h-5 w-5 text-success-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{report.metrics.satisfaction_score}/5</p>
                    <p className="text-xs text-muted-foreground mt-1">Satisfaction</p>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                Generated on {new Date(report.generated_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {reports.length === 0 && (
          <div className="text-center py-12 bg-card border rounded-lg">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No reports available</p>
            <p className="text-sm text-muted-foreground mt-2">
              Generate your first report to track your hiring metrics
            </p>
            <button
              onClick={handleGenerateNew}
              className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Generate Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientReports;

