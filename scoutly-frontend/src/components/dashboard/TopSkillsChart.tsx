import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const TopSkillsChart: React.FC = () => {
  const data = [
    { name: 'React', value: 85, color: '#6366f1' },
    { name: 'Node.js', value: 72, color: '#8b5cf6' },
    { name: 'TypeScript', value: 68, color: '#ec4899' },
    { name: 'Python', value: 54, color: '#f59e0b' },
    { name: 'AWS', value: 48, color: '#10b981' },
    { name: 'Other', value: 120, color: '#6b7280' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const total = data.reduce((sum, item) => sum + item.value, 0);
      const percentage = ((payload[0].value / total) * 100).toFixed(1);
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold mb-1">{payload[0].name}</p>
          <p className="text-sm">
            Candidates: <span className="font-medium">{payload[0].value}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            {percentage}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

