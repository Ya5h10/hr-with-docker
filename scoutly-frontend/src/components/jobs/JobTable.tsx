import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Users, Eye, Edit, Copy, Trash2 } from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Job } from '@/types';
import { cn } from '@/lib/utils';

interface JobTableProps {
  jobs: Job[];
}

export const JobTable: React.FC<JobTableProps> = ({ jobs }) => {
  const navigate = useNavigate();

  const statusColors = {
    DRAFT: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400',
    PUBLISHED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    CLOSED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
    PAUSED: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
  };

  const workLocationLabels = {
    REMOTE: 'Remote',
    ONSITE: 'On-site',
    HYBRID: 'Hybrid',
  };

  const getApplicantsCount = (job: Job) => {
    if (typeof job.total_applicants === 'number') {
      return job.total_applicants;
    }
    const summary = job.pipeline_summary || {};
    return Object.values(summary).reduce(
      (acc, value) => acc + (typeof value === 'number' ? value : 0),
      0
    );
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-accent border-b">
            <tr>
              <th className="text-left py-3 px-4 text-sm font-semibold">Job Title</th>
              <th className="text-left py-3 px-4 text-sm font-semibold">Department</th>
              <th className="text-left py-3 px-4 text-sm font-semibold">Location</th>
              <th className="text-left py-3 px-4 text-sm font-semibold">Status</th>
              <th className="text-left py-3 px-4 text-sm font-semibold">Applicants</th>
              <th className="text-left py-3 px-4 text-sm font-semibold">Posted</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b hover:bg-accent/50 transition-colors cursor-pointer"
                onClick={() => navigate(`/jobs/${job.id}`)}
              >
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium">{job.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {job.job_type} · {job.experience_level}
                    </p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{job.department}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1 text-sm">
                    <MapPin className="h-3 w-3 text-muted-foreground" />
                    <span>{job.location}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {workLocationLabels[job.work_location]}
                  </p>
                </td>
                <td className="py-3 px-4 space-y-1">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[job.status]}`}>
                    {job.status}
                  </span>
                  {job.source_method && (
                    <span
                      className={cn(
                        'block px-2 py-1 rounded-full text-[11px] font-medium w-fit',
                        job.source_method === 'PLATFORM' && 'bg-blue-100 text-blue-700',
                        job.source_method === 'SOURCING' && 'bg-pink-100 text-pink-700',
                        job.source_method === 'HYBRID' && 'bg-purple-100 text-purple-700'
                      )}
                    >
                      {job.source_method === 'HYBRID'
                        ? 'Platform + AI'
                        : job.source_method === 'PLATFORM'
                        ? 'Platform Campaign'
                        : 'AI Sourcing'}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{getApplicantsCount(job)}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">
                  {job.published_at
                    ? new Date(job.published_at).toLocaleDateString()
                    : 'Not published'}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      className="p-1.5 hover:bg-accent rounded transition-colors"
                      title="View"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <CanAccess permission={Permission.JOB_EDIT}>
                      <button
                        onClick={() => navigate(`/jobs/${job.id}/edit`)}
                        className="p-1.5 hover:bg-accent rounded transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </CanAccess>
                    <CanAccess permission={Permission.JOB_CREATE}>
                      <button
                        onClick={() => console.log('Duplicate', job.id)}
                        className="p-1.5 hover:bg-accent rounded transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </CanAccess>
                    <CanAccess permission={Permission.JOB_DELETE}>
                      <button
                        onClick={() => {
                          if (confirm('Delete this job?')) {
                            console.log('Delete', job.id);
                          }
                        }}
                        className="p-1.5 hover:bg-danger-50 dark:hover:bg-danger-900/20 text-danger-600 rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </CanAccess>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {jobs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No jobs found</p>
        </div>
      )}
    </div>
  );
};

