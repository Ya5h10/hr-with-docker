import React, { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Skill } from '@/types';

interface SkillsBubbleChartProps {
  skills: Skill[];
}

export const SkillsBubbleChart: React.FC<SkillsBubbleChartProps> = ({ skills }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Category colors
  const categoryColors: Record<string, string> = {
    technical: '#6366f1', // indigo
    soft: '#10b981', // green
    domain: '#f59e0b', // orange
    language: '#8b5cf6', // purple
    tool: '#ec4899', // pink
  };

  // Transform skills for chart
  const chartData = skills
    .filter((skill) => selectedCategory === 'all' || skill.category === selectedCategory)
    .map((skill, _index) => ({
      name: skill.name,
      level: skill.level,
      experience: skill.years_experience || 0,
      size: skill.level * 10, // Bubble size based on proficiency
      category: skill.category,
      color: categoryColors[skill.category] || '#6b7280',
      endorsed: skill.endorsed,
    }));

  // Categories for filter
  const categories = [
    { id: 'all', label: 'All Skills', count: skills.length },
    { id: 'technical', label: 'Technical', count: skills.filter((s) => s.category === 'technical').length },
    { id: 'soft', label: 'Soft Skills', count: skills.filter((s) => s.category === 'soft').length },
    { id: 'domain', label: 'Domain', count: skills.filter((s) => s.category === 'domain').length },
    { id: 'tool', label: 'Tools', count: skills.filter((s) => s.category === 'tool').length },
    { id: 'language', label: 'Languages', count: skills.filter((s) => s.category === 'language').length },
  ].filter((cat) => cat.count > 0);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3">
          <p className="font-semibold">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            Level: {data.level}%
          </p>
          <p className="text-sm text-muted-foreground">
            Experience: {data.experience} {data.experience === 1 ? 'year' : 'years'}
          </p>
          <p className="text-sm text-muted-foreground capitalize">
            Category: {data.category}
          </p>
          {data.endorsed && (
            <p className="text-xs text-primary-600 mt-1">✓ Endorsed</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === cat.id
                ? 'bg-primary-600 text-white'
                : 'bg-accent text-foreground hover:bg-accent/80'
            }`}
          >
            {cat.label} ({cat.count})
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <XAxis
              type="number"
              dataKey="experience"
              name="Years of Experience"
              domain={[0, 'auto']}
              label={{ value: 'Years of Experience', position: 'insideBottom', offset: -10 }}
            />
            <YAxis
              type="number"
              dataKey="level"
              name="Proficiency Level"
              domain={[0, 100]}
              label={{ value: 'Proficiency Level (%)', angle: -90, position: 'insideLeft' }}
            />
            <ZAxis type="number" dataKey="size" range={[100, 1000]} />
            <Tooltip content={<CustomTooltip />} />
            <Scatter data={chartData}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  fillOpacity={entry.endorsed ? 1 : 0.6}
                  stroke={entry.endorsed ? entry.color : 'none'}
                  strokeWidth={entry.endorsed ? 3 : 0}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm justify-center">
        {Object.entries(categoryColors).map(([category, color]) => (
          <div key={category} className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="capitalize">{category}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 ml-4">
          <div
            className="h-3 w-3 rounded-full border-2"
            style={{ borderColor: '#6366f1' }}
          />
          <span>Endorsed</span>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
        <div className="p-3 bg-accent rounded-lg">
          <p className="text-xs text-muted-foreground">Top Skill</p>
          <p className="font-semibold">{skills[0]?.name}</p>
          <p className="text-sm text-muted-foreground">{skills[0]?.level}%</p>
        </div>
        <div className="p-3 bg-accent rounded-lg">
          <p className="text-xs text-muted-foreground">Most Experienced</p>
          <p className="font-semibold">
            {[...skills].sort((a, b) => (b.years_experience || 0) - (a.years_experience || 0))[0]?.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {[...skills].sort((a, b) => (b.years_experience || 0) - (a.years_experience || 0))[0]?.years_experience} years
          </p>
        </div>
        <div className="p-3 bg-accent rounded-lg">
          <p className="text-xs text-muted-foreground">Endorsed Skills</p>
          <p className="font-semibold">{skills.filter((s) => s.endorsed).length} of {skills.length}</p>
          <p className="text-sm text-muted-foreground">
            {Math.round((skills.filter((s) => s.endorsed).length / skills.length) * 100)}%
          </p>
        </div>
      </div>
    </div>
  );
};

