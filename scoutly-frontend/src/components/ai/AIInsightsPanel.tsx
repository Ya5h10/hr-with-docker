import { useQuery } from '@tanstack/react-query';
import { aiService, AIAnalysis } from '@/services/aiService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Loader2, TrendingUp, AlertTriangle, Lightbulb, Target, Brain, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface AIInsightsPanelProps {
  candidateId: string;
}

export const AIInsightsPanel = ({ candidateId }: AIInsightsPanelProps) => {
  const { data: analysis, isLoading, error, refetch } = useQuery<AIAnalysis>({
    queryKey: ['ai-analysis', candidateId],
    queryFn: () => aiService.analyzeCandidateProfile(candidateId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
        </CardContent>
      </Card>
    );
  }

  if (error || !analysis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Failed to load AI insights</p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'strength':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'concern':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'recommendation':
        return <Lightbulb className="h-4 w-4 text-blue-500" />;
      case 'prediction':
        return <Target className="h-4 w-4 text-purple-500" />;
      default:
        return <Sparkles className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Insights
            <Badge variant="outline" className="ml-auto">
              {analysis.scores.confidence}% Confidence
            </Badge>
          </CardTitle>
          <CardDescription>
            Powered by advanced AI analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Overall Score */}
            <div className="text-center pb-4 border-b">
              <div className={`text-5xl font-bold ${getScoreColor(analysis.scores.overall)}`}>
                {analysis.scores.overall}
              </div>
              <div className="text-sm text-muted-foreground mt-1">Overall Score</div>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Technical</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.scores.technical)}`}>
                    {analysis.scores.technical}
                  </span>
                </div>
                <Progress value={analysis.scores.technical} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Cultural Fit</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.scores.cultural)}`}>
                    {analysis.scores.cultural}
                  </span>
                </div>
                <Progress value={analysis.scores.cultural} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Experience</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.scores.experience)}`}>
                    {analysis.scores.experience}
                  </span>
                </div>
                <Progress value={analysis.scores.experience} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Communication</span>
                  <span className={`text-sm font-bold ${getScoreColor(analysis.scores.communication)}`}>
                    {analysis.scores.communication}
                  </span>
                </div>
                <Progress value={analysis.scores.communication} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Match Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Match Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(analysis.matchBreakdown).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium capitalize">{key}</span>
                  <span className={`text-sm font-bold ${getScoreColor(value)}`}>
                    {value}%
                  </span>
                </div>
                <Progress value={value} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-4 w-4" />
            Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-green-500">
                {analysis.predictions.successProbability}%
              </div>
              <div className="text-xs text-muted-foreground mt-1">Success Probability</div>
            </div>

            <div className="text-center p-4 bg-muted rounded-lg">
              <Badge variant={
                analysis.predictions.retentionRisk === 'low' ? 'default' :
                analysis.predictions.retentionRisk === 'medium' ? 'secondary' : 'destructive'
              }>
                {analysis.predictions.retentionRisk.toUpperCase()}
              </Badge>
              <div className="text-xs text-muted-foreground mt-1">Retention Risk</div>
            </div>

            <div className="text-center p-4 bg-muted rounded-lg">
              <Badge variant={
                analysis.predictions.interviewPerformance === 'high' ? 'default' :
                analysis.predictions.interviewPerformance === 'medium' ? 'secondary' : 'outline'
              }>
                {analysis.predictions.interviewPerformance.toUpperCase()}
              </Badge>
              <div className="text-xs text-muted-foreground mt-1">Interview Performance</div>
            </div>

            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-lg font-bold">
                {analysis.predictions.onboardingTime}
              </div>
              <div className="text-xs text-muted-foreground mt-1">Onboarding Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.insights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border ${
                  insight.type === 'strength' ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800' :
                  insight.type === 'concern' ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800' :
                  insight.type === 'recommendation' ? 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800' :
                  'bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-sm">{insight.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(insight.confidence * 100)}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{insight.description}</p>
                    <div className="text-xs text-muted-foreground mt-1">
                      {insight.category}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              Recommended Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-purple-500 mt-1">•</span>
                  <span className="text-sm">{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Red Flags */}
      {analysis.redFlags.length > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              Red Flags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysis.redFlags.map((flag, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950 rounded">
                  <Badge variant="destructive">{flag.severity.toUpperCase()}</Badge>
                  <span className="text-sm">{flag.flag}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Refresh Button */}
      <Button onClick={() => refetch()} variant="outline" className="w-full">
        <Brain className="h-4 w-4 mr-2" />
        Re-analyze with AI
      </Button>
    </div>
  );
};

export default AIInsightsPanel;

