import React from 'react';
import { Experience } from '@/types';
import { formatDistanceStrict } from 'date-fns';

interface ExperienceTimelineProps {
  experience: Experience[];
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({ experience }) => {
  // Sort by start date (newest first)
  const sortedExp = [...experience].sort((a, b) => 
    new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );

  const calculateDuration = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    return formatDistanceStrict(start, end);
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

      <div className="space-y-8">
        {sortedExp.map((exp, index) => (
          <div key={exp.id} className="relative pl-12">
            {/* Timeline dot */}
            <div
              className={`absolute left-0 top-1 h-10 w-10 rounded-full flex items-center justify-center ${
                exp.current
                  ? 'bg-primary-600 text-white'
                  : 'bg-accent border-2 border-border'
              }`}
            >
              <span className="text-xs font-bold">
                {exp.current ? '●' : index + 1}
              </span>
            </div>

            {/* Content */}
            <div className="bg-accent rounded-lg p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{exp.title}</h3>
                  <p className="text-muted-foreground">{exp.company}</p>
                  {exp.location && (
                    <p className="text-sm text-muted-foreground">{exp.location}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {calculateDuration(exp.start_date, exp.end_date)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(exp.start_date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      year: 'numeric' 
                    })} -{' '}
                    {exp.current 
                      ? 'Present' 
                      : new Date(exp.end_date!).toLocaleDateString('en-US', { 
                          month: 'short', 
                          year: 'numeric' 
                        })
                    }
                  </p>
                  {exp.current && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded text-xs font-medium">
                      Current
                    </span>
                  )}
                </div>
              </div>

              {exp.description && (
                <p className="text-sm text-muted-foreground mt-3">
                  {exp.description}
                </p>
              )}

              {exp.achievements && exp.achievements.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium mb-2">Key Achievements:</p>
                  <ul className="space-y-1">
                    {exp.achievements.map((achievement, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-success-600 mt-1">✓</span>
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

