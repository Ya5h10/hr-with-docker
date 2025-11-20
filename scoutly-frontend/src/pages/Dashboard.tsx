import React, { useState } from 'react';
import { Download, TrendingUp, Users, Award } from 'lucide-react';
import { KPICards } from '@/components/dashboard/KPICards';
import { SourcePerformanceChart } from '@/components/dashboard/SourcePerformanceChart';
import { FunnelConversionChart } from '@/components/dashboard/FunnelConversionChart';
import { TimeToHireChart } from '@/components/dashboard/TimeToHireChart';
import { TopSkillsChart } from '@/components/dashboard/TopSkillsChart';
import { InterviewSuccessChart } from '@/components/dashboard/InterviewSuccessChart';
import { CandidateSourceChart } from '@/components/dashboard/CandidateSourceChart';
import { DrillDownModal } from '@/components/dashboard/DrillDownModal';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';

const Dashboard: React.FC = () => {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [drillDownModal, setDrillDownModal] = useState<{
    isOpen: boolean;
    title: string;
    metric: string;
    data: any[];
  }>({
    isOpen: false,
    title: '',
    metric: '',
    data: [],
  });

  const dateRangeLabels = {
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
    '90d': 'Last 90 Days',
    '1y': 'Last Year',
  };

  // Mock jobs
  const jobs = [
    { id: 'all', title: 'All Jobs' },
    { id: 'job-1', title: 'Senior Full-Stack Developer' },
    { id: 'job-2', title: 'Product Manager' },
    { id: 'job-3', title: 'UX Designer' },
  ];

  const handleExport = () => {
    // Export dashboard data as CSV
    const data = [
      ['Metric', 'Value'],
      ['Total Candidates', '156'],
      ['Active Jobs', '12'],
      ['Interviews Scheduled', '23'],
      ['Average Time to Hire', '18 days'],
    ];
    
    const csvContent = data.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleDrillDown = (metric: string) => {
    // Mock drill-down data
    const mockData = Array.from({ length: 25 }, (_, i) => ({
      name: `Candidate ${i + 1}`,
      stage: ['Applied', 'Screening', 'Interview', 'Offer'][Math.floor(Math.random() * 4)],
      source: ['LinkedIn', 'Indeed', 'Referrals'][Math.floor(Math.random() * 3)],
      score: Math.floor(Math.random() * 40) + 60,
      date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    }));

    setDrillDownModal({
      isOpen: true,
      title: `${metric} - Detailed View`,
      metric,
      data: mockData,
    });
  };

  const closeDrillDown = () => {
    setDrillDownModal({
      isOpen: false,
      title: '',
      metric: '',
      data: [],
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <TrendingUp className="h-6 w-6" />
                Dashboard & Insights
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Track recruitment performance and metrics
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Job Filter */}
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>

              {/* Date Range Filter */}
              <div className="flex items-center gap-2 border rounded-lg p-1">
                {(['7d', '30d', '90d', '1y'] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setDateRange(range)}
                    className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                      dateRange === range
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                        : 'hover:bg-accent'
                    }`}
                  >
                    {dateRangeLabels[range]}
                  </button>
                ))}
              </div>

              {/* Export */}
              <CanAccess permission={Permission.ANALYTICS_EXPORT}>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent"
                >
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </CanAccess>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-6 py-6 space-y-6">
        {/* KPI Cards */}
        <KPICards dateRange={dateRange} />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Source Performance */}
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Source Performance</h2>
              <button
                onClick={() => handleDrillDown('Source Performance')}
                className="text-sm text-primary-600 hover:underline"
              >
                View Details →
              </button>
            </div>
            <SourcePerformanceChart />
          </div>

          {/* Funnel Conversion */}
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Funnel Conversion</h2>
              <button
                onClick={() => handleDrillDown('Funnel Conversion')}
                className="text-sm text-primary-600 hover:underline"
              >
                View Details →
              </button>
            </div>
            <FunnelConversionChart />
          </div>
        </div>

        {/* Time to Hire - Full Width */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Time to Hire Trend</h2>
            <button
              onClick={() => handleDrillDown('Time to Hire')}
              className="text-sm text-primary-600 hover:underline"
            >
              View Details →
            </button>
          </div>
          <TimeToHireChart />
        </div>

        {/* Bottom Row Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Skills */}
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Top Skills</h2>
              <Award className="h-5 w-5 text-muted-foreground" />
            </div>
            <TopSkillsChart />
          </div>

          {/* Interview Success */}
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Interview Success Rate</h2>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <InterviewSuccessChart />
          </div>

          {/* Candidate Sources */}
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Candidate Sources</h2>
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <CandidateSourceChart />
          </div>
        </div>

        {/* Insights Panel */}
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">📊 Key Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Best Performing Source</p>
              <p className="text-lg font-semibold text-success-600">LinkedIn Sourcing</p>
              <p className="text-xs text-muted-foreground mt-1">45% higher conversion rate</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Bottleneck Stage</p>
              <p className="text-lg font-semibold text-warning-600">Technical Interview</p>
              <p className="text-xs text-muted-foreground mt-1">60% drop-off rate</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Recommended Action</p>
              <p className="text-lg font-semibold text-primary-600">Improve Screening</p>
              <p className="text-xs text-muted-foreground mt-1">Focus on technical pre-screening</p>
            </div>
          </div>
        </div>
      </div>

      {/* Drill-Down Modal */}
      <DrillDownModal
        isOpen={drillDownModal.isOpen}
        onClose={closeDrillDown}
        title={drillDownModal.title}
        metric={drillDownModal.metric}
        data={drillDownModal.data}
      />
    </div>
  );
};

export default Dashboard;

