import React from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface ScoreTrajectoryProps {
  candidateId: string;
}

export const ScoreTrajectory: React.FC<ScoreTrajectoryProps> = ({ candidateId: _candidateId }) => {
  // Mock data - in production, fetch from API
  const mockData = [
    { date: '2024-10-01', score: 75, stage: 'Applied' },
    { date: '2024-10-05', score: 78, stage: 'Resume Screened' },
    { date: '2024-10-10', score: 82, stage: 'Phone Screen' },
    { date: '2024-10-15', score: 85, stage: 'Technical Interview' },
    { date: '2024-10-20', score: 88, stage: 'Culture Fit' },
    { date: '2024-10-25', score: 90, stage: 'Reference Check' },
    { date: '2024-11-01', score: 92, stage: 'Final Review' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold">{payload[0].payload.stage}</p>
          <p className="text-sm text-muted-foreground">
            Score: {payload[0].value}%
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(payload[0].payload.date).toLocaleDateString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              className="text-xs"
            />
            <YAxis
              domain={[0, 100]}
              className="text-xs"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#6366f1"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorScore)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-accent rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Initial Score</p>
          <p className="text-xl font-bold text-primary-600">{mockData[0]?.score ?? 0}%</p>
        </div>
        <div className="p-3 bg-accent rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Current Score</p>
          <p className="text-xl font-bold text-success-600">{mockData[mockData.length - 1]?.score ?? 0}%</p>
        </div>
        <div className="p-3 bg-accent rounded-lg text-center">
          <p className="text-xs text-muted-foreground">Improvement</p>
          <p className="text-xl font-bold text-success-600">
            +{((mockData[mockData.length - 1]?.score ?? 0) - (mockData[0]?.score ?? 0))}%
          </p>
        </div>
      </div>
    </div>
  );
};

