import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const InterviewSuccessChart: React.FC = () => {
  const data = [
    { type: 'Phone Screen', passed: 78, failed: 22 },
    { type: 'Behavioral', passed: 65, failed: 35 },
    { type: 'Technical', passed: 52, failed: 48 },
    { type: 'Final', passed: 85, failed: 15 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold mb-2">{payload[0].payload.type}</p>
          <p className="text-sm text-success-600">
            Passed: <span className="font-medium">{payload[0].value}%</span>
          </p>
          <p className="text-sm text-danger-600">
            Failed: <span className="font-medium">{payload[1].value}%</span>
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
          <XAxis dataKey="type" className="text-xs" />
          <YAxis className="text-xs" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="passed" fill="#10b981" name="Passed" stackId="a" radius={[4, 4, 0, 0]} />
          <Bar dataKey="failed" fill="#ef4444" name="Failed" stackId="a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

