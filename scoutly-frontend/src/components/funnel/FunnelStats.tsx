import React from 'react';
import { Candidate } from '@/types';
import { TrendingUp, Users, Target, Award } from 'lucide-react';

interface FunnelStatsProps {
  candidates: Candidate[];
}

export const FunnelStats: React.FC<FunnelStatsProps> = ({ candidates }) => {
  // Calculate statistics
  const totalCandidates = candidates.length;
  const sourcedCount = candidates.filter((c) => c.source === 'SOURCED').length;
  const appliedCount = candidates.filter((c) => c.source === 'APPLIED').length;
  const avgScore =
    candidates.length > 0
      ? Math.round(candidates.reduce((sum, c) => sum + c.match_score, 0) / candidates.length)
      : 0;
  const highScoreCount = candidates.filter((c) => c.match_score >= 80).length;

  // Stage counts
  const stageStats = {
    new: candidates.filter((c) => c.stage === 'new').length,
    screening: candidates.filter((c) => c.stage === 'screening').length,
    interview: candidates.filter((c) => c.stage === 'interview').length,
    technical: candidates.filter((c) => c.stage === 'technical').length,
    offer: candidates.filter((c) => c.stage === 'offer').length,
    hired: candidates.filter((c) => c.stage === 'hired').length,
    rejected: candidates.filter((c) => c.stage === 'rejected').length,
  };

  // Conversion rate (new to interview)
  const conversionRate =
    stageStats.new > 0
      ? Math.round(
          ((stageStats.interview + stageStats.technical + stageStats.offer + stageStats.hired) /
            (stageStats.new +
              stageStats.screening +
              stageStats.interview +
              stageStats.technical +
              stageStats.offer +
              stageStats.hired)) *
            100
        )
      : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Total Candidates */}
      <div className="bg-card border rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">Total Candidates</p>
          <Users className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold">{totalCandidates}</p>
        <div className="flex items-center gap-4 mt-2 text-xs">
          <span className="text-muted-foreground">
            Sourced: <span className="font-medium text-foreground">{sourcedCount}</span>
          </span>
          <span className="text-muted-foreground">
            Applied: <span className="font-medium text-foreground">{appliedCount}</span>
          </span>
        </div>
      </div>

      {/* Average Score */}
      <div className="bg-card border rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">Average Match Score</p>
          <Target className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold">{avgScore}%</p>
        <p className="text-xs text-muted-foreground mt-2">
          {highScoreCount} candidates with 80%+ match
        </p>
      </div>

      {/* Active Interviews */}
      <div className="bg-card border rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">In Interview Stage</p>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold">
          {stageStats.interview + stageStats.technical}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          {stageStats.interview} behavioral, {stageStats.technical} technical
        </p>
      </div>

      {/* Conversion Rate */}
      <div className="bg-card border rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">Conversion Rate</p>
          <Award className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold">{conversionRate}%</p>
        <div className="flex items-center gap-3 mt-2 text-xs">
          <span className="text-success-600">{stageStats.hired} hired</span>
          <span className="text-warning-600">{stageStats.offer} offers</span>
        </div>
      </div>
    </div>
  );
};

