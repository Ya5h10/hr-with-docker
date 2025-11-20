import React from 'react';
import { TrendingUp, TrendingDown, Users, Award, Target, Clock } from 'lucide-react';

interface KPICardsProps {
  dateRange: '7d' | '30d' | '90d' | '1y';
}

export const KPICards: React.FC<KPICardsProps> = ({ dateRange: _dateRange }) => {
  // Mock data - in production, fetch from API based on dateRange
  const kpis = [
    {
      title: 'Total Candidates',
      value: '247',
      change: '+12.5%',
      trend: 'up' as const,
      icon: Users,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Successful Placements',
      value: '23',
      change: '+18.2%',
      trend: 'up' as const,
      icon: Award,
      color: 'text-success-600 bg-success-100 dark:bg-success-900/20',
    },
    {
      title: 'Response Rate',
      value: '68%',
      change: '-3.1%',
      trend: 'down' as const,
      icon: Target,
      color: 'text-warning-600 bg-warning-100 dark:bg-warning-900/20',
    },
    {
      title: 'Avg Time to Hire',
      value: '18 days',
      change: '-2 days',
      trend: 'up' as const,
      icon: Clock,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const TrendIcon = kpi.trend === 'up' ? TrendingUp : TrendingDown;
        const trendColor = kpi.trend === 'up' ? 'text-success-600' : 'text-danger-600';

        return (
          <div key={kpi.title} className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">{kpi.title}</span>
              <div className={`p-2 rounded-lg ${kpi.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold">{kpi.value}</p>
              <div className={`flex items-center gap-1 text-sm ${trendColor}`}>
                <TrendIcon className="h-4 w-4" />
                <span className="font-medium">{kpi.change}</span>
                <span className="text-muted-foreground text-xs">vs last period</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

