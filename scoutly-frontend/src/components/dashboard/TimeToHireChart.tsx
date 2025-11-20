import React from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export const TimeToHireChart: React.FC = () => {
  const data = [
    { month: 'Jan', days: 24, hires: 15 },
    { month: 'Feb', days: 22, hires: 18 },
    { month: 'Mar', days: 26, hires: 12 },
    { month: 'Apr', days: 20, hires: 22 },
    { month: 'May', days: 18, hires: 25 },
    { month: 'Jun', days: 19, hires: 20 },
    { month: 'Jul', days: 17, hires: 28 },
    { month: 'Aug', days: 18, hires: 23 },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold mb-2">{payload[0].payload.month}</p>
          <p className="text-sm text-primary-600">
            Avg Time: <span className="font-medium">{payload[0].value} days</span>
          </p>
          <p className="text-sm text-success-600">
            Hires: <span className="font-medium">{payload[0].payload.hires}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorDays" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="month" className="text-xs" />
          <YAxis className="text-xs" label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="days"
            stroke="#6366f1"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorDays)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

