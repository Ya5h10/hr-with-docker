import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const SourcePerformanceChart: React.FC = () => {
  const data = [
    { source: 'LinkedIn', sourced: 85, applied: 32 },
    { source: 'Indeed', sourced: 45, applied: 68 },
    { source: 'Referrals', sourced: 28, applied: 15 },
    { source: 'Company Site', sourced: 12, applied: 52 },
    { source: 'Recruiters', sourced: 38, applied: 8 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold mb-2">{payload[0].payload.source}</p>
          <p className="text-sm text-primary-600">
            Sourced: <span className="font-medium">{payload[0].value}</span>
          </p>
          <p className="text-sm text-blue-600">
            Applied: <span className="font-medium">{payload[1].value}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Total: {payload[0].value + payload[1].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="source" className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="sourced" fill="#6366f1" name="Sourced" radius={[4, 4, 0, 0]} />
          <Bar dataKey="applied" fill="#3b82f6" name="Applied" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

