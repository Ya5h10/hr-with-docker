import React from 'react';
import { X } from 'lucide-react';
import type { JobFilters, JobStatus, WorkLocation, JobType, ExperienceLevel } from '@/types';

interface JobFiltersPanelProps {
  filters: JobFilters;
  onFiltersChange: (filters: JobFilters) => void;
  onClose: () => void;
}

export const JobFiltersPanel: React.FC<JobFiltersPanelProps> = ({
  filters,
  onFiltersChange,
  onClose,
}) => {
  const statuses: JobStatus[] = ['DRAFT', 'PUBLISHED', 'PAUSED', 'CLOSED'];
  const workLocations: WorkLocation[] = ['REMOTE', 'ONSITE', 'HYBRID'];
  const jobTypes: JobType[] = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY'];
  const experienceLevels: ExperienceLevel[] = ['ENTRY', 'MID', 'SENIOR', 'LEAD', 'EXECUTIVE'];

  // Mock departments and locations
  const departments = ['Engineering', 'Product', 'Design', 'Sales', 'Marketing', 'HR'];

  const handleStatusToggle = (status: JobStatus) => {
    const currentStatuses = filters.status || [];
    const newStatuses = currentStatuses.includes(status)
      ? currentStatuses.filter((s) => s !== status)
      : [...currentStatuses, status];
    onFiltersChange({ ...filters, status: newStatuses });
  };

  const handleWorkLocationToggle = (location: WorkLocation) => {
    const current = filters.work_location || [];
    const newLocations = current.includes(location)
      ? current.filter((l) => l !== location)
      : [...current, location];
    onFiltersChange({ ...filters, work_location: newLocations });
  };

  const handleJobTypeToggle = (type: JobType) => {
    const current = filters.job_type || [];
    const newTypes = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    onFiltersChange({ ...filters, job_type: newTypes });
  };

  const handleExperienceLevelToggle = (level: ExperienceLevel) => {
    const current = filters.experience_level || [];
    const newLevels = current.includes(level)
      ? current.filter((l) => l !== level)
      : [...current, level];
    onFiltersChange({ ...filters, experience_level: newLevels });
  };

  const handleDepartmentToggle = (dept: string) => {
    const current = filters.department || [];
    const newDepts = current.includes(dept)
      ? current.filter((d) => d !== dept)
      : [...current, dept];
    onFiltersChange({ ...filters, department: newDepts });
  };

  const handleClearAll = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.keys(filters).length > 0;

  return (
    <div className="bg-card border rounded-lg p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Filters</h3>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={handleClearAll}
              className="text-sm text-primary-600 hover:underline"
            >
              Clear All
            </button>
          )}
          <button onClick={onClose} className="p-1 hover:bg-accent rounded transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Filter Groups */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Status */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Status</h4>
          <div className="space-y-2">
            {statuses.map((status) => (
              <label key={status} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.status?.includes(status) || false}
                  onChange={() => handleStatusToggle(status)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm">{status}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Work Location */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Work Location</h4>
          <div className="space-y-2">
            {workLocations.map((location) => (
              <label key={location} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.work_location?.includes(location) || false}
                  onChange={() => handleWorkLocationToggle(location)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm">{location}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Job Type */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Job Type</h4>
          <div className="space-y-2">
            {jobTypes.map((type) => (
              <label key={type} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.job_type?.includes(type) || false}
                  onChange={() => handleJobTypeToggle(type)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm">{type.replace('_', ' ')}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience Level */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Experience Level</h4>
          <div className="space-y-2">
            {experienceLevels.map((level) => (
              <label key={level} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.experience_level?.includes(level) || false}
                  onChange={() => handleExperienceLevelToggle(level)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm">{level}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Department */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Department</h4>
          <div className="space-y-2">
            {departments.map((dept) => (
              <label key={dept} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.department?.includes(dept) || false}
                  onChange={() => handleDepartmentToggle(dept)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm">{dept}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Salary Range */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Salary Range</h4>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Min Salary</label>
              <input
                type="number"
                value={filters.salary_min || ''}
                onChange={(e) =>
                  onFiltersChange({ ...filters, salary_min: Number(e.target.value) || undefined })
                }
                placeholder="e.g., 80000"
                className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Max Salary</label>
              <input
                type="number"
                value={filters.salary_max || ''}
                onChange={(e) =>
                  onFiltersChange({ ...filters, salary_max: Number(e.target.value) || undefined })
                }
                placeholder="e.g., 150000"
                className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

