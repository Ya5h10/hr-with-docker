import React from 'react';
import { Briefcase, Eye, Users, TrendingUp } from 'lucide-react';
import type { JobStats } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const numberFormatter = new Intl.NumberFormat('en-US');
const formatNumber = (value: number) => numberFormatter.format(value);

interface JobStatsCardsProps {
  stats?: JobStats | null;
  fallbackStats: JobStats;
  isLoading?: boolean;
  showFallbackNotice?: boolean;
  errorMessage?: string | null;
}

export const JobStatsCards: React.FC<JobStatsCardsProps> = ({
  stats,
  fallbackStats,
  isLoading,
  showFallbackNotice,
  errorMessage,
}) => {
  const displayStats = stats ?? fallbackStats;
  const publishedPercentage =
    displayStats.total_jobs > 0
      ? Math.round((displayStats.published_jobs / displayStats.total_jobs) * 100)
      : 0;

  const avgTimeToFillLabel =
    displayStats.avg_time_to_fill !== null
      ? `${displayStats.avg_time_to_fill} days`
      : '—';

  const avgTimeToFillChange =
    displayStats.avg_time_to_fill_change !== null
      ? displayStats.avg_time_to_fill_change
      : null;

  const avgTimeToFillChangeText =
    avgTimeToFillChange === null
      ? displayStats.jobs_filled_this_month > 0
        ? `${displayStats.jobs_filled_this_month} jobs filled this month`
        : 'Close jobs to unlock trend data'
      : avgTimeToFillChange === 0
      ? 'Same as last month'
      : `${Math.abs(avgTimeToFillChange)} days ${
          avgTimeToFillChange > 0 ? 'faster' : 'slower'
        } vs last month`;

  const cards = [
    {
      label: 'Total Jobs',
      value: formatNumber(displayStats.total_jobs),
      change:
        displayStats.jobs_created_this_month > 0
          ? `+${formatNumber(displayStats.jobs_created_this_month)} this month`
          : 'No new jobs this month',
      icon: Briefcase,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    },
    {
      label: 'Published',
      value: formatNumber(displayStats.published_jobs),
      change:
        displayStats.total_jobs > 0
          ? `${publishedPercentage}% of total`
          : 'No jobs yet',
      icon: Eye,
      color: 'text-success-600 bg-success-100 dark:bg-success-900/20',
    },
    {
      label: 'Total Applicants',
      value: formatNumber(displayStats.total_applicants),
      change:
        displayStats.applicants_this_week > 0
          ? `+${formatNumber(displayStats.applicants_this_week)} this week`
          : 'No new applicants this week',
      icon: Users,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
    },
    {
      label: 'Avg Time to Fill',
      value: avgTimeToFillLabel,
      change: avgTimeToFillChangeText,
      icon: TrendingUp,
      color: 'text-warning-600 bg-warning-100 dark:bg-warning-900/20',
    },
  ];

  return (
    <div className="space-y-3">
      {errorMessage && (
        <div className="text-xs text-amber-700 bg-amber-100 border border-amber-200 rounded-md px-3 py-2">
          {errorMessage}
        </div>
      )}

      {showFallbackNotice && !stats && (
        <div className="text-xs text-muted-foreground bg-muted/40 border border-border/60 rounded-md px-3 py-2">
          KPI cards are using locally calculated values until the live stats API responds.
        </div>
      )}

      {isLoading && !stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-[140px] w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-card border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

