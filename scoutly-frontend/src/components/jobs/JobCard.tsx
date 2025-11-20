import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Users,
  MoreVertical,
  Eye,
  Edit,
  Copy,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Job, JobWorkflowStep } from '@/types';
import { cn } from '@/lib/utils';

interface JobCardProps {
  job: Job;
}

const workLocationLabels = {
  REMOTE: 'Remote',
  ONSITE: 'On-site',
  HYBRID: 'Hybrid',
};

const jobTypeLabels = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  TEMPORARY: 'Temporary',
};

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400',
  PUBLISHED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
  CLOSED: 'bg-destructive/10 text-destructive',
  PAUSED: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
};

const SOURCE_METHOD_BADGES: Record<string, { label: string; className: string }> = {
  PLATFORM: {
    label: 'Platform Campaign',
    className: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  SOURCING: {
    label: 'AI Sourcing',
    className: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  HYBRID: {
    label: 'Platform + AI',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

const stepLabels: Record<string, string> = {
  SOURCE: 'Source',
  CANDIDATES: 'Candidates',
  AI_CALLS: 'AI Calls',
  INTERVIEWS: 'Interviews',
  OFFER: 'Offer',
};

const STEP_ORDER: JobWorkflowStep[] = ['SOURCE', 'CANDIDATES', 'AI_CALLS', 'INTERVIEWS', 'OFFER'];

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = React.useState(false);

  const pipelineSummary = job.pipeline_summary || {};
  const currentStep = (job.current_step || 'SOURCE') as JobWorkflowStep;
  const workflowProgress = job.workflow_progress ?? 0;
  const stepIndex = Math.max(0, STEP_ORDER.indexOf(currentStep));
  const totalCandidates =
    job.total_applicants ??
    Object.values(pipelineSummary).reduce(
      (acc, value) => acc + (typeof value === 'number' ? value : 0),
      0
    );
  const aiCallsCount = (pipelineSummary.AI_SCHEDULED ?? 0) + (pipelineSummary.AI_COMPLETED ?? 0);
  const interviewsCount =
    (pipelineSummary.INTERVIEW_SCHEDULED ?? 0) + (pipelineSummary.INTERVIEW_COMPLETED ?? 0);

  const kpiStats = [
    { label: 'Candidates', value: totalCandidates },
    { label: 'AI Calls', value: aiCallsCount },
    { label: 'Interviews', value: interviewsCount },
  ];

  const handleViewJob = () => {
    console.log('🔗 Navigating to job:', job.id, job.title);
    navigate(`/jobs/${job.id}`);
  };
  const handleEditJob = () => navigate(`/jobs/${job.id}/edit`);

  const handleDuplicateJob = () => {
    console.log('Duplicate job:', job.id);
  };

  const handleDeleteJob = () => {
    if (confirm('Are you sure you want to delete this job?')) {
      console.log('Delete job:', job.id);
    }
  };

  const sourceBadge =
    job.source_method && SOURCE_METHOD_BADGES[job.source_method]
      ? SOURCE_METHOD_BADGES[job.source_method]
      : null;
  const jobTypeBadgeLabel = jobTypeLabels[job.job_type] ?? job.job_type?.replace('_', ' ') ?? null;
  const workLocationBadgeLabel = workLocationLabels[job.work_location] ?? job.work_location ?? null;
  const stateBadgeLabel = job.location?.split(',').pop()?.trim() ?? null;

  return (
    <div className="bg-card border rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 cursor-pointer" onClick={handleViewJob}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('px-2 py-1 rounded-full text-xs font-medium', statusColors[job.status])}>
              {job.status}
            </span>
            {job.is_featured && (
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                Featured
              </Badge>
            )}
            {sourceBadge && (
              <Badge variant="outline" className={cn('text-[10px]', sourceBadge.className)}>
                {sourceBadge.label}
              </Badge>
            )}
            {jobTypeBadgeLabel && (
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
                {jobTypeBadgeLabel}
              </Badge>
            )}
            {workLocationBadgeLabel && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                {workLocationBadgeLabel}
              </Badge>
            )}
            {stateBadgeLabel && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                {stateBadgeLabel}
              </Badge>
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold">{job.title}</h3>
            <p className="text-sm text-muted-foreground">{job.department}</p>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={(event) => {
              event.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
            className="p-2 rounded-full hover:bg-accent transition-colors"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg z-20">
                <button
                  onClick={handleViewJob}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-accent transition-colors"
                >
                  <Eye className="h-4 w-4" /> View Details
                </button>
                <CanAccess permission={Permission.JOB_EDIT}>
                  <button
                    onClick={handleEditJob}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <Edit className="h-4 w-4" /> Edit Job
                  </button>
                </CanAccess>
                <CanAccess permission={Permission.JOB_CREATE}>
                  <button
                    onClick={handleDuplicateJob}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <Copy className="h-4 w-4" /> Duplicate
                  </button>
                </CanAccess>
                {job.job_board_url && (
                  <a
                    href={job.job_board_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" /> Job Board
                  </a>
                )}
                <CanAccess permission={Permission.JOB_DELETE}>
                  <button
                    onClick={handleDeleteJob}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors border-t"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </CanAccess>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2 cursor-pointer" onClick={handleViewJob}>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>
            {job.location} · {workLocationLabels[job.work_location]}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>
            {jobTypeLabels[job.job_type]} · {job.experience_level}
          </span>
        </div>
        {job.salary_min && job.salary_max && (
          <p className="text-sm font-semibold text-success-600">
            {job.salary_currency} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Step {stepIndex + 1}/5 · {stepLabels[currentStep]}
          </span>
          <span>{Math.round(workflowProgress)}%</span>
        </div>
        <Progress value={workflowProgress} className="h-2" />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        {kpiStats.map((item) => (
          <div key={item.label} className="rounded-xl border p-3 bg-muted/30">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-lg font-semibold">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span className="font-medium text-foreground">{job.total_applicants ?? totalCandidates}</span>
            <span>applicants</span>
          </div>
        </div>
        {job.positions_available > 1 && (
          <Badge variant="outline">{job.positions_available} openings</Badge>
        )}
      </div>

      {job.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {job.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

