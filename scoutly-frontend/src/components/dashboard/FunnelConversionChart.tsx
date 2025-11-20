import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const FunnelConversionChart: React.FC = () => {
  const data = [
    { stage: 'Applied', count: 247, percentage: 100 },
    { stage: 'Screening', count: 156, percentage: 63 },
    { stage: 'Interview', count: 98, percentage: 40 },
    { stage: 'Technical', count: 52, percentage: 21 },
    { stage: 'Offer', count: 28, percentage: 11 },
    { stage: 'Hired', count: 23, percentage: 9 },
  ];

  const colors = ['#6366f1', '#8b5cf6', '#a855f7', '#c026d3', '#d946ef', '#10b981'];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold mb-2">{data.stage}</p>
          <p className="text-sm">
            Candidates: <span className="font-medium">{data.count}</span>
          </p>
          <p className="text-sm">
            Conversion: <span className="font-medium">{data.percentage}%</span>
          </p>
          {data.stage !== 'Applied' && (
            <p className="text-xs text-muted-foreground mt-1">
              {100 - data.percentage}% drop-off from start
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 60, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis type="number" className="text-xs" />
          <YAxis dataKey="stage" type="category" className="text-xs" width={60} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

