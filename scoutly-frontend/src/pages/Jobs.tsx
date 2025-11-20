import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Plus,
  Filter,
  Download,
  Search,
  Grid3x3,
  List,
  AlertTriangle,
} from 'lucide-react';
import { JobCard } from '@/components/jobs/JobCard';
import { JobTable } from '@/components/jobs/JobTable';
import { JobFiltersPanel } from '@/components/jobs/JobFiltersPanel';
import { JobStatsCards } from '@/components/jobs/JobStatsCards';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Job, JobFilters, JobStats } from '@/types';
import { jobService, type JobsListResponse } from '@/services/jobService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

const useDebounce = (value: string, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const mockJobs: Job[] = [
  {
    id: 'job-1',
    title: 'Senior Full-Stack Developer',
    description:
      'We are looking for an experienced full-stack developer to join our growing team...',
    department: 'Engineering',
    location: 'San Francisco, CA',
    work_location: 'HYBRID',
    job_type: 'FULL_TIME',
    experience_level: 'SENIOR',
    status: 'PUBLISHED',
    salary_min: 120000,
    salary_max: 180000,
    salary_currency: 'USD',
    required_skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
    preferred_skills: ['GraphQL', 'AWS', 'Docker'],
    required_experience_years: 5,
    education_requirement: "Bachelor's degree in Computer Science or related field",
    certifications_required: [],
    responsibilities: [
      'Design and implement scalable web applications',
      'Collaborate with cross-functional teams',
      'Mentor junior developers',
    ],
    benefits: ['Health insurance', '401k matching', 'Flexible hours', 'Remote work options'],
    positions_available: 2,
    hiring_manager_id: 'user-1',
    hiring_manager_name: 'John Smith',
    recruiter_ids: ['user-2'],
    consultancy_id: 'cons-1',
    total_applicants: 45,
    active_applicants: 32,
    interviews_scheduled: 8,
    offers_made: 2,
    hired_count: 0,
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-02-01T14:30:00Z',
    published_at: '2025-01-20T09:00:00Z',
    is_featured: true,
    tags: ['Urgent', 'Tech Lead'],
    source_method: 'PLATFORM',
    current_step: 'AI_CALLS',
    workflow_progress: 60,
    pipeline_summary: {
      NEW: 12,
      SCORED: 10,
      AI_SCHEDULED: 6,
      AI_COMPLETED: 4,
      INTERVIEW_SCHEDULED: 3,
      INTERVIEW_COMPLETED: 1,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 2,
    },
  },
  {
    id: 'job-2',
    title: 'Product Manager',
    description: 'Join our product team to drive innovation and deliver exceptional user experiences...',
    department: 'Product',
    location: 'New York, NY',
    work_location: 'REMOTE',
    job_type: 'FULL_TIME',
    experience_level: 'MID',
    status: 'PUBLISHED',
    salary_min: 100000,
    salary_max: 140000,
    salary_currency: 'USD',
    required_skills: ['Product Strategy', 'Agile', 'User Research', 'Data Analysis'],
    preferred_skills: ['SQL', 'Figma', 'Jira'],
    required_experience_years: 3,
    responsibilities: [
      'Define product roadmap and strategy',
      'Work closely with engineering and design teams',
      'Conduct user research and analyze metrics',
    ],
    benefits: ['Health insurance', 'Stock options', 'Unlimited PTO'],
    positions_available: 1,
    hiring_manager_id: 'user-3',
    hiring_manager_name: 'Sarah Johnson',
    recruiter_ids: ['user-2'],
    consultancy_id: 'cons-1',
    total_applicants: 28,
    active_applicants: 20,
    interviews_scheduled: 5,
    offers_made: 1,
    hired_count: 0,
    created_at: '2025-02-01T08:00:00Z',
    updated_at: '2025-02-05T16:20:00Z',
    published_at: '2025-02-02T10:00:00Z',
    is_featured: false,
    tags: ['Product', 'Remote'],
    source_method: 'SOURCING',
    current_step: 'CANDIDATES',
    workflow_progress: 40,
    pipeline_summary: {
      NEW: 9,
      SCORED: 6,
      AI_SCHEDULED: 2,
      AI_COMPLETED: 1,
      INTERVIEW_SCHEDULED: 1,
      INTERVIEW_COMPLETED: 0,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 1,
    },
  },
  {
    id: 'job-3',
    title: 'UX Designer',
    description: 'Creative UX designer wanted to craft beautiful and intuitive user experiences...',
    department: 'Design',
    location: 'Austin, TX',
    work_location: 'ONSITE',
    job_type: 'FULL_TIME',
    experience_level: 'MID',
    status: 'PUBLISHED',
    salary_min: 85000,
    salary_max: 115000,
    salary_currency: 'USD',
    required_skills: ['Figma', 'User Research', 'Prototyping', 'UI Design'],
    preferred_skills: ['Animation', 'Illustration', 'HTML/CSS'],
    required_experience_years: 3,
    responsibilities: [
      'Design user interfaces for web and mobile applications',
      'Conduct user research and usability testing',
      'Create design systems and components',
    ],
    benefits: ['Health insurance', 'Professional development budget', 'Gym membership'],
    positions_available: 1,
    hiring_manager_id: 'user-4',
    hiring_manager_name: 'Emily Chen',
    recruiter_ids: ['user-2'],
    consultancy_id: 'cons-1',
    total_applicants: 67,
    active_applicants: 45,
    interviews_scheduled: 12,
    offers_made: 0,
    hired_count: 0,
    created_at: '2025-01-10T12:00:00Z',
    updated_at: '2025-02-08T11:15:00Z',
    published_at: '2025-01-12T09:30:00Z',
    is_featured: false,
    tags: ['Design', 'Creative'],
    source_method: null,
    current_step: 'SOURCE',
    workflow_progress: 20,
    pipeline_summary: {
      NEW: 20,
      SCORED: 8,
      AI_SCHEDULED: 4,
      AI_COMPLETED: 2,
      INTERVIEW_SCHEDULED: 1,
      INTERVIEW_COMPLETED: 1,
      OFFER: 0,
      HIRED: 0,
      REJECTED: 5,
    },
  },
];

const Jobs: React.FC = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput);
  const [filters, setFilters] = useState<JobFilters>({});

  const filterParams = useMemo(
    () => ({
      ...filters,
      search: debouncedSearch || undefined,
    }),
    [filters, debouncedSearch]
  );

  const {
    data: jobsData,
    isLoading,
    isFetching,
    error,
  } = useQuery<JobsListResponse>({
    queryKey: ['jobs', filterParams],
    queryFn: async (): Promise<JobsListResponse> => {
      console.log('🔄 Fetching jobs from API...', { filterParams });
      try {
        const result = await jobService.getJobs(filterParams);
        console.log('✅ Jobs fetched successfully:', { count: result.jobs.length });
        return result;
      } catch (err: any) {
        console.error('❌ Jobs fetch failed:', err);
        throw err;
      }
    },
    retry: (failureCount: number, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        console.log('⚠️ Not retrying 4xx error:', error.response?.status);
        return false;
      }
      // Retry up to 2 times for network errors or 5xx errors
      console.log(`🔄 Retrying... (attempt ${failureCount + 1}/2)`);
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
  });

  // Handle errors separately (React Query v5 doesn't support onError in useQuery)
  useEffect(() => {
    if (error) {
      console.error('❌ Jobs query error:', {
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }, [error]);

  const jobs =
    jobsData && 'jobs' in jobsData && Array.isArray(jobsData.jobs)
      ? jobsData.jobs
      : error
        ? mockJobs
        : [];

  const usingSampleData = !!error;
  
  // Log when using sample data
  useEffect(() => {
    if (usingSampleData) {
      console.warn('⚠️ Using sample/mock jobs. API connection may be unavailable.', {
        hasError: !!error,
        hasData: !!jobsData,
        dataLength:
          jobsData && 'jobs' in jobsData && Array.isArray(jobsData.jobs)
            ? jobsData.jobs.length
            : 0,
      });
    }
  }, [usingSampleData, error, jobsData]);

  const {
    data: jobStatsData,
    isLoading: isJobStatsLoading,
    error: jobStatsError,
  } = useQuery<JobStats>({
    queryKey: ['job-stats'],
    queryFn: async (): Promise<JobStats> => {
      console.log('🔄 Fetching job KPI stats...');
      try {
        const stats = await jobService.getJobStats();
        console.log('✅ Job stats fetched successfully');
        return stats;
      } catch (err: any) {
        console.error('❌ Job stats fetch failed:', err);
        throw err;
      }
    },
    refetchOnWindowFocus: false,
  });

  const fallbackJobStats = useMemo<JobStats>(() => {
    const totalJobsCount =
      typeof jobsData?.total === 'number' && jobsData.total > 0 ? jobsData.total : jobs.length;
    const publishedCount = jobs.filter((job) => job.status === 'PUBLISHED').length;
    const draftCount = jobs.filter((job) => job.status === 'DRAFT').length;
    const closedCount = jobs.filter((job) => job.status === 'CLOSED').length;
    const totalApplicantsCount = jobs.reduce(
      (sum, job) => sum + (Number(job.total_applicants) || 0),
      0
    );

    return {
      total_jobs: totalJobsCount,
      published_jobs: publishedCount,
      draft_jobs: draftCount,
      closed_jobs: closedCount,
      total_applicants: totalApplicantsCount,
      applicants_this_week: 0,
      avg_time_to_fill: null,
      avg_time_to_fill_change: null,
      jobs_filled_this_month: 0,
      jobs_created_this_month: 0,
    };
  }, [jobs, jobsData]);

  const jobStatsErrorMessage =
    jobStatsError && !usingSampleData
      ? jobStatsError instanceof Error
        ? jobStatsError.message
        : 'Unable to load live job stats'
      : null;

  const handleExport = () => {
    const headers = ['Title', 'Department', 'Location', 'Type', 'Status', 'Applicants'];
    const data = jobs.map((job: Job) => [
      job.title,
      job.department,
      job.location,
      job.job_type,
      job.status,
      job.total_applicants,
    ]);

    const csvContent = [headers, ...data].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jobs_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleCreateJob = () => {
    navigate('/jobs/new');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Drive every hire through job-specific, sequential workflows.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isFetching && !usingSampleData && (
                <span className="text-xs text-muted-foreground">Refreshing data…</span>
              )}
              <CanAccess permission={Permission.JOB_CREATE}>
                <Button onClick={handleCreateJob}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Job
                </Button>
              </CanAccess>
            </div>
          </div>

          {usingSampleData && (
            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-100 border border-amber-200 rounded-lg px-3 py-1.5">
              <AlertTriangle className="h-4 w-4" />
              <span>
                {error 
                  ? `Unable to connect to backend: ${error instanceof Error ? error.message : 'Connection failed'}. Displaying sample jobs.`
                  : 'Live data is unavailable. Displaying interactive sample jobs.'}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[240px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by title, department, or skills"
                className="pl-10"
              />
            </div>

            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>

            <div className="flex border rounded-lg overflow-hidden">
              <button
                onClick={() => setView('grid')}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  view === 'grid'
                    ? 'bg-primary-600 text-white'
                    : 'bg-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('table')}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  view === 'table'
                    ? 'bg-primary-600 text-white'
                    : 'bg-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <CanAccess permission={Permission.JOB_VIEW}>
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </CanAccess>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 py-6 space-y-6">
        <JobStatsCards
          stats={jobStatsData}
          fallbackStats={fallbackJobStats}
          isLoading={isJobStatsLoading}
          showFallbackNotice={usingSampleData || !!jobStatsError}
          errorMessage={jobStatsErrorMessage}
        />

        {showFilters && (
          <JobFiltersPanel
            filters={filters}
            onFiltersChange={setFilters}
            onClose={() => setShowFilters(false)}
          />
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[320px] rounded-xl" />
            ))}
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {jobs.map((job: Job) => (
              <JobCard
                key={job.id}
                job={job}
              />
            ))}
          </div>
        ) : (
          <JobTable jobs={jobs} />
        )}

        {!jobs.length && !isLoading && (
          <div className="text-center py-16 border rounded-xl">
            <p className="text-lg font-semibold">No jobs found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Adjust your filters or create a new job to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;

