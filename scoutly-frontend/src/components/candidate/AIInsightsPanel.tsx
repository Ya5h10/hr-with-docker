import React from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, Target } from 'lucide-react';

interface AIInsightsPanelProps {
  candidateId: string;
}

export const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ candidateId: _candidateId }) => {
  // Mock data - in production, fetch from API
  const mockInsights = [
    {
      type: 'strength' as const,
      title: 'Strong Technical Skills',
      description: 'Candidate has 5+ years of experience with React and modern JavaScript frameworks.',
      confidence: 95,
      impact: 'high' as const,
    },
    {
      type: 'strength' as const,
      title: 'Leadership Experience',
      description: 'Successfully led a team of 5 developers and mentored junior team members.',
      confidence: 88,
      impact: 'high' as const,
    },
    {
      type: 'recommendation' as const,
      title: 'Fast-Track Interview',
      description: 'High match score and relevant experience suggest this candidate should be prioritized.',
      confidence: 92,
      impact: 'high' as const,
    },
    {
      type: 'weakness' as const,
      title: 'Limited Backend Experience',
      description: 'While frontend skills are strong, backend experience is relatively limited.',
      confidence: 75,
      impact: 'medium' as const,
    },
  ];

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength':
        return <TrendingUp className="h-4 w-4" />;
      case 'weakness':
        return <AlertTriangle className="h-4 w-4" />;
      case 'recommendation':
        return <Lightbulb className="h-4 w-4" />;
      case 'risk':
        return <Target className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'strength':
        return 'text-success-600 bg-success-100 dark:bg-success-900/20';
      case 'weakness':
        return 'text-warning-600 bg-warning-100 dark:bg-warning-900/20';
      case 'recommendation':
        return 'text-primary-600 bg-primary-100 dark:bg-primary-900/20';
      case 'risk':
        return 'text-danger-600 bg-danger-100 dark:bg-danger-900/20';
      default:
        return 'text-muted-foreground bg-accent';
    }
  };

  return (
    <div className="bg-card border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-5 w-5 text-primary-600" />
        <h3 className="text-sm font-semibold">AI Insights</h3>
      </div>

      <div className="space-y-3">
        {mockInsights.map((insight, index) => (
          <div key={index} className="border rounded-lg p-3">
            <div className="flex items-start gap-2 mb-2">
              <div className={`p-1.5 rounded ${getInsightColor(insight.type)}`}>
                {getInsightIcon(insight.type)}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium">{insight.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {insight.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 bg-accent rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-primary-600 transition-all"
                  style={{ width: `${insight.confidence}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {insight.confidence}%
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
        <p className="text-xs text-primary-700 dark:text-primary-300">
          💡 <strong>Recommendation:</strong> This candidate is an excellent fit for the role. 
          Consider scheduling an interview within the next 3-5 days.
        </p>
      </div>
    </div>
  );
};

