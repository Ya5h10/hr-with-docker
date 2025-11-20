import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import {
  ArrowLeft,
  Briefcase,
  Search,
  DollarSign,
  Users,
  Loader2,
} from 'lucide-react';
import { jobService } from '@/services/jobService';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  JobWorkflowResponse,
  SourceMethod,
  CandidatePipelineStage,
  JobCandidateSummary,
  JobCallSummary,
  JobInterviewSummary,
  JobCommunicationSummary,
  CallStatus,
  JobWorkflowStep,
  AvailabilitySlot,
  InterviewStatus,
  AICategoryRating,
  ConfidenceLevel,
  Job,
  JobWorkflowStepperItem,
  JobWorkflowSummary,
} from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { candidateService } from '@/services/candidateService';
import { ChevronRight } from 'lucide-react';
import aiCallSchedulingService from '@/services/aiCallSchedulingService';
import axios from 'axios';
import { OnboardingSection } from '@/components/onboarding/OnboardingSection';

const PIPELINE_STAGE_LABELS: Record<CandidatePipelineStage, string> = {
  NEW: 'New Applicants',
  SCORED: 'Scored & Qualified',
  AI_SCHEDULED: 'AI Scheduled',
  AI_COMPLETED: 'AI Completed',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  INTERVIEW_COMPLETED: 'Interview Completed',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

const PIPELINE_STAGE_BADGES: Record<CandidatePipelineStage, string> = {
  NEW: 'bg-slate-100 text-slate-700',
  SCORED: 'bg-indigo-100 text-indigo-700',
  AI_SCHEDULED: 'bg-cyan-100 text-cyan-700',
  AI_COMPLETED: 'bg-emerald-100 text-emerald-700',
  INTERVIEW_SCHEDULED: 'bg-amber-100 text-amber-700',
  INTERVIEW_COMPLETED: 'bg-purple-100 text-purple-700',
  OFFER: 'bg-pink-100 text-pink-700',
  HIRED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-rose-100 text-rose-700',
};

interface BulkSendResult {
  id: string;
  callId?: string;
  candidateId: string;
  candidateName: string;
  status: 'success' | 'error';
  message?: string;
  timestamp: string;
}

const DEFAULT_AI_CALL_EMAIL_MESSAGE =
  'Thanks for booking your AI screening! Reply if you need to reschedule.';

const TAB_VALUES = ['source', 'candidates', 'campaigns', 'ai-calls', 'interviews', 'onboarding'] as const;
type TabValue = (typeof TAB_VALUES)[number];

const STEP_TAB_MAP: Record<JobWorkflowStep, TabValue> = {
  SOURCE: 'source',
  CANDIDATES: 'candidates',
  AI_CALLS: 'ai-calls',
  INTERVIEWS: 'interviews',
  OFFER: 'onboarding',
  ONBOARDING: 'onboarding',
};

const SOURCE_METHOD_BADGES: Record<string, { label: string; className: string }> = {
  PLATFORM: {
    label: 'Platform Campaign',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  SOURCING: {
    label: 'AI Sourcing',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  HYBRID: {
    label: 'Platform + AI',
    className: 'border-purple-200 bg-purple-50 text-purple-700',
  },
};
const SOURCE_METHOD_VALUES: SourceMethod[] = ['PLATFORM', 'SOURCING', 'HYBRID'];

const WORKFLOW_STEP_LABELS: Record<JobWorkflowStep, string> = {
  SOURCE: 'Source',
  CANDIDATES: 'Candidates',
  AI_CALLS: 'AI Calls',
  INTERVIEWS: 'Interviews',
  OFFER: 'Offer',
  ONBOARDING: 'Onboarding',
};

const WORKFLOW_STEPS_ORDER: JobWorkflowStep[] = [
  'SOURCE',
  'CANDIDATES',
  'AI_CALLS',
  'INTERVIEWS',
  'OFFER',
  'ONBOARDING',
];

const formatJobMeta = (value?: string | null) =>
  value
    ? value
      .split('_')
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
      .join(' ')
    : undefined;

const isValidTab = (value?: string | null): value is TabValue =>
  Boolean(value && TAB_VALUES.includes(value as TabValue));

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

// Helper function to create mock workflow data for sample jobs
const createMockWorkflowData = (jobId: string): JobWorkflowResponse => {
  // Find the mock job data (this matches the mockJobs in Jobs.tsx)
  const mockJobData: Record<string, Partial<Job>> = {
    'job-1': {
      id: 'job-1',
      title: 'Senior Full-Stack Developer',
      department: 'Engineering',
      location: 'San Francisco, CA',
      status: 'PUBLISHED',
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
    'job-2': {
      id: 'job-2',
      title: 'Product Manager',
      department: 'Product',
      location: 'New York, NY',
      status: 'PUBLISHED',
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
        REJECTED: 5,
      },
    },
  };

  const job = mockJobData[jobId] || mockJobData['job-1'];
  if (!job) {
    throw new Error(`Mock job data not found for ${jobId}`);
  }

  const currentStep = (job.current_step || 'SOURCE') as JobWorkflowStep;
  const pipelineSummary = job.pipeline_summary || {};

  const stepper: JobWorkflowStepperItem[] = WORKFLOW_STEPS_ORDER.map((step, index) => {
    const currentIndex = Math.max(WORKFLOW_STEPS_ORDER.indexOf(currentStep), 0);
    const status =
      step === currentStep ? 'active' : index < currentIndex ? 'completed' : 'upcoming';
    return {
      id: step,
      number: index + 1,
      label: WORKFLOW_STEP_LABELS[step],
      status,
    };
  });

  const summary: JobWorkflowSummary = {
    pipeline: pipelineSummary as Record<CandidatePipelineStage, number>,
    aiCalls: {
      scheduled: (pipelineSummary as any)?.AI_SCHEDULED || 0,
      completed: (pipelineSummary as any)?.AI_COMPLETED || 0,
    },
    interviews: {
      upcoming: (pipelineSummary as any)?.INTERVIEW_SCHEDULED || 0,
      completed: (pipelineSummary as any)?.INTERVIEW_COMPLETED || 0,
    },
    communications: {
      total: 0,
      automated: 0,
      inbound: 0,
    },
    campaigns: {
      total: 0,
      active: 0,
      completed: 0,
    },
    confidence: {
      HIGH: 8,
      MEDIUM: 12,
      LOW: 4,
    },
  };

  return {
    job: job as Job & { source_method?: SourceMethod | null; current_step?: JobWorkflowStep },
    workflow: {
      stepper,
      currentStep,
      sourceStatus: null,
      sourceMethod: (job.source_method as SourceMethod) || null,
    },
    summary,
    candidates: [],
    aiCalls: [],
    interviews: [],
    communications: [],
    campaigns: [],
    availability: {
      aiCalls: [],
      interviews: [],
    },
  };
};

const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const refreshWorkflow = () => {
    queryClient.invalidateQueries({ queryKey: ['job-workflow', id] });
  };

  const locationState = (location.state as { focusStep?: JobWorkflowStep; highlightId?: string } | undefined) ?? {};
  const focusStep = locationState.focusStep;

  const storageKey = id ? `job-tab-${id}` : null;
  const resolveInitialTab = (): TabValue => {
    const focusTab = focusStep ? STEP_TAB_MAP[focusStep] : undefined;
    if (typeof window === 'undefined') {
      return focusTab ?? 'source';
    }
    const params = new URLSearchParams(window.location.search);
    const queryTab = params.get('tab');
    if (isValidTab(queryTab)) {
      return queryTab;
    }
    if (storageKey) {
      const stored = localStorage.getItem(storageKey);
      if (isValidTab(stored)) {
        return stored;
      }
    }
    return focusTab ?? 'source';
  };

  const [activeTab, setActiveTab] = useState<TabValue>(() => resolveInitialTab());
  const focusHandledRef = useRef(false);
  const [campaignQueue, setCampaignQueue] = useState<string[]>([]);
  const [isEnablingAISourcing, setIsEnablingAISourcing] = useState(false);
  const [candidateAutomation, setCandidateAutomation] = useState({ enabled: false, threshold: 80 });
  const [aiCallAutomation, setAiCallAutomation] = useState({ enabled: false, threshold: 85 });
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const autoMovedCandidateIdsRef = useRef<Set<string>>(new Set());
  const autoMovedCallIdsRef = useRef<Set<string>>(new Set());

  // Check if this is a mock job (mock jobs have IDs like 'job-1', 'job-2', etc.)
  // Real job IDs from backend will be UUIDs or other formats, NOT matching this pattern
  const isMockJob = id?.startsWith('job-') && /^job-\d+$/.test(id);

  const { data, isLoading, error: workflowError } = useQuery<JobWorkflowResponse>({
    queryKey: ['job-workflow', id],
    queryFn: async (): Promise<JobWorkflowResponse> => {
      // If it's a mock job, return mock data instead of calling API
      // Real jobs (UUIDs, etc.) will go through the normal API path below
      if (isMockJob) {
        console.log('📦 Using mock workflow data for sample job:', id);
        return createMockWorkflowData(id!);
      }

      // Real job - fetch from backend API
      console.log('🔄 Fetching job workflow from backend for:', id);
      try {
        const result = await jobService.getJobWorkflow(id!);
        console.log('✅ Job workflow fetched successfully from backend');
        return result;
      } catch (err: any) {
        console.error('❌ Job workflow fetch failed:', err);
        throw err;
      }
    },
    enabled: Boolean(id),
    retry: (failureCount: number, error: any) => {
      // Don't retry on 4xx errors (client errors) or if it's a mock job
      if (isMockJob || (error?.response?.status >= 400 && error?.response?.status < 500)) {
        if (isMockJob) {
          console.log('📦 Mock job - not retrying');
        } else {
          console.log('⚠️ Not retrying 4xx error for job workflow:', error.response?.status);
        }
        return false;
      }
      // Retry up to 2 times for network errors or 5xx errors
      console.log(`🔄 Retrying job workflow... (attempt ${failureCount + 1}/2)`);
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
  });

  // Get spreadsheet ID and campaign status from job data
  const spreadsheetId = data?.job?.spreadsheet_id || null;
  const isLinkedInCampaignStarted = Boolean(spreadsheetId) || (data?.job?.source_method === 'PLATFORM' || data?.job?.source_method === 'LINKEDIN');

  // Poll to fetch new candidates from Google Sheets every 30 seconds if spreadsheet ID exists
  const { refetch: refetchCandidates } = useQuery({
    queryKey: ['fetch-candidates', id, spreadsheetId],
    queryFn: async () => {
      if (!id || !spreadsheetId) {
        return null;
      }
      try {
        await jobService.fetchCandidatesFromSheet(id);
        // Invalidate candidates query to refresh the list
        queryClient.invalidateQueries({ queryKey: ['job-workflow', id] });
      } catch (error) {
        console.error('Error fetching candidates from sheet:', error);
      }
      return null;
    },
    enabled: Boolean(id && spreadsheetId),
    refetchInterval: 30000, // Poll every 30 seconds
    refetchOnWindowFocus: true,
  });

  // Handle errors separately (React Query v5 doesn't support onError in useQuery)
  useEffect(() => {
    if (workflowError) {
      console.error('❌ Job workflow query error:', {
        jobId: id,
        message: workflowError instanceof Error ? workflowError.message : 'Unknown error',
      });
    }
  }, [workflowError, id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (storageKey) {
      localStorage.setItem(storageKey, activeTab);
    }
    const params = new URLSearchParams(window.location.search);
    const currentParam = params.get('tab');
    if (activeTab === 'source') {
      if (currentParam) {
        params.delete('tab');
        const search = params.toString();
        navigate({ pathname: location.pathname, search: search ? `?${search}` : '' }, { replace: true });
      }
    } else if (currentParam !== activeTab) {
      params.set('tab', activeTab);
      navigate({ pathname: location.pathname, search: `?${params.toString()}` }, { replace: true });
    }
  }, [activeTab, storageKey, navigate, location.pathname]);

  useEffect(() => {
    if (focusHandledRef.current) return;
    if (focusStep) {
      const mapped = STEP_TAB_MAP[focusStep];
      if (mapped) {
        setActiveTab(mapped);
        focusHandledRef.current = true;
      }
    }
  }, [focusStep]);

  useEffect(() => {
    const candidates = data?.candidates ?? [];
    if (!candidateAutomation.enabled || !candidates.length) return;
    const eligible = candidates.filter(
      (candidate) =>
        candidate.pipelineStage === 'SCORED' &&
        (candidate.matchScore ?? 0) >= candidateAutomation.threshold &&
        !autoMovedCandidateIdsRef.current.has(candidate.id)
    );
    if (!eligible.length) return;
    let cancelled = false;
    (async () => {
      for (const candidate of eligible) {
        autoMovedCandidateIdsRef.current.add(candidate.id);
        try {
          await candidateService.updateStage(candidate.id, 'AI_SCHEDULED');
          if (!cancelled) {
            toast({
              title: 'Candidate auto-moved',
              description: `${candidate.name} advanced to AI Calls.`,
            });
          }
        } catch (error: any) {
          autoMovedCandidateIdsRef.current.delete(candidate.id);
          if (!cancelled) {
            toast({
              title: 'Auto-move failed',
              description: error?.response?.data?.message ?? error?.message ?? 'Please try again.',
              variant: 'destructive',
            });
          }
        }
      }
      if (!cancelled) {
        refreshWorkflow();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    candidateAutomation.enabled,
    candidateAutomation.threshold,
    data?.candidates,
    refreshWorkflow,
    toast,
  ]);

  useEffect(() => {
    const calls = data?.aiCalls ?? [];
    if (!aiCallAutomation.enabled || !calls.length) return;
    const eligible = calls.filter(
      (call) =>
        call.status === 'COMPLETED' &&
        (call.aiScore ?? 0) >= aiCallAutomation.threshold &&
        !autoMovedCallIdsRef.current.has(call.id)
    );
    if (!eligible.length) return;
    let cancelled = false;
    (async () => {
      for (const call of eligible) {
        autoMovedCallIdsRef.current.add(call.id);
        try {
          await candidateService.updateStage(call.candidate.id, 'INTERVIEW_SCHEDULED');
          if (!cancelled) {
            toast({
              title: 'Candidate auto-moved',
              description: `${call.candidate.name} advanced to Interviews.`,
            });
          }
        } catch (error: any) {
          autoMovedCallIdsRef.current.delete(call.id);
          if (!cancelled) {
            toast({
              title: 'Auto-move failed',
              description: error?.response?.data?.message ?? error?.message ?? 'Please try again.',
              variant: 'destructive',
            });
          }
        }
      }
      if (!cancelled) {
        refreshWorkflow();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [aiCallAutomation.enabled, aiCallAutomation.threshold, data?.aiCalls, refreshWorkflow, toast]);

  const enableAISourcing = async () => {
    if (!id || isSourcingJob || isEnablingAISourcing) return;
    setIsEnablingAISourcing(true);
    try {
      await jobService.updateJob(id, { source_method: 'HYBRID' });
      setCampaignQueue([]);
      toast({
        title: 'AI sourcing enabled',
        description: "We'll start sourcing candidates automatically while keeping your platform ads live.",
      });
      refreshWorkflow();
    } catch (error: any) {
      toast({
        title: 'Unable to enable AI sourcing',
        description: error?.response?.data?.message ?? error?.message ?? 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsEnablingAISourcing(false);
    }
  };

  const moveCandidatesToStage = async (candidateIds: string[], stage: CandidatePipelineStage) => {
    if (!candidateIds.length) return;
    try {
      const results = await Promise.allSettled(
        candidateIds.map((candidateId) => candidateService.updateStage(candidateId, stage))
      );
      
      const successfulMoves = results
        .map((result, index) => result.status === 'fulfilled' ? candidateIds[index] : null)
        .filter(Boolean) as string[];
      
      const successCount = successfulMoves.length;
      
      // If moving to AI_SCHEDULED, create AI call records automatically
      if (stage === 'AI_SCHEDULED' && id && successCount > 0) {
        const scheduleService = await import('@/services/scheduleService').then(m => m.scheduleService);
        const callResults = await Promise.allSettled(
          successfulMoves.map((candidateId) =>
            scheduleService.sendAICallInvite(id, {
              candidateId,
              purpose: 'SCREENING',
            }).catch(err => {
              console.error(`Failed to create AI call for candidate ${candidateId}:`, err);
              return null;
            })
          )
        );
        
        const callsCreated = callResults.filter(r => r.status === 'fulfilled').length;
        console.log(`Created ${callsCreated} AI call records for ${successCount} candidates`);
      }
      
      if (successCount) {
        toast({
          title: 'Pipeline updated',
          description: stage === 'AI_SCHEDULED' 
            ? `Moved ${successCount} candidate(s) to AI Calls. AI call records created.`
            : `Moved ${successCount} candidate(s) to ${PIPELINE_STAGE_LABELS[stage]}.`,
        });
        refreshWorkflow();
      }
      if (successCount < candidateIds.length) {
        toast({
          title: 'Some moves failed',
          description: 'A few candidates could not be updated. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Unable to move candidates',
        description: error?.response?.data?.message ?? error?.message ?? 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const job = data?.job;
  const jobSourceMethod: SourceMethod | 'PLATFORM' =
    (job?.source_method as SourceMethod | null) ?? 'PLATFORM';
  const isSourcingJob = jobSourceMethod === 'SOURCING' || jobSourceMethod === 'HYBRID';
  const showCampaignTab = isSourcingJob;
  const availability = data?.availability;
  const interviewSlots = availability?.interviews ?? [];
  const confidenceSummary: Record<ConfidenceLevel, number> = data?.summary?.confidence ?? {
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  const currentWorkflowStep = data?.workflow?.currentStep as JobWorkflowStep | undefined;
  const workflowStageLabel = currentWorkflowStep ? WORKFLOW_STEP_LABELS[currentWorkflowStep] : null;
  const sourceMethodBadge = job
    ? SOURCE_METHOD_BADGES[jobSourceMethod] ?? {
      label: formatJobMeta(jobSourceMethod) ?? 'Sourcing',
      className: 'border-border bg-muted text-foreground',
    }
    : null;

  const allCandidates = data?.candidates ?? [];
  const recommendedCandidatesCount = useMemo(() => {
    return allCandidates.filter((candidate) => (candidate.matchScore ?? 0) >= 60).length;
  }, [allCandidates]);

  const handleTabChange = (value: string) => {
    if (isValidTab(value)) {
      setActiveTab(value);
    }
  };

  const jumpToCandidates = () => setActiveTab('candidates');
  const jumpToCampaigns = () => {
    if (!showCampaignTab) {
      toast({
        title: 'Campaigns available for sourcing jobs',
        description: 'Switch this job to AI sourcing to manage campaigns here.',
      });
      return;
    }
    setActiveTab('campaigns');
  };
  const queueCandidatesForCampaign = (candidateIds: string[]) => {
    if (!candidateIds.length) return;
    if (!showCampaignTab) {
      toast({
        title: 'Campaigns unavailable',
        description: 'Only AI sourcing jobs can queue candidates to campaigns.',
        variant: 'destructive',
      });
      return;
    }
    setCampaignQueue((prev) => Array.from(new Set([...prev, ...candidateIds])));
    setActiveTab('campaigns');
  };
  const updateCampaignQueue = (candidateIds: string[]) => {
    setCampaignQueue(Array.from(new Set(candidateIds)));
  };

  const handleMoveToAICall = (candidateIds: string[]) =>
    moveCandidatesToStage(candidateIds, 'AI_SCHEDULED');

  const handleMoveToInterview = (candidateIds: string[]) =>
    moveCandidatesToStage(candidateIds, 'INTERVIEW_SCHEDULED');

  const handleMoveToOffer = (candidateIds: string[]) => moveCandidatesToStage(candidateIds, 'OFFER');

  if (isLoading) {
    return <JobWorkflowSkeleton onBack={() => navigate('/jobs')} />;
  }

  if (workflowError || !data || !job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-6 text-center space-y-4">
          <h2 className="text-xl font-semibold">Unable to load job</h2>
          <p className="text-sm text-muted-foreground">
            {workflowError instanceof Error
              ? workflowError.message
              : 'Failed to connect to the backend. Please check your connection and try again.'}
          </p>
          <Button onClick={() => navigate('/jobs')} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Button>
        </Card>
      </div>
    );
  }

  const sourceStatus = data?.workflow?.sourceStatus;
  const candidateLookup = new Map<string, JobCandidateSummary>(
    data.candidates.map((candidate) => [candidate.id, candidate])
  );

  const campaignEligibleCandidates = data.candidates.filter((candidate) =>
    ['NEW', 'SCORED'].includes(candidate.pipelineStage)
  );
  const pipelineCounts = (data?.summary?.pipeline ?? {}) as Partial<Record<CandidatePipelineStage, number>>;

  const tabItems = !job || !data
    ? []
    : [
      {
        value: 'source',
        label: 'Source',
        count: pipelineCounts.NEW ?? data.candidates.length,
      },
      {
        value: 'candidates',
        label: 'Candidates',
        count: recommendedCandidatesCount,
      },
      ...(showCampaignTab
        ? [
          {
            value: 'campaigns' as const,
            label: 'Campaigns',
            count: data.campaigns.length,
          },
        ]
        : []),
      {
        value: 'ai-calls',
        label: 'AI Calls',
        count: pipelineCounts.AI_SCHEDULED ?? data.aiCalls.length,
      },
      {
        value: 'interviews',
        label: 'Interviews',
        count: pipelineCounts.INTERVIEW_SCHEDULED ?? data.interviews.length,
      },
      {
        value: 'onboarding',
        label: 'Onboarding',
        count: pipelineCounts.OFFER ?? data.communications.length,
      },
    ];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4">
          <div className="flex items-start gap-2 sm:gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/jobs')} className="mt-1 flex-shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <Badge variant="outline" className="text-xs">
                      {job.status}
                    </Badge>
                    {sourceMethodBadge && (
                      <Badge
                        variant="outline"
                        className={cn('font-semibold uppercase tracking-wide', sourceMethodBadge.className)}
                      >
                        {sourceMethodBadge.label}
                      </Badge>
                    )}
                    {job.is_featured && (
                      <Badge variant="secondary" className="text-xs">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-semibold break-words">{job.title}</h1>
                    <span className="text-sm text-muted-foreground">· {job.department}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      {job.location} · {job.work_location}
                    </span>
                    {workflowStageLabel && (
                      <Badge variant="outline" className="border-primary/40 bg-primary/5 text-primary">
                        Stage · {workflowStageLabel}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={() => navigate(`/jobs/${job.id}/edit`)} className="text-xs sm:text-sm">
                    Edit Job
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => navigate('/jobs')} className="text-xs sm:text-sm">
                    Close Flow
                  </Button>
                </div>
              </div>

              {/* Job Details - Main 3 Details + Description */}
              <div className="mt-4 border-t pt-4 space-y-3">
                {/* Main 3 Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Job Type & Experience */}
                  <div className="flex items-start gap-2">
                    <Briefcase className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Job Type & Level</p>
                      <p className="font-medium text-sm">
                        {formatJobMeta(job.job_type)} · {formatJobMeta(job.experience_level)}
                      </p>
                    </div>
                  </div>

                  {/* Positions Available */}
                  <div className="flex items-start gap-2">
                    <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Positions</p>
                      <p className="font-medium text-sm">{job.positions_available} {job.positions_available === 1 ? 'position' : 'positions'} available</p>
                    </div>
                  </div>

                  {/* Salary Range */}
                  {job.salary_min && (
                    <div className="flex items-start gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Compensation</p>
                        <p className="font-medium text-sm">
                          {job.salary_currency} {job.salary_min.toLocaleString()}
                          {job.salary_max ? ` - ${job.salary_max.toLocaleString()}` : '+'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Description with Read More */}
                {job.description && (
                  <div className="pt-2">
                    <p className="text-sm text-muted-foreground">
                      {isDescriptionExpanded ? (
                        <>
                          {job.description}
                          <button
                            onClick={() => setIsDescriptionExpanded(false)}
                            className="ml-2 text-primary hover:underline font-medium"
                          >
                            Read less
                          </button>
                        </>
                      ) : (
                        <>
                          {job.description.length > 200 ? (
                            <>
                              {job.description.substring(0, 200)}...
                              <button
                                onClick={() => setIsDescriptionExpanded(true)}
                                className="ml-2 text-primary hover:underline font-medium"
                              >
                                Read more
                              </button>
                            </>
                          ) : (
                            job.description
                          )}
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4 sm:space-y-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          <TabsList className="flex flex-wrap items-center gap-2 bg-transparent p-0">
            {tabItems.map((item, index) => {
              const isActive = activeTab === item.value;
              return (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-4 py-2 text-sm font-medium transition hover:border-foreground/40 hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2',
                    isActive && 'border-primary bg-primary/5 text-primary'
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold text-muted-foreground',
                      isActive && 'border-primary text-primary'
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="font-semibold">{item.label}</span>
                  {typeof item.count !== 'undefined' && (
                    <span
                      className={cn(
                        'inline-flex h-6 min-w-[1.75rem] items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground',
                        isActive && 'bg-primary/10 text-primary'
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <TabsContent value="source">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <SourceSection
                job={job}
                jobSourceMethod={jobSourceMethod}
                summary={data.summary}
                sourceStatus={sourceStatus}
                confidenceSummary={confidenceSummary}
                candidates={data.candidates}
                onQueueCandidates={queueCandidatesForCampaign}
                queuedCount={campaignQueue.length}
                onJumpToCampaigns={jumpToCampaigns}
                notInvitedCandidates={campaignEligibleCandidates}
                onViewScrapedCandidates={jumpToCandidates}
                onEnableAISourcing={enableAISourcing}
                isEnablingAISourcing={isEnablingAISourcing}
                isLinkedInCampaignStarted={isLinkedInCampaignStarted}
                onStartLinkedInCampaign={() => {
                  // Campaign started state is now derived from job data
                  // Just refresh the workflow to get updated spreadsheetId
                  queryClient.invalidateQueries({ queryKey: ['job-workflow', id] });
                }}
              />
              {jobSourceMethod === 'PLATFORM' && (
                <SourcingUpsellCard
                  isLoading={isEnablingAISourcing}
                  onEnableAISourcing={enableAISourcing}
                />
              )}
            </div>
            <CandidatePresencePanel candidates={data.candidates} summary={data.summary} />
          </div>
        </TabsContent>

        {showCampaignTab && (
          <TabsContent value="campaigns">
            <CampaignSection
              campaigns={data.campaigns}
              candidates={data.candidates}
              queuedCandidates={campaignQueue}
              onUpdateQueue={updateCampaignQueue}
              jobSourceMethod={jobSourceMethod}
              onMoveToAICall={handleMoveToAICall}
            />
          </TabsContent>
        )}

        <TabsContent value="candidates">
          <CandidatesSection
            candidates={data.candidates}
            automationSettings={{
              enabled: candidateAutomation.enabled,
              threshold: candidateAutomation.threshold,
              onToggle: (enabled) =>
                setCandidateAutomation((prev) => ({ ...prev, enabled })),
              onThresholdChange: (threshold) =>
                setCandidateAutomation((prev) => ({
                  ...prev,
                  threshold: Math.max(0, Math.min(100, threshold || 0)),
                })),
            }}
            onMoveToAICall={handleMoveToAICall}
            isSourcingJob={isSourcingJob}
            jobSourceMethod={jobSourceMethod}
            onQueueToCampaigns={queueCandidatesForCampaign}
          />
        </TabsContent>

        <TabsContent value="ai-calls">
          <AICallsSection
            jobId={id!}
            jobTitle={data.job.title}
            candidates={data.candidates}
            aiCalls={data.aiCalls}
            summary={data.summary}
            onRefresh={refreshWorkflow}
            candidateLookup={candidateLookup}
            onMoveToInterview={handleMoveToInterview}
            automationSettings={{
              enabled: aiCallAutomation.enabled,
              threshold: aiCallAutomation.threshold,
              onToggle: (enabled) =>
                setAiCallAutomation((prev) => ({ ...prev, enabled })),
              onThresholdChange: (threshold) =>
                setAiCallAutomation((prev) => ({
                  ...prev,
                  threshold: Math.max(0, Math.min(100, threshold || 0)),
                })),
            }}
          />
        </TabsContent>

        <TabsContent value="interviews">
          <InterviewsSection
            candidates={data.candidates}
            slots={interviewSlots}
            interviews={data.interviews}
            summary={data.summary}
            onRefresh={refreshWorkflow}
            candidateLookup={candidateLookup}
            onMoveToOffer={handleMoveToOffer}
          />
        </TabsContent>

        <TabsContent value="onboarding">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <OnboardingSection
              jobId={id!}
              candidates={data.candidates}
              onJumpToCandidates={jumpToCandidates}
              onQueueCandidates={queueCandidatesForCampaign}
            />
            <CandidatePresencePanel candidates={data.candidates} summary={data.summary} highlightStage="OFFER" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Removed unused JobOverviewPanel component

const SourceSection = ({
  job,
  jobSourceMethod,
  summary,
  sourceStatus,
  confidenceSummary,
  candidates: _candidates,
  onQueueCandidates,
  queuedCount,
  onJumpToCampaigns,
  notInvitedCandidates,
  onViewScrapedCandidates,
  onEnableAISourcing: _onEnableAISourcing,
  isEnablingAISourcing: _isEnablingAISourcing,
  isLinkedInCampaignStarted,
  onStartLinkedInCampaign,
}: {
  job: JobWorkflowResponse['job'];
  jobSourceMethod?: SourceMethod | string | null;
  summary: JobWorkflowResponse['summary'];
  sourceStatus?: JobWorkflowResponse['workflow']['sourceStatus'] | null;
  confidenceSummary: Record<ConfidenceLevel, number>;
  candidates: JobCandidateSummary[];
  onQueueCandidates: (ids: string[]) => void;
  queuedCount: number;
  onJumpToCampaigns: () => void;
  notInvitedCandidates: JobCandidateSummary[];
  onViewScrapedCandidates: () => void;
  onEnableAISourcing: () => Promise<void>;
  isEnablingAISourcing: boolean;
  isLinkedInCampaignStarted?: boolean;
  onStartLinkedInCampaign?: () => void;
}) => {
  const normalizeSourceMethod = (value?: string | null): SourceMethod => {
    if (!value) return 'PLATFORM';
    const normalized = value.toString().toUpperCase();
    return SOURCE_METHOD_VALUES.includes(normalized as SourceMethod)
      ? (normalized as SourceMethod)
      : 'PLATFORM';
  };

  const method = normalizeSourceMethod(jobSourceMethod ?? job.source_method);
  const isHybrid = method === 'HYBRID';
  const showAISourcing = method === 'SOURCING' || method === 'HYBRID'; // Shows for SOURCING and HYBRID
  const showLinkedIn = method === 'PLATFORM' || isHybrid; // Shows for PLATFORM and HYBRID

  if (!showAISourcing && !showLinkedIn) {
    return (
      <Card className="p-6 space-y-3 text-muted-foreground text-sm">
        <h3 className="text-lg font-semibold text-foreground">Select a sourcing mode</h3>
        <p>
          This job hasn’t been classified as `Platform`, `AI Sourcing`, or `Hybrid` yet, so there’s nothing to
          show in the Source workspace. Choose a sourcing method on the job form to unlock sourcing controls.
        </p>
        <div>
          <Button size="sm" variant="outline" onClick={onJumpToCampaigns}>
            Go to job settings
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {showAISourcing && (
        <AISourcingCard
          job={job}
          summary={summary}
          sourceStatus={sourceStatus}
          confidenceSummary={confidenceSummary}
          onQueueCandidates={onQueueCandidates}
          queuedCount={queuedCount}
          onJumpToCampaigns={onJumpToCampaigns}
          notInvitedCandidates={notInvitedCandidates}
        />
      )}
      {showLinkedIn && (
        <PlatformCampaignCard
          job={job}
          summary={summary}
          sourceStatus={sourceStatus}
          onViewScrapedCandidates={onViewScrapedCandidates}
          isStarted={isLinkedInCampaignStarted}
          onStartCampaign={onStartLinkedInCampaign}
          onSpreadsheetIdReceived={() => {
            // Spreadsheet ID is now saved to database by backend
            // Refresh workflow to get updated job data with spreadsheetId
            queryClient.invalidateQueries({ queryKey: ['job-workflow', id] });
          }}
        />
      )}
    </div>
  );
};

const PlatformCampaignCard = ({
  job,
  summary,
  sourceStatus,
  onViewScrapedCandidates,
  isStarted = false,
  onStartCampaign,
  onSpreadsheetIdReceived,
}: {
  job: JobWorkflowResponse['job'];
  summary: JobWorkflowResponse['summary'];
  sourceStatus?: JobWorkflowResponse['workflow']['sourceStatus'] | null;
  onViewScrapedCandidates?: () => void;
  isStarted?: boolean;
  onStartCampaign?: () => void;
  onSpreadsheetIdReceived?: () => void;
}) => {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['linkedin']);
  const [isStarting, setIsStarting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [campaignForm, setCampaignForm] = useState({
    jobTitle: job.title,
    companyName: '',
    location: job.location,
    jobDescription: job.description,
    salaryRange: '',
    applicationUrl: '',
    budget: '',
    duration: '30',
  });

  const availablePlatforms = [
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'naukri', label: 'Naukri' },
  ];

  const togglePlatform = (platformValue: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformValue)
        ? prev.filter((p) => p !== platformValue)
        : [...prev, platformValue]
    );
  };

  const handleStartCampaign = async () => {
    if (selectedPlatforms.length === 0) {
      toast({
        title: 'No platforms selected',
        description: 'Please select at least one platform to start the campaign.',
        variant: 'destructive',
      });
      return;
    }

    // Validate required fields
    if (!campaignForm.jobTitle || !campaignForm.location || !campaignForm.jobDescription) {
      toast({
        title: 'Missing required fields',
        description: 'Please fill in all required fields (Job Title, Location, Job Description).',
        variant: 'destructive',
      });
      return;
    }

    setIsStarting(true);
    try {
      // Update job source method to PLATFORM (which maps to LINKEDIN in backend)
      // This will trigger the sourcing webhook
      await jobService.updateJob(job.id, {
        source_method: 'PLATFORM',
      });
      
      // Update job with campaign form data if needed
      await jobService.updateJob(job.id, {
        title: campaignForm.jobTitle,
        location: campaignForm.location,
        description: campaignForm.jobDescription,
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['job-workflow', job.id] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });

      // Send jobDescription to webhook and capture spreadsheet ID
      try {
        const webhookResponse = await axios.post(
          'https://n8n.thescriptly.com/webhook/HR-with-docker',
          {
            jobDescription: campaignForm.jobDescription,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        // Extract spreadsheet ID from response - handle the actual response structure
        const responseData = webhookResponse.data;
        const spreadsheetId =
          responseData?.spreadsheetId ||
          responseData?.spreadsheet_id ||
          responseData?.sheetId ||
          responseData?.sheet_id ||
          responseData?.id;

        if (spreadsheetId) {
          // Backend will save the spreadsheetId when source method is updated
          // Just refresh to get updated job data
          if (onSpreadsheetIdReceived) {
            onSpreadsheetIdReceived();
          }
          toast({
            title: 'Spreadsheet received',
            description: 'Candidates will be fetched automatically from Google Sheets...',
          });
        } else {
          console.warn('No spreadsheet ID in webhook response:', responseData);
        }

        // Fire secondary webhook with complete job info
        try {
          await axios.post(
            'https://n8n.thescriptly.com/webhook/aef57582-279f-46a4-82ca-e0a3dc978ff4',
            {
              jobId: job.id,
              jobTitle: campaignForm.jobTitle,
              location: campaignForm.location,
              description: campaignForm.jobDescription,
              jobSourceMethod,
              platforms: selectedPlatforms,
              recruiter: job.created_by
                ? {
                    id: job.created_by.id,
                    name: job.created_by.name,
                    email: job.created_by.email,
                  }
                : null,
              consultancy: job.consultancy
                ? {
                    id: job.consultancy.id,
                    name: job.consultancy.name,
                  }
                : null,
              salaryRange: campaignForm.salaryRange,
              applicationUrl: campaignForm.applicationUrl,
              budget: campaignForm.budget,
              duration: campaignForm.duration,
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
            }
          );
        } catch (secondaryError) {
          console.error('Secondary webhook error:', secondaryError);
        }
      } catch (webhookError: any) {
        // Log webhook error but don't fail the campaign start
        console.error('Error sending jobDescription to webhook:', webhookError);
        console.error('Webhook error response:', webhookError?.response?.data);
      }

      // Call the callback to update UI state (mark campaign as started)
      if (onStartCampaign) {
        onStartCampaign();
      }

      toast({
        title: 'Campaign started successfully',
        description: `Your job has been posted on ${selectedPlatforms.map(p => availablePlatforms.find(ap => ap.value === p)?.label).join(', ')}. We'll start sourcing candidates automatically.`,
      });
    } catch (error: any) {
      console.error('Error starting campaign:', error);
      toast({
        title: 'Failed to start campaign',
        description: error?.response?.data?.error || error?.message || 'Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsStarting(false);
    }
  };

  if (!isStarted) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Platform Campaign</p>
            <h2 className="text-xl font-semibold mt-1">Start Your Platform Campaign</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Fill in the details below to post your job on selected platforms
            </p>
          </div>
          <Button onClick={handleStartCampaign} className="ml-auto" disabled={selectedPlatforms.length === 0 || isStarting}>
            {isStarting ? 'Starting...' : 'Start Campaign'}
          </Button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Select Platforms <span className="text-danger-600">*</span>
          </label>
          <div className="flex flex-wrap gap-3">
            {availablePlatforms.map((platform) => (
              <label
                key={platform.value}
                className="flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer hover:bg-accent transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedPlatforms.includes(platform.value)}
                  onChange={() => togglePlatform(platform.value)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">{platform.label}</span>
              </label>
            ))}
          </div>
          {selectedPlatforms.length === 0 && (
            <p className="text-xs text-destructive-600 mt-1">Please select at least one platform</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium mb-2">
              Job Title <span className="text-danger-600">*</span>
            </label>
            <Input
              value={campaignForm.jobTitle}
              onChange={(e) => setCampaignForm({ ...campaignForm, jobTitle: e.target.value })}
              placeholder="e.g., Senior Full-Stack Developer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Company Name <span className="text-danger-600">*</span>
            </label>
            <Input
              value={campaignForm.companyName}
              onChange={(e) => setCampaignForm({ ...campaignForm, companyName: e.target.value })}
              placeholder="Your company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Location <span className="text-danger-600">*</span>
            </label>
            <Input
              value={campaignForm.location}
              onChange={(e) => setCampaignForm({ ...campaignForm, location: e.target.value })}
              placeholder="e.g., San Francisco, CA"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Salary Range</label>
            <Input
              value={campaignForm.salaryRange}
              onChange={(e) => setCampaignForm({ ...campaignForm, salaryRange: e.target.value })}
              placeholder="e.g., $100,000 - $150,000"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Job Description <span className="text-danger-600">*</span>
            </label>
            <textarea
              value={campaignForm.jobDescription}
              onChange={(e) => setCampaignForm({ ...campaignForm, jobDescription: e.target.value })}
              rows={6}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Describe the role, requirements, and what makes this position unique..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Application URL</label>
            <Input
              value={campaignForm.applicationUrl}
              onChange={(e) => setCampaignForm({ ...campaignForm, applicationUrl: e.target.value })}
              placeholder="https://yourcompany.com/apply"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Campaign Budget</label>
            <Input
              value={campaignForm.budget}
              onChange={(e) => setCampaignForm({ ...campaignForm, budget: e.target.value })}
              placeholder="e.g., $500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Campaign Duration (days)</label>
            <select
              value={campaignForm.duration}
              onChange={(e) => setCampaignForm({ ...campaignForm, duration: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleStartCampaign} size="lg" disabled={isStarting}>
            {isStarting ? 'Starting Campaign...' : 'Start Campaign'}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Platform Campaign</p>
          <h2 className="text-lg sm:text-xl font-semibold mt-1 break-words">{job.title}</h2>
          <p className="text-sm text-muted-foreground">Live job ad distributed to recruiter spotlight.</p>
        </div>
        <Button variant="outline" size="sm" className="flex-shrink-0">
          Manage Post
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border p-4 space-y-1 bg-gradient-to-r from-indigo-50 to-white">
          <p className="text-xs text-indigo-600 uppercase tracking-wide font-semibold">Applicants</p>
          <p className="text-3xl font-bold">{summary.pipeline.NEW}</p>
          <p className="text-xs text-muted-foreground">
            {sourceStatus?.scrapedApplicants ?? summary.pipeline.NEW} parsed last sync
          </p>
        </div>
        <div className="rounded-xl border p-4 space-y-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Engagement</p>
          <div className="flex justify-between text-center">
            <div>
              <p className="text-lg font-semibold">{summary.pipeline.SCORED}</p>
              <p className="text-[11px] text-muted-foreground">Views</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{summary.pipeline.AI_SCHEDULED}</p>
              <p className="text-[11px] text-muted-foreground">Clicks</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{summary.pipeline.AI_COMPLETED}</p>
              <p className="text-[11px] text-muted-foreground">Applications</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border p-4 space-y-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Automation</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Auto-scraping every hour</li>
            <li>• AI scoring enabled</li>
            <li>• Duplicate suppression</li>
          </ul>
          {onViewScrapedCandidates && (
            <Button variant="outline" size="sm" onClick={onViewScrapedCandidates}>
              View scraped candidates
            </Button>
          )}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[2fr_minmax(0,1fr)]">
        <Card className="p-4 space-y-3 border-dashed min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Post preview</p>
          <div className="border rounded-lg p-4 space-y-3 bg-white">
            <p className="text-sm text-muted-foreground">Sponsored · {job.department}</p>
            <h3 className="text-base sm:text-lg font-semibold break-words">{job.title}</h3>
            <p className="text-sm text-muted-foreground break-words">
              We're scaling the {job.department.toLowerCase()} team and need builders comfortable owning outcomes
              end-to-end...
            </p>
            <Button variant="link" className="px-0" asChild>
              <a href={job.job_board_url ?? '#'} target="_blank" rel="noreferrer">
                Open platform post
              </a>
            </Button>
          </div>
        </Card>
        <Card className="p-4 space-y-3 min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Actions</p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="w-full justify-center text-sm">Boost post</Button>
            <Button variant="outline" className="w-full justify-center text-sm">Duplicate post</Button>
            <Button className="w-full justify-center text-sm whitespace-normal break-words h-auto py-2">Filter scraped candidates</Button>
          </div>
        </Card>
      </div>
    </Card>
  );
};

const AISourcingCard = ({
  job,
  summary,
  sourceStatus,
  confidenceSummary,
  onQueueCandidates,
  queuedCount,
  onJumpToCampaigns,
  notInvitedCandidates,
}: {
  job: JobWorkflowResponse['job'];
  summary: JobWorkflowResponse['summary'];
  sourceStatus?: JobWorkflowResponse['workflow']['sourceStatus'] | null;
  confidenceSummary: Record<ConfidenceLevel, number>;
  onQueueCandidates: (ids: string[]) => void;
  queuedCount: number;
  onJumpToCampaigns: () => void;
  notInvitedCandidates: JobCandidateSummary[];
}) => (
  <Card className="p-6 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wide">AI Sourcing</p>
        <h2 className="text-xl font-semibold mt-1">{job.title}</h2>
        <p className="text-sm text-muted-foreground">
          Auto-scraping every {sourceStatus?.autoScrapeIntervalMinutes ?? 60} minutes ·{' '}
          {sourceStatus?.scrapedApplicants ?? summary.pipeline.NEW} candidates synced
        </p>
      </div>
      <Button variant="outline" size="sm">
        Manage Sourcing
      </Button>
    </div>
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-xl border p-4 space-y-1 bg-gradient-to-r from-emerald-50 to-white">
        <p className="text-xs text-emerald-600 uppercase tracking-wide font-semibold">Candidates Found</p>
        <p className="text-3xl font-bold">{summary.pipeline.NEW}</p>
        <p className="text-xs text-muted-foreground">
          {sourceStatus?.scrapedApplicants ?? summary.pipeline.NEW} profiles synced
        </p>
      </div>
      <div className="rounded-xl border p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Confidence Mix</p>
        <div className="flex justify-between text-center">
          <div>
            <p className="text-lg font-semibold text-emerald-600">{confidenceSummary.HIGH}</p>
            <p className="text-[11px] text-muted-foreground">High</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-amber-600">{confidenceSummary.MEDIUM}</p>
            <p className="text-[11px] text-muted-foreground">Medium</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-600">{confidenceSummary.LOW}</p>
            <p className="text-[11px] text-muted-foreground">Review</p>
          </div>
        </div>
      </div>
      <div className="rounded-xl border p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Automation</p>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Auto-scraping enabled</li>
          <li>• AI scoring active</li>
          <li>• Profile enrichment</li>
        </ul>
        {sourceStatus && (
          <p className="text-xs text-muted-foreground mt-2">
            Last sync: {new Date(sourceStatus.lastSyncAt).toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
    <div className="grid gap-4 lg:grid-cols-[2fr_minmax(0,1fr)]">
      <Card className="p-4 space-y-3 border-dashed">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Sourcing Status</p>
        <div className="border rounded-lg p-4 space-y-3 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Active Sourcing</p>
              <p className="text-xs text-muted-foreground">
                Scanning web platforms for matching candidates
              </p>
            </div>
            <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
              Active
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-3 border-t">
            <div>
              <p className="text-xs text-muted-foreground">Profiles Scanned</p>
              <p className="text-lg font-semibold">{sourceStatus?.scrapedApplicants ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Matches Found</p>
              <p className="text-lg font-semibold">{summary.pipeline.NEW}</p>
            </div>
          </div>
        </div>
      </Card>
      <Card className="p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Actions</p>
        <div className="flex flex-col gap-2">
          <Button
            onClick={() => onQueueCandidates(notInvitedCandidates.map((candidate) => candidate.id))}
            disabled={notInvitedCandidates.length === 0}
          >
            Queue to Campaigns ({notInvitedCandidates.length})
          </Button>
          <Button variant="outline" onClick={onJumpToCampaigns}>
            View Campaigns
          </Button>
          <Button variant="outline">
            Adjust Sourcing Filters
          </Button>
        </div>
        {queuedCount > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground mb-1">Queue Status</p>
            <Badge variant="secondary">{queuedCount} in queue</Badge>
          </div>
        )}
      </Card>
    </div>
  </Card>
);

const SourcingUpsellCard = ({
  isLoading,
  onEnableAISourcing,
}: {
  isLoading: boolean;
  onEnableAISourcing: () => Promise<void>;
}) => (
  <Card className="p-6 flex flex-col gap-4 bg-gradient-to-r from-primary/5 via-background to-background border-dashed">
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Need more reach?
      </p>
      <h3 className="text-lg font-semibold mt-1">Let AI source your ideal candidates</h3>
      <p className="text-sm text-muted-foreground mt-1">
        Activate AI sourcing to scan the web, enrich prospect profiles, and queue the best fits into
        your campaigns automatically—without losing platform applicants.
      </p>
    </div>
    <div className="flex flex-wrap gap-3">
      <Button onClick={onEnableAISourcing} disabled={isLoading}>
        {isLoading ? 'Enabling...' : 'Enable AI + Platform sourcing'}
      </Button>
      <Button variant="outline" disabled={isLoading}>
        Learn more
      </Button>
    </div>
  </Card>
);

// Removed unused SourcingPath component
// Removed unused SourcingResultsTable component

const CampaignSection = ({
  campaigns: _campaigns,
  candidates,
  queuedCandidates: _queuedCandidates,
  onUpdateQueue: _onUpdateQueue,
  jobSourceMethod,
  onMoveToAICall,
}: {
  campaigns: JobWorkflowResponse['campaigns'];
  candidates: JobCandidateSummary[];
  queuedCandidates: string[];
  onUpdateQueue: (ids: string[]) => void;
  jobSourceMethod?: string | null;
  onMoveToAICall?: (ids: string[]) => Promise<void> | void;
}) => {
  const { toast } = useToast();
  const [inviteMessage, setInviteMessage] = useState(
    "Hi! We came across your profile and think you'd be a great fit for our team. Would you be interested in learning more about this opportunity?"
  );
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const [applicationUrl, setApplicationUrl] = useState('');
  const [hasSentInvites, setHasSentInvites] = useState(false);
  const [inviteStatuses, setInviteStatuses] = useState<Record<string, 'not_opened' | 'accepted' | 'declined'>>({});

  // For HYBRID jobs, only show AI-sourced candidates (not LinkedIn-sourced)
  // Only show SCORED candidates who haven't been moved to later stages yet
  // Removed useMemo to avoid dependency chain issues causing infinite loops
  const readyCandidates = candidates.filter((candidate) => {
    if (candidate.pipelineStage !== 'SCORED') return false;
    // For HYBRID jobs, filter out LinkedIn-sourced candidates
    if (jobSourceMethod === 'HYBRID') {
      const source = (candidate.source ?? '').toLowerCase();
      return source !== 'linkedin';
    }
    return true;
  });

  const handleSendInvite = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!readyCandidates.length) {
      toast({
        title: 'No candidates ready',
        description: 'No candidates available to invite.',
        variant: 'destructive',
      });
      return;
    }
    if (!inviteMessage.trim()) {
      toast({
        title: 'Message required',
        description: 'Please write an invite message.',
        variant: 'destructive',
      });
      return;
    }
    setIsSendingInvite(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Initialize invite statuses - simulate random statuses for demo
      // In production, this would come from backend/email tracking
      const newStatuses: Record<string, 'not_opened' | 'accepted' | 'declined'> = {};
      readyCandidates.forEach((candidate) => {
        // Simulate: 40% accepted, 30% declined, 30% not opened
        const rand = Math.random();
        if (rand < 0.4) {
          newStatuses[candidate.id] = 'accepted';
        } else if (rand < 0.7) {
          newStatuses[candidate.id] = 'declined';
        } else {
          newStatuses[candidate.id] = 'not_opened';
        }
      });

      // Merge with existing statuses to preserve state if some candidates were already invited
      setInviteStatuses((prev) => ({ ...prev, ...newStatuses }));
      setHasSentInvites(true);

      toast({
        title: 'Invite sent',
        description: `${readyCandidates.length} candidates received the invite to apply.`,
      });
      setInviteMessage(
        "Hi! We came across your profile and think you'd be a great fit for our team. Would you be interested in learning more about this opportunity?"
      );
    } finally {
      setIsSendingInvite(false);
    }
  };

  // Filter candidates by invite status - computed directly to avoid dependency chain issues
  const acceptedCandidates = readyCandidates.filter((c) => inviteStatuses[c.id] === 'accepted');
  const declinedCandidates = readyCandidates.filter((c) => inviteStatuses[c.id] === 'declined');
  const notOpenedCandidates = readyCandidates.filter((c) => inviteStatuses[c.id] === 'not_opened');

  const handleMoveAcceptedToAICall = async () => {
    if (!onMoveToAICall || acceptedCandidates.length === 0) return;
    try {
      await onMoveToAICall(acceptedCandidates.map((c) => c.id));
      // Clear invite statuses for moved candidates to prevent showing them again
      setInviteStatuses((prev) => {
        const updated = { ...prev };
        acceptedCandidates.forEach((c) => {
          delete updated[c.id];
        });
        return updated;
      });
      toast({
        title: 'Moved to AI Calls',
        description: `${acceptedCandidates.length} accepted candidates moved to AI Calls.`,
      });
    } catch (error: any) {
      toast({
        title: 'Failed to move candidates',
        description: error?.message ?? 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const renderCandidateTable = (candidatesList: JobCandidateSummary[], title: string, count: number, showMoveButton: boolean = false) => {
    if (candidatesList.length === 0) {
      return null;
    }

    return (
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">{title} ({count})</h3>
          {showMoveButton && onMoveToAICall && (
            <Button onClick={handleMoveAcceptedToAICall} size="sm">
              Move to AI Call
            </Button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th>Candidate</th>
                <th>Email</th>
                <th>Score</th>
                <th>Pipeline Stage</th>
              </tr>
            </thead>
            <tbody>
              {candidatesList.map((candidate) => (
                <tr key={candidate.id} className="border-b last:border-0">
                  <td>
                    <div className="font-semibold">{candidate.name}</div>
                  </td>
                  <td>
                    <p className="text-xs text-muted-foreground">{candidate.email ?? 'No email'}</p>
                  </td>
                  <td>
                    <Badge variant="outline">{candidate.matchScore ?? 'N/A'}</Badge>
                  </td>
                  <td>
                    <Badge variant="outline">{PIPELINE_STAGE_LABELS[candidate.pipelineStage]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  const renderInitialCandidatesTable = () => {
    if (readyCandidates.length === 0) {
      return (
        <Card className="p-4">
          <div className="text-center py-8 text-sm text-muted-foreground">
            No candidates ready for campaigns yet.
          </div>
        </Card>
      );
    }

    return (
      <Card className="p-4 space-y-4">
        <h3 className="text-lg font-semibold">Candidates Ready for Campaign ({readyCandidates.length})</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th>Candidate</th>
                <th>Email</th>
                <th>Score</th>
                <th>Pipeline Stage</th>
              </tr>
            </thead>
            <tbody>
              {readyCandidates.map((candidate) => (
                <tr key={candidate.id} className="border-b last:border-0">
                  <td>
                    <div className="font-semibold">{candidate.name}</div>
                  </td>
                  <td>
                    <p className="text-xs text-muted-foreground">{candidate.email ?? 'No email'}</p>
                  </td>
                  <td>
                    <Badge variant="outline">{candidate.matchScore ?? 'N/A'}</Badge>
                  </td>
                  <td>
                    <Badge variant="outline">{PIPELINE_STAGE_LABELS[candidate.pipelineStage]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  // Show status tables if invites were sent AND there are candidates with statuses
  const hasInviteStatuses = Object.keys(inviteStatuses).length > 0;

  if (hasSentInvites && hasInviteStatuses) {
    return (
      <div className="space-y-6">
        {renderCandidateTable(acceptedCandidates, 'Accepted Invite', acceptedCandidates.length, true)}
        {renderCandidateTable(declinedCandidates, "Didn't Accept Invite", declinedCandidates.length)}
        {renderCandidateTable(notOpenedCandidates, 'Not Opened Invite', notOpenedCandidates.length)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {renderInitialCandidatesTable()}
        </div>
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Send invite</p>
              <h3 className="text-lg font-semibold">Invite to Apply</h3>
              <p className="text-sm text-muted-foreground">
                Send personalized invites to candidates to apply for this position.
              </p>
            </div>
            <form className="space-y-3" onSubmit={handleSendInvite}>
              <Input
                value={applicationUrl}
                onChange={(event) => setApplicationUrl(event.target.value)}
                placeholder="Application URL (optional)"
              />
              <p className="text-xs text-muted-foreground">
                This invite goes to {readyCandidates.length} candidates ready for campaigns.
              </p>
              <textarea
                value={inviteMessage}
                onChange={(event) => setInviteMessage(event.target.value)}
                className="min-h-[110px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Write your invite message..."
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  disabled={isSendingInvite || !readyCandidates.length || !inviteMessage.trim()}
                >
                  {isSendingInvite ? 'Sending...' : 'Send Invite'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setInviteMessage(
                      "Hi! We came across your profile and think you'd be a great fit for our team. Would you be interested in learning more about this opportunity?"
                    )
                  }
                >
                  Use template
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Removed unused CampaignBuilder component

const CandidatePresencePanel = ({
  candidates,
  summary,
  highlightStage,
}: {
  candidates: JobCandidateSummary[];
  summary: JobWorkflowResponse['summary'];
  highlightStage?: CandidatePipelineStage | string;
}) => {
  const recentCandidates = useMemo(
    () =>
      [...candidates]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, 5),
    [candidates.length]
  );

  const pipelineEntries = Object.entries(summary.pipeline ?? {}) as Array<[CandidatePipelineStage, number]>;
  const totalCandidates =
    pipelineEntries.reduce((acc, [, count]) => acc + count, 0) || candidates.length || 1;

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">Pipeline overview</p>
        <div className="space-y-2">
          {pipelineEntries.map(([stage, count]) => {
            const percentage = Math.round((count / totalCandidates) * 100);
            const label = stage.replace(/_/g, ' ');
            return (
              <div key={stage} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className={highlightStage === stage ? 'text-primary' : ''}>{label}</span>
                  <span className="text-muted-foreground">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full ${highlightStage === stage ? 'bg-primary' : 'bg-primary/60'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Recent movement</p>
          {highlightStage && (
            <Badge variant="outline" className="text-[11px]">
              Focus: {highlightStage.toString().replace(/_/g, ' ')}
            </Badge>
          )}
        </div>
        <div className="space-y-3">
          {recentCandidates.length === 0 && (
            <p className="text-sm text-muted-foreground">No candidates synced yet.</p>
          )}
          {recentCandidates.map((candidate) => (
            <div key={candidate.id} className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{candidate.name}</p>
                <p className="text-xs text-muted-foreground">
                  {candidate.pipelineStage.replace(/_/g, ' ')} ·{' '}
                  {candidate.updatedAt ? new Date(candidate.updatedAt).toLocaleDateString() : 'New'}
                </p>
              </div>
              <Badge variant="secondary">{candidate.matchScore ?? '—'}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Removed unused CandidateActionBanner component

type AutomationSettingsConfig = {
  enabled: boolean;
  threshold: number;
  onToggle: (value: boolean) => void;
  onThresholdChange: (value: number) => void;
};


const ScoreBadge = ({ value }: { value?: number | null }) => {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  const numeric = Math.max(0, Math.min(100, Math.round(value)));
  const tone =
    numeric >= 80
      ? 'bg-emerald-100 text-emerald-700'
      : numeric >= 60
        ? 'bg-amber-100 text-amber-700'
        : 'bg-rose-100 text-rose-700';
  return <span className={cn('px-2 py-1 rounded-full text-xs font-semibold', tone)}>{numeric}</span>;
};

const CandidateStatusBadge = ({ stage }: { stage: CandidatePipelineStage }) => (
  <span className={cn('px-2 py-1 rounded-full text-xs font-semibold', PIPELINE_STAGE_BADGES[stage])}>
    {PIPELINE_STAGE_LABELS[stage]}
  </span>
);

const CandidatesSection = ({
  candidates,
  automationSettings,
  onMoveToAICall,
  isSourcingJob = false,
  jobSourceMethod,
  onQueueToCampaigns,
}: {
  candidates: JobCandidateSummary[];
  automationSettings: AutomationSettingsConfig;
  onMoveToAICall: (ids: string[]) => Promise<void> | void;
  isSourcingJob?: boolean;
  jobSourceMethod?: string | null;
  onQueueToCampaigns?: (ids: string[]) => void;
}) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [movingStage, setMovingStage] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { id: jobId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Get next stage for a candidate
  const getNextStage = (currentStage: CandidatePipelineStage): CandidatePipelineStage | null => {
    const stageMap: Record<CandidatePipelineStage, CandidatePipelineStage | null> = {
      NEW: 'SCORED',
      SCORED: 'AI_SCHEDULED',
      AI_SCHEDULED: 'AI_COMPLETED',
      AI_COMPLETED: 'INTERVIEW_SCHEDULED',
      INTERVIEW_SCHEDULED: 'INTERVIEW_COMPLETED',
      INTERVIEW_COMPLETED: 'OFFER',
      OFFER: 'HIRED',
      HIRED: null, // Final stage
      REJECTED: 'NEW', // Can restart from rejected
    };
    return stageMap[currentStage] || null;
  };

  // Move candidate to next stage
  const handleNextStage = async (candidateId: string, currentStage: CandidatePipelineStage) => {
    const nextStage = getNextStage(currentStage);
    if (!nextStage) {
      toast({
        title: 'Already at final stage',
        description: 'This candidate is already at the final stage.',
        variant: 'destructive',
      });
      return;
    }

    setMovingStage((prev) => new Set(prev).add(candidateId));
    try {
      await candidateService.updateStage(candidateId, nextStage);
      toast({
        title: 'Stage updated',
        description: `Moved to ${PIPELINE_STAGE_LABELS[nextStage]}`,
      });
      // Refresh the workflow data
      if (jobId) {
        queryClient.invalidateQueries({ queryKey: ['job-workflow', jobId] });
      }
    } catch (error: any) {
      console.error('Error updating stage:', error);
      toast({
        title: 'Failed to update stage',
        description: error?.response?.data?.error || error?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setMovingStage((prev) => {
        const next = new Set(prev);
        next.delete(candidateId);
        return next;
      });
    }
  };

  // Split candidates into recommended (>=60) and not recommended (<60)
  const { recommendedCandidates, notRecommendedCandidates } = useMemo(() => {
    const sortByScore = (list: JobCandidateSummary[]) =>
      [...list].sort(
        (a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)
      );

    const filtered = candidates.filter((candidate) => {
      const matchesSearch =
        candidate.name.toLowerCase().includes(search.toLowerCase()) ||
        candidate.email?.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });

    const recommended = filtered.filter((candidate) => (candidate.matchScore ?? 0) >= 60);
    const notRecommended = filtered.filter((candidate) => (candidate.matchScore ?? 0) < 60);

    return { recommendedCandidates: sortByScore(recommended), notRecommendedCandidates: sortByScore(notRecommended) };
  }, [candidates, search]);

  const toggleSelection = (candidateId: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(candidateId);
      } else {
        next.delete(candidateId);
      }
      return next;
    });
  };

  const toggleAll = (checked: boolean, candidatesList: JobCandidateSummary[]) => {
    if (!checked) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(candidatesList.map((candidate) => candidate.id)));
  };

  const deriveTechnicalScore = (candidate: JobCandidateSummary) => candidate.matchScore ?? 0;
  const deriveCulturalScore = (candidate: JobCandidateSummary) => {
    if (typeof candidate.scrapedConfidenceScore === 'number') {
      return candidate.scrapedConfidenceScore;
    }
    if (typeof candidate.matchScore === 'number') {
      return candidate.matchScore;
    }
    return 0;
  };

  const selectedIds = Array.from(selected);

  const handleMove = async () => {
    if (!selectedIds.length) return;

    // For HYBRID jobs, split candidates by source and handle both simultaneously
    if (isSourcingJob && jobSourceMethod === 'HYBRID') {
      const selectedCandidates = recommendedCandidates.filter((c) => selected.has(c.id));
      const linkedInCandidates = selectedCandidates.filter(
        (c) => (c.source ?? '').toLowerCase() === 'linkedin'
      );
      const aiSourcedCandidates = selectedCandidates.filter(
        (c) => (c.source ?? '').toLowerCase() !== 'linkedin'
      );

      // Handle both actions simultaneously
      const promises: Promise<void>[] = [];

      // Move platform-sourced candidates directly to AI Calls
      if (linkedInCandidates.length > 0) {
        const result = onMoveToAICall(linkedInCandidates.map((c) => c.id));
        if (result instanceof Promise) {
          promises.push(result);
        } else {
          promises.push(Promise.resolve());
        }
      }

      // Queue AI-sourced candidates to Campaigns
      if (aiSourcedCandidates.length > 0 && onQueueToCampaigns) {
        // Queue them (this is synchronous, but we'll handle it in the flow)
        onQueueToCampaigns(aiSourcedCandidates.map((c) => c.id));
      }

      // Wait for all async operations to complete
      await Promise.all(promises);
    } else if (isSourcingJob) {
      // For SOURCING jobs (not HYBRID), queue all to Campaigns
      if (onQueueToCampaigns) {
        onQueueToCampaigns(selectedIds);
      }
    } else {
      // For non-sourcing jobs (PLATFORM), move directly to AI Calls
      await onMoveToAICall(selectedIds);
    }

    setSelected(new Set());
  };

  const renderCandidateTable = (candidatesList: JobCandidateSummary[], title: string, showActions: boolean = true) => {
    const allSelected = candidatesList.length > 0 && candidatesList.every((candidate) => selected.has(candidate.id));

    return (
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">{title} ({candidatesList.length})</h3>
          {showActions && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={automationSettings.enabled}
                  onCheckedChange={(checked) => automationSettings.onToggle(Boolean(checked))}
                />
                <Label className="text-sm font-medium">Auto-Move</Label>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="candidate-threshold" className="text-xs text-muted-foreground whitespace-nowrap">
                  Threshold
                </Label>
                <Input
                  id="candidate-threshold"
                  type="number"
                  min={0}
                  max={100}
                  value={automationSettings.threshold}
                  onChange={(event) => automationSettings.onThresholdChange(Number(event.target.value))}
                  className="w-20"
                />
              </div>
              <Button onClick={handleMove} disabled={!selectedIds.length}>
                {isSourcingJob && jobSourceMethod === 'HYBRID'
                  ? 'Move Selected (Platform → AI Calls, AI → Campaigns)'
                  : isSourcingJob
                    ? 'Move to Campaigns'
                    : 'Move to AI Call'}
              </Button>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                {showActions && (
                  <th className="w-10">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) => toggleAll(Boolean(checked), candidatesList)}
                    />
                  </th>
                )}
                <th>Candidate</th>
                <th>Status</th>
                <th>Overall Score</th>
                <th>Technical Score</th>
                <th>Cultural Score</th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidatesList.map((candidate) => {
                const sourceLabel = (candidate.source ?? 'Platform').toUpperCase();
                const nextStage = getNextStage(candidate.pipelineStage);
                const isMoving = movingStage.has(candidate.id);
                return (
                  <tr key={candidate.id} className="border-b last:border-0">
                    {showActions && (
                      <td>
                        <Checkbox
                          checked={selected.has(candidate.id)}
                          onCheckedChange={(checked) => toggleSelection(candidate.id, Boolean(checked))}
                        />
                      </td>
                    )}
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback>
                            {candidate.name
                              .split(' ')
                              .slice(0, 2)
                              .map((chunk) => chunk.charAt(0))
                              .join('')
                              .toUpperCase()}
                          </AvatarFallback>
                          <AvatarImage src="" alt={candidate.name} />
                        </Avatar>
                        <div
                          className="cursor-pointer"
                          onClick={() => navigate(`/candidates/${candidate.id}`)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              navigate(`/candidates/${candidate.id}`);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                        >
                          <p className="font-semibold hover:text-primary transition-colors">
                            {candidate.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {candidate.stage ?? 'Prospect'} · {candidate.email ?? 'No email'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <CandidateStatusBadge stage={candidate.pipelineStage} />
                    </td>
                    <td>
                      <ScoreBadge value={candidate.matchScore} />
                    </td>
                    <td>
                      <ScoreBadge value={deriveTechnicalScore(candidate)} />
                    </td>
                    <td>
                      <ScoreBadge value={deriveCulturalScore(candidate)} />
                    </td>
                    <td>
                      <Badge variant="outline">{sourceLabel}</Badge>
                    </td>
                    <td>
                      {nextStage ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleNextStage(candidate.id, candidate.pipelineStage)}
                          disabled={isMoving}
                          className="gap-1"
                        >
                          <ChevronRight className="h-3 w-3" />
                          {isMoving ? 'Moving...' : 'Next Stage'}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Final Stage</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {candidatesList.length === 0 && (
                <tr>
                  <td colSpan={showActions ? 7 : 6} className="py-6 text-center text-sm text-muted-foreground">
                    No candidates in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="max-w-xs"
          />
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Recommended Candidates Table */}
      {renderCandidateTable(recommendedCandidates, 'Recommended Candidates', true)}

      {/* Not Recommended Candidates Table */}
      {renderCandidateTable(notRecommendedCandidates, 'Not Recommended', false)}
    </div>
  );
};

const CALL_STATUS_BADGES: Record<CallStatus, string> = {
  SCHEDULED: 'bg-amber-100 text-amber-700',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  FAILED: 'bg-rose-100 text-rose-700',
  CANCELLED: 'bg-slate-100 text-slate-700',
  NO_ANSWER: 'bg-rose-100 text-rose-700',
};

const ratingToPercent = (rating?: AICategoryRating) => {
  if (!rating) return undefined;
  switch (rating) {
    case 'EXCELLENT':
      return 95;
    case 'STRONG':
      return 85;
    case 'AVERAGE':
      return 70;
    case 'IMPROVEMENT':
    default:
      return 45;
  }
};

const AICallsSection = ({
  jobId,
  jobTitle,
  candidates,
  aiCalls,
  summary,
  onRefresh,
  candidateLookup,
  onMoveToInterview,
  automationSettings,
}: {
  jobId: string;
  jobTitle: string;
  candidates: JobCandidateSummary[];
  aiCalls: JobCallSummary[];
  summary: JobWorkflowResponse['summary'];
  onRefresh: () => void;
  candidateLookup: Map<string, JobCandidateSummary>;
  onMoveToInterview: (ids: string[]) => Promise<void> | void;
  automationSettings: AutomationSettingsConfig;
}) => {
  const { toast } = useToast();
  const [selectedCalls, setSelectedCalls] = useState<Set<string>>(new Set());
  const [isSendingConfirmation, setIsSendingConfirmation] = useState(false);
  const storageKey = (suffix: string) => `ai-call-scheduling-${jobId}-${suffix}`;
  const [emailMessage, setEmailMessage] = useState(() => {
    if (typeof window === 'undefined') return DEFAULT_AI_CALL_EMAIL_MESSAGE;
    return window.localStorage.getItem(storageKey('message')) ?? DEFAULT_AI_CALL_EMAIL_MESSAGE;
  });
  const [bulkSendResults, setBulkSendResults] = useState<BulkSendResult[]>(() => {
    if (typeof window === 'undefined') return [];
    const stored = window.localStorage.getItem(storageKey('results'));
    if (!stored) return [];
    try {
      return JSON.parse(stored) as BulkSendResult[];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey('message'), emailMessage);
  }, [emailMessage, jobId]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey('results'), JSON.stringify(bulkSendResults));
  }, [bulkSendResults, jobId]);
  const clearBulkHistory = () => {
    setBulkSendResults([]);
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(storageKey('results'));
  };
  const generateLinkMutation = useMutation({
    mutationFn: (callId: string) =>
      aiCallSchedulingService.generateSchedulingLink(callId, { sendEmail: false }),
    onSuccess: async (data) => {
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(data.schedulingUrl);
          toast({
            title: 'Scheduling link copied',
            description: 'Link copied to clipboard.',
          });
        } else {
          toast({
            title: 'Scheduling link ready',
            description: data.schedulingUrl,
          });
        }
      } catch (clipboardError) {
        console.error('Clipboard error:', clipboardError);
        toast({
          title: 'Scheduling link ready',
          description: data.schedulingUrl,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: 'Unable to generate scheduling link',
        description: error?.response?.data?.error ?? 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const scheduledCalls = aiCalls.filter((call) => call.status === 'SCHEDULED');
  const completedCalls = aiCalls.filter((call) => call.status === 'COMPLETED');
  const failedCalls = aiCalls.filter((call) => call.status === 'FAILED' || call.status === 'NO_ANSWER');
  const pendingCalls = aiCalls.filter(
    (call) =>
      call.status === 'IN_PROGRESS' ||
      (!['SCHEDULED', 'COMPLETED', 'FAILED', 'NO_ANSWER'].includes(call.status))
  );

  const confirmationPool = useMemo(
    () =>
      candidates.filter((candidate) => ['AI_SCHEDULED', 'AI_COMPLETED'].includes(candidate.pipelineStage)),
    [candidates.length]
  );

  const aiCallLookup = useMemo(() => {
    const map = new Map<string, JobCallSummary>();
    aiCalls.forEach((call) => {
      if (!map.has(call.candidate.id)) {
        map.set(call.candidate.id, call);
      }
    });
    return map;
  }, [aiCalls]);

  const toggleCallSelection = (callId: string, checked: boolean, selectable: boolean) => {
    if (!selectable) return;
    setSelectedCalls((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(callId);
      } else {
        next.delete(callId);
      }
      return next;
    });
  };

  const handleGenerateSchedulingLink = (callId: string) => {
    generateLinkMutation.mutate(callId);
  };

  const moveSelected = async (calls: JobCallSummary[]) => {
    const candidateIds = calls
      .filter((call) => selectedCalls.has(call.id) && call.status === 'COMPLETED')
      .map((call) => call.candidate.id);
    if (candidateIds.length > 0) {
      await onMoveToInterview(Array.from(new Set(candidateIds)));
      setSelectedCalls(new Set());
    }
  };

  const renderCallTable = (calls: JobCallSummary[], title: string, statusType: 'COMPLETED' | 'SCHEDULED' | 'FAILED' | 'PENDING') => {
    const selectableCalls = calls.filter((call) => call.status === 'COMPLETED');
    const allSelected = selectableCalls.length > 0 && selectableCalls.every((call) => selectedCalls.has(call.id));

    return (
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">{title} ({calls.length})</h3>
          {statusType === 'COMPLETED' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={automationSettings.enabled}
                  onCheckedChange={(checked) => automationSettings.onToggle(Boolean(checked))}
                />
                <Label className="text-sm font-medium">Auto-Move</Label>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="ai-call-threshold" className="text-xs text-muted-foreground whitespace-nowrap">
                  Threshold
                </Label>
                <Input
                  id="ai-call-threshold"
                  type="number"
                  min={0}
                  max={100}
                  value={automationSettings.threshold}
                  onChange={(event) => automationSettings.onThresholdChange(Number(event.target.value))}
                  className="w-20"
                />
              </div>
              <Button onClick={() => moveSelected(calls)} disabled={!selectableCalls.some((call) => selectedCalls.has(call.id))}>
                Move to Interview
              </Button>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="w-10">
                  {statusType === 'COMPLETED' && (
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          setSelectedCalls((prev) => {
                            const next = new Set(prev);
                            selectableCalls.forEach((call) => next.delete(call.id));
                            return next;
                          });
                          return;
                        }
                        setSelectedCalls((prev) => {
                          const next = new Set(prev);
                          selectableCalls.forEach((call) => next.add(call.id));
                          return next;
                        });
                      }}
                    />
                  )}
                </th>
                <th>Candidate</th>
                <th>Call Status</th>
                <th>Overall AI Score</th>
                <th>Communication</th>
                <th>Alignment</th>
                <th>Engagement</th>
                <th>Scheduled Time</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {calls.map((call) => {
                const candidate = candidateLookup.get(call.candidate.id);
                const selectable = call.status === 'COMPLETED';
                const isGeneratingLink =
                  generateLinkMutation.isPending && generateLinkMutation.variables === call.id;
                return (
                  <tr key={call.id} className="border-b last:border-0">
                    <td>
                      {statusType === 'COMPLETED' && (
                        <Checkbox
                          checked={selectedCalls.has(call.id)}
                          onCheckedChange={(checked) => toggleCallSelection(call.id, Boolean(checked), selectable)}
                          disabled={!selectable}
                        />
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback>
                            {call.candidate.name
                              .split(' ')
                              .slice(0, 2)
                              .map((chunk) => chunk.charAt(0))
                              .join('')
                              .toUpperCase()}
                          </AvatarFallback>
                          <AvatarImage src="" alt={call.candidate.name} />
                        </Avatar>
                        <div>
                          <p className="font-semibold">{call.candidate.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {candidate?.email ?? call.candidate.email ?? 'No email'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={cn(
                          'px-2 py-1 rounded-full text-xs font-semibold',
                          CALL_STATUS_BADGES[call.status] ?? 'bg-slate-100 text-slate-700'
                        )}
                      >
                        {call.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <ScoreBadge value={call.aiScore} />
                    </td>
                    <td>
                      <ScoreBadge value={getCategoryScore(call, 'COMMUNICATION')} />
                    </td>
                    <td>
                      <ScoreBadge value={getCategoryScore(call, 'ALIGNMENT')} />
                    </td>
                    <td>
                      <ScoreBadge value={getCategoryScore(call, 'ENGAGEMENT')} />
                    </td>
                    <td>{call.scheduledAt ? formatDateTime(call.scheduledAt) : '—'}</td>
                    <td className="py-3 text-right">
                      {call.status === 'COMPLETED' ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            handleGenerateSchedulingLink(call.id);
                          }}
                          disabled={isGeneratingLink}
                        >
                          {isGeneratingLink ? (
                            <>
                              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            'Get Link'
                          )}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {calls.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-sm text-muted-foreground">
                    No {title.toLowerCase()} calls.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  const getCategoryScore = (call: JobCallSummary, category: string) =>
    ratingToPercent(call.categoricalRatings?.[category]) ?? call.aiScore ?? undefined;

  const handleSendConfirmation = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!confirmationPool.length) {
      toast({
        title: 'No candidates ready',
        description: 'Move candidates into AI Calling before broadcasting confirmations.',
        variant: 'destructive',
      });
      return;
    }

    const candidateEntries = confirmationPool.map((candidate) => ({
      candidate,
      call: aiCallLookup.get(candidate.id) ?? null,
    }));

  const missingCallResults: BulkSendResult[] = candidateEntries
    .filter((entry) => !entry.call || entry.call.status === 'COMPLETED')
    .map((entry, index) => ({
        id: `${entry.candidate.id}-missing-${Date.now()}-${index}`,
        candidateId: entry.candidate.id,
        candidateName: entry.candidate.name,
        status: 'error',
      message: entry.call
        ? 'AI call already completed for this candidate.'
        : 'No AI call record found for this candidate.',
        timestamp: new Date().toISOString(),
      }));

  const entries = candidateEntries.filter(
    (entry): entry is { candidate: JobCandidateSummary; call: JobCallSummary } =>
      Boolean(entry.call) && entry.call.status !== 'COMPLETED'
  );

    if (!entries.length) {
      setBulkSendResults((prev) => [...missingCallResults, ...prev].slice(0, 20));
      toast({
        title: 'No AI calls available',
        description: missingCallResults.length > 0
          ? 'AI call records not found. Try moving candidates to AI Calls stage again.'
          : 'No candidates with pending AI calls. Move candidates to AI Calls stage first.',
        variant: 'destructive',
      });
      return;
    }

    setIsSendingConfirmation(true);
    try {
      const settled = await Promise.allSettled(
        entries.map(({ call }) =>
          aiCallSchedulingService.generateSchedulingLink(call.id, {
            regenerate: true,
            sendEmail: true,
            message: emailMessage,
          })
        )
      );
      const timestamp = new Date().toISOString();
      const attemptResults: BulkSendResult[] = settled.map((result, index) => {
        const { candidate, call } = entries[index];
        if (result.status === 'fulfilled') {
          return {
            id: `${call.id}-${timestamp}-${index}`,
            callId: call.id,
            candidateId: candidate.id,
            candidateName: candidate.name,
            status: 'success',
            message: `${result.value.availableSlotsCount} slots available`,
            timestamp,
          };
        }
        const errorMessage =
          result.reason?.response?.data?.error ??
          result.reason?.message ??
          'Unable to send scheduling link';
        
        // Provide helpful message for common errors
        let helpfulMessage = errorMessage;
        if (errorMessage.includes('No available slots')) {
          helpfulMessage = 'No time slots available. Create availability slots for AI calls first.';
        } else if (errorMessage.includes('not found')) {
          helpfulMessage = 'AI call record not found. Try moving candidate to AI stage again.';
        }
        
        return {
          id: `${call.id}-${timestamp}-${index}`,
          callId: call.id,
          candidateId: candidate.id,
          candidateName: candidate.name,
          status: 'error',
          message: helpfulMessage,
          timestamp,
        };
      });

      const combinedResults = [...attemptResults, ...missingCallResults];
      if (combinedResults.length) {
        setBulkSendResults((prev) => [...combinedResults, ...prev].slice(0, 20));
      }

      const successCount = combinedResults.filter((result) => result.status === 'success').length;
      const failureCount = combinedResults.length - successCount;

      toast({
        title: successCount ? 'Scheduling links sent' : 'Unable to send scheduling links',
        description: successCount
          ? `${successCount} sent${failureCount ? ` • ${failureCount} failed` : ''}`
          : 'Every attempt failed. Please try again.',
        variant: successCount ? 'default' : 'destructive',
      });

      if (successCount) {
      onRefresh();
      }
    } finally {
      setIsSendingConfirmation(false);
    }
  };

  const renderAICallCandidatesTable = () => {
    if (confirmationPool.length === 0) {
      return (
        <Card className="p-4">
          <div className="text-center py-8 text-sm text-muted-foreground">
            No candidates in the AI Call stage yet.
          </div>
        </Card>
      );
    }

    return (
      <Card className="p-4 space-y-4">
        <h3 className="text-lg font-semibold">Candidates in AI Call Stage ({confirmationPool.length})</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th>Candidate</th>
                <th>Email</th>
                <th>Score</th>
                <th>Pipeline Stage</th>
              </tr>
            </thead>
            <tbody>
              {confirmationPool.map((candidate) => (
                <tr key={candidate.id} className="border-b last:border-0">
                  <td>
                    <div className="font-semibold">{candidate.name}</div>
                  </td>
                  <td>
                    <p className="text-xs text-muted-foreground">{candidate.email ?? 'No email'}</p>
                  </td>
                  <td>
                    <Badge variant="outline">{candidate.matchScore ?? 'N/A'}</Badge>
                  </td>
                  <td>
                    <Badge variant="outline">{PIPELINE_STAGE_LABELS[candidate.pipelineStage]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

    return (
      <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
          {renderAICallCandidatesTable()}
          <CallAnalyticsCards
            summary={summary}
            totalCalls={aiCalls.length}
            completed={completedCalls.length}
          />
            {renderCallTable(completedCalls, 'Completed', 'COMPLETED')}
            {renderCallTable(scheduledCalls, 'Scheduled', 'SCHEDULED')}
            {renderCallTable(pendingCalls, 'Pending', 'PENDING')}
            {renderCallTable(failedCalls, 'Failed', 'FAILED')}
        </div>
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Send confirmations</p>
              <h3 className="text-lg font-semibold">Share personalized scheduling links</h3>
              <p className="text-sm text-muted-foreground">
                Each candidate receives their own link for the {jobTitle} role. They can revisit it any time
                to reschedule without reaching out.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSendConfirmation}>
              <textarea
                value={emailMessage}
                onChange={(event) => setEmailMessage(event.target.value)}
                className="min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Add extra context or instructions (optional)..."
              />
              <p className="text-xs text-muted-foreground">
                {confirmationPool.length
                  ? `This note will be included in ${confirmationPool.length} email${
                      confirmationPool.length === 1 ? '' : 's'
                    }.`
                  : 'No candidates in the AI Call stage yet.'}
              </p>
                <Button
                  type="submit"
                disabled={isSendingConfirmation || !confirmationPool.length}
                className="w-full"
              >
                {isSendingConfirmation
                  ? 'Sending...'
                  : `Send scheduling links (${confirmationPool.length})`}
                </Button>
            </form>
          </Card>
          {bulkSendResults.length > 0 && (
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Recent scheduling attempts</p>
                  <p className="text-xs text-muted-foreground">Latest attempts appear first.</p>
                </div>
                <Button variant="ghost" size="sm" onClick={clearBulkHistory}>
                  Clear
                </Button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {bulkSendResults.map((result) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between gap-3 rounded-md border p-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{result.candidateName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(result.timestamp).toLocaleString()}
                      </p>
                      {result.message && (
                        <p className="text-xs text-muted-foreground truncate">{result.message}</p>
                      )}
                    </div>
                    <Badge
                      variant={result.status === 'success' ? 'default' : 'destructive'}
                      className={
                        result.status === 'success' ? 'bg-emerald-100 text-emerald-700' : undefined
                      }
                    >
                      {result.status === 'success' ? 'Sent' : 'Failed'}
                    </Badge>
              </div>
                ))}
              </div>
          </Card>
          )}
        </div>
      </div>
    </div>
  );
};

const InterviewsSection = ({
  candidates,
  slots: _slots,
  interviews,
  summary,
  onRefresh: _onRefresh,
  candidateLookup,
  onMoveToOffer,
}: {
  candidates: JobCandidateSummary[];
  slots: AvailabilitySlot[];
  interviews: JobInterviewSummary[];
  summary: JobWorkflowResponse['summary'];
  onRefresh: () => void;
  candidateLookup: Map<string, JobCandidateSummary>;
  onMoveToOffer: (ids: string[]) => Promise<void> | void;
}) => {
  const { toast } = useToast();
  const [selectedInterviews, setSelectedInterviews] = useState<Set<string>>(new Set());
  const [inviteMessage, setInviteMessage] = useState(
    "We'd love to get your interview scheduled. Let us know which slots work best!"
  );
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const [hasSentConfirmations, setHasSentConfirmations] = useState(false);
  const [interviewWindowDate, setInterviewWindowDate] = useState('');
  const [timeWindows, setTimeWindows] = useState<Array<{ start: string; end: string }>>([]);
  const [windowStart, setWindowStart] = useState('');
  const [windowEnd, setWindowEnd] = useState('');
  const [interviewBookingLink, setInterviewBookingLink] = useState('https://meet.scoutly.ai/interview');
  const [interviewPlatform, setInterviewPlatform] = useState<'GOOGLE_MEET' | 'ZOOM'>('GOOGLE_MEET');

  const now = Date.now();
  const completedInterviews = interviews.filter((interview) => interview.status === 'COMPLETED');
  const scheduledInterviews = interviews.filter(
    (interview) =>
      new Date(interview.scheduledAt).getTime() >= now &&
      interview.status !== 'COMPLETED' &&
      interview.status !== 'CANCELLED'
  );
  const pendingInterviews = interviews.filter(
    (interview) =>
      interview.status !== 'COMPLETED' &&
      interview.status !== 'CANCELLED' &&
      (new Date(interview.scheduledAt).getTime() < now || !interview.scheduledAt)
  );
  const noShowInterviews = interviews.filter((interview) => interview.status === 'CANCELLED');

  const invitePool = useMemo(
    () =>
      candidates.filter((candidate) =>
        ['INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED'].includes(candidate.pipelineStage)
      ),
    [candidates]
  );

  const addTimeWindow = () => {
    if (!windowStart || !windowEnd) {
      toast({ title: 'Add both start and end times', variant: 'destructive' });
      return;
    }
    if (windowEnd <= windowStart) {
      toast({ title: 'End time must be later than start time', variant: 'destructive' });
      return;
    }
    setTimeWindows((prev) => [...prev, { start: windowStart, end: windowEnd }]);
    setWindowStart('');
    setWindowEnd('');
  };

  const removeTimeWindow = (index: number) => {
    setTimeWindows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const toggleSelection = (interviewId: string, checked: boolean, selectable: boolean) => {
    if (!selectable) return;
    setSelectedInterviews((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(interviewId);
      } else {
        next.delete(interviewId);
      }
      return next;
    });
  };

  const moveToOffer = async (interviewList: JobInterviewSummary[]) => {
    const candidateIds = interviewList
      .filter((interview) => selectedInterviews.has(interview.id) && interview.status === 'COMPLETED')
      .map((interview) => interview.candidate.id);
    if (candidateIds.length > 0) {
      await onMoveToOffer(Array.from(new Set(candidateIds)));
      setSelectedInterviews(new Set());
    }
  };

  const renderInterviewTable = (
    interviewList: JobInterviewSummary[],
    title: string,
    statusType: 'COMPLETED' | 'SCHEDULED' | 'PENDING' | 'NO_SHOW'
  ) => {
    const selectableInterviews = interviewList.filter((interview) => interview.status === 'COMPLETED');
    const allSelected = selectableInterviews.length > 0 && selectableInterviews.every((interview) => selectedInterviews.has(interview.id));

    return (
      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title} ({interviewList.length})</h3>
          {statusType === 'COMPLETED' && (
            <Button onClick={() => moveToOffer(interviewList)} disabled={!selectableInterviews.some((interview) => selectedInterviews.has(interview.id))}>
              Move to Offer
            </Button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="w-10">
                  {statusType === 'COMPLETED' && (
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          setSelectedInterviews((prev) => {
                            const next = new Set(prev);
                            selectableInterviews.forEach((interview) => next.delete(interview.id));
                            return next;
                          });
                          return;
                        }
                        setSelectedInterviews((prev) => {
                          const next = new Set(prev);
                          selectableInterviews.forEach((interview) => next.add(interview.id));
                          return next;
                        });
                      }}
                    />
                  )}
                </th>
                <th>Candidate</th>
                <th>Interview Stage</th>
                <th>Interviewer(s)</th>
                <th>Scheduled Time</th>
                <th>Feedback Status</th>
                <th>Meeting Link</th>
              </tr>
            </thead>
            <tbody>
              {interviewList.map((interview) => {
                const candidate = candidateLookup.get(interview.candidate.id);
                const selectable = interview.status === 'COMPLETED';
                const feedback = feedbackStatus(interview.status);
                return (
                  <tr key={interview.id} className="border-b last:border-0">
                    <td>
                      {statusType === 'COMPLETED' && (
                        <Checkbox
                          checked={selectedInterviews.has(interview.id)}
                          onCheckedChange={(checked) => toggleSelection(interview.id, Boolean(checked), selectable)}
                          disabled={!selectable}
                        />
                      )}
                    </td>
                    <td>
                      <div className="font-semibold">{interview.candidate.name}</div>
                      <p className="text-xs text-muted-foreground">
                        {candidate?.email ?? interview.candidate.email ?? 'No email'}
                      </p>
                    </td>
                    <td>
                      <Badge variant="outline">{interview.type.replace('_', ' ')}</Badge>
                    </td>
                    <td>
                      <div className="flex -space-x-2">
                        {placeholderInterviewers.map((interviewer) => (
                          <Avatar key={`${interview.id}-${interviewer.id}`} className="h-8 w-8 border">
                            <AvatarFallback>
                              {interviewer.name
                                .split(' ')
                                .map((chunk) => chunk.charAt(0))
                                .join('')
                                .toUpperCase()}
                            </AvatarFallback>
                            <AvatarImage src="" alt={interviewer.name} />
                          </Avatar>
                        ))}
                      </div>
                    </td>
                    <td>{formatDateTime(interview.scheduledAt)}</td>
                    <td>
                      <span className={cn('px-2 py-1 rounded-full text-xs font-semibold', feedback.tone)}>
                        {feedback.label}
                      </span>
                    </td>
                    <td>
                      {interview.meetingLink ? (
                        <Button variant="outline" size="sm" asChild>
                          <a href={interview.meetingLink} target="_blank" rel="noreferrer">
                            Join
                          </a>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not shared</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {interviewList.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-sm text-muted-foreground">
                    No {title.toLowerCase()} interviews.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  const sendInvite = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!invitePool.length) {
      toast({
        title: 'No candidates ready',
        description: 'Move candidates into the interview stage before sending confirmations.',
        variant: 'destructive',
      });
      return;
    }
    if (!interviewWindowDate || !timeWindows.length || !interviewBookingLink.trim()) {
      toast({
        title: 'Add scheduling info',
        description: 'Pick a date, add at least one time window, platform, and booking link before emailing.',
        variant: 'destructive',
      });
      return;
    }
    setIsSendingInvite(true);
    const platformLabel = interviewPlatform === 'GOOGLE_MEET' ? 'Google Meet' : 'Zoom';
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      toast({
        title: 'Interview invite sent',
        description: `${invitePool.length} candidates received the ${platformLabel} booking link for ${interviewWindowDate}.`,
      });
      setInviteMessage("We'd love to get your interview scheduled. Let us know which slots work best!");
      setHasSentConfirmations(true);
      setTimeWindows([]);
    } finally {
      setIsSendingInvite(false);
    }
  };

  const feedbackStatus = (status: InterviewStatus) => {
    if (status === 'COMPLETED') return { label: 'Submitted', tone: 'bg-emerald-100 text-emerald-700' };
    if (status === 'CANCELLED') return { label: 'Overdue', tone: 'bg-rose-100 text-rose-700' };
    return { label: 'Pending', tone: 'bg-amber-100 text-amber-700' };
  };

  const placeholderInterviewers = [
    { id: 'hm', name: 'Hiring Manager' },
    { id: 'rec', name: 'Recruiter' },
  ];

  const renderInterviewCandidatesTable = () => {
    if (invitePool.length === 0) {
      return (
        <Card className="p-4">
          <div className="text-center py-8 text-sm text-muted-foreground">
            No candidates in the interview stage yet.
          </div>
        </Card>
      );
    }

    return (
      <Card className="p-4 space-y-4">
        <h3 className="text-lg font-semibold">Candidates in Interview Stage ({invitePool.length})</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th>Candidate</th>
                <th>Email</th>
                <th>Score</th>
                <th>Pipeline Stage</th>
              </tr>
            </thead>
            <tbody>
              {invitePool.map((candidate) => (
                <tr key={candidate.id} className="border-b last:border-0">
                  <td>
                    <div className="font-semibold">{candidate.name}</div>
                  </td>
                  <td>
                    <p className="text-xs text-muted-foreground">{candidate.email ?? 'No email'}</p>
                  </td>
                  <td>
                    <Badge variant="outline">{candidate.matchScore ?? 'N/A'}</Badge>
                  </td>
                  <td>
                    <Badge variant="outline">{PIPELINE_STAGE_LABELS[candidate.pipelineStage]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  if (hasSentConfirmations) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <InterviewSummaryCards summary={summary} upcoming={scheduledInterviews.length} completed={completedInterviews.length} />
            {renderInterviewTable(completedInterviews, 'Completed', 'COMPLETED')}
            {renderInterviewTable(scheduledInterviews, 'Scheduled', 'SCHEDULED')}
            {renderInterviewTable(pendingInterviews, 'Pending', 'PENDING')}
            {renderInterviewTable(noShowInterviews, 'No Show', 'NO_SHOW')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {renderInterviewCandidatesTable()}
        </div>
        <div className="space-y-6">
          <Card className="p-4 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Send interview confirmations</p>
              <h3 className="text-lg font-semibold">Keep interview momentum</h3>
              <p className="text-sm text-muted-foreground">
                Share booking links and keep high-intent candidates warm while you finalize schedules.
              </p>
            </div>
            <form className="space-y-3" onSubmit={sendInvite}>
              <Input
                type="date"
                value={interviewWindowDate}
                onChange={(event) => setInterviewWindowDate(event.target.value)}
              />
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  type="time"
                  value={windowStart}
                  onChange={(event) => setWindowStart(event.target.value)}
                  placeholder="Start time"
                />
                <Input
                  type="time"
                  value={windowEnd}
                  onChange={(event) => setWindowEnd(event.target.value)}
                  placeholder="End time"
                />
              </div>
              <Button type="button" variant="outline" onClick={addTimeWindow} disabled={!windowStart || !windowEnd || windowEnd <= windowStart}>
                Add time window
              </Button>
              {timeWindows.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {timeWindows.map((window, index) => (
                    <Badge key={`${window.start}-${window.end}-${index}`} variant="outline" className="flex items-center gap-2">
                      {window.start} – {window.end}
                      <button type="button" onClick={() => removeTimeWindow(index)} className="hover:text-destructive">
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="grid gap-3 md:grid-cols-[200px,1fr]">
                <Select value={interviewPlatform} onValueChange={(value: 'GOOGLE_MEET' | 'ZOOM') => setInterviewPlatform(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GOOGLE_MEET">Google Meet</SelectItem>
                    <SelectItem value="ZOOM">Zoom</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={interviewBookingLink}
                  onChange={(event) => setInterviewBookingLink(event.target.value)}
                  placeholder="Booking link (e.g. https://cal.scoutly.ai/interview)"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                This invite goes to {invitePool.length} candidates waiting on interviews.
              </p>
              <textarea
                value={inviteMessage}
                onChange={(event) => setInviteMessage(event.target.value)}
                className="min-h-[110px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Share interview details..."
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  disabled={
                    isSendingInvite ||
                    !invitePool.length ||
                    !interviewWindowDate ||
                    !timeWindows.length ||
                    !interviewBookingLink.trim()
                  }
                >
                  {isSendingInvite ? 'Sending...' : 'Email confirmation'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setInviteMessage(
                      "Quick note: we'd love to confirm your interview. Reply with a few times that work best and we'll lock it in!"
                    )
                  }
                >
                  Use template
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

const CallAnalyticsCards = ({
  summary,
  totalCalls,
  completed,
}: {
  summary: JobWorkflowResponse['summary'];
  totalCalls: number;
  completed: number;
}) => (
  <div className="grid gap-4 md:grid-cols-4">
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Total calls</p>
      <p className="text-2xl font-bold">{totalCalls}</p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Completion rate</p>
      <p className="text-2xl font-bold">{totalCalls ? Math.round((completed / totalCalls) * 100) : 0}%</p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Avg score</p>
      <p className="text-2xl font-bold">
        {summary.aiCalls.completed ? Math.round((summary.aiCalls.completed / Math.max(summary.aiCalls.scheduled, 1)) * 100) : 0}
      </p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Conversion</p>
      <p className="text-2xl font-bold">
        {summary.aiCalls.completed ? Math.round((summary.interviews.upcoming / summary.aiCalls.completed) * 100) : 0}%
      </p>
    </Card>
  </div>
);

const InterviewSummaryCards = ({
  summary,
  upcoming,
  completed,
}: {
  summary: JobWorkflowResponse['summary'];
  upcoming: number;
  completed: number;
}) => (
  <div className="grid gap-4 md:grid-cols-4">
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Scheduled</p>
      <p className="text-2xl font-bold">{upcoming}</p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Completed</p>
      <p className="text-2xl font-bold">{completed}</p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">No-shows</p>
      <p className="text-2xl font-bold">{summary.interviews.completed - completed}</p>
    </Card>
    <Card className="p-4">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Hire rate</p>
      <p className="text-2xl font-bold">
        {summary.interviews.completed ? Math.round((summary.pipeline.OFFER / summary.interviews.completed) * 100) : 0}%
      </p>
    </Card>
  </div>
);

// Removed old OnboardingSection - now using @/components/onboarding/OnboardingSection

const JobWorkflowSkeleton = ({ onBack }: { onBack: () => void }) => (
  <div className="min-h-screen bg-background">
    <header className="bg-card border-b sticky top-16 z-30">
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>
    </header>
    <div className="max-w-[1400px] mx-auto px-6 py-8 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export default JobDetail;

