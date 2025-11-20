import { useQuery } from '@tanstack/react-query';
import { aiService, CallAnalysis } from '@/services/aiService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, MessageCircle, TrendingUp, AlertTriangle, Quote, Target, Award } from 'lucide-react';
import { motion } from 'framer-motion';

interface AICallAnalysisProps {
  callId: string;
}

export const AICallAnalysis = ({ callId }: AICallAnalysisProps) => {
  const { data: analysis, isLoading } = useQuery<CallAnalysis>({
    queryKey: ['call-analysis', callId],
    queryFn: () => aiService.analyzeCallTranscript(callId),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No analysis available
      </div>
    );
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500';
      case 'negative': return 'bg-red-500';
      case 'mixed': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'strong_hire': return 'bg-green-600';
      case 'hire': return 'bg-green-500';
      case 'maybe': return 'bg-yellow-500';
      case 'pass': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Sentiment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-purple-500" />
            Overall Sentiment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Badge className={getSentimentColor(analysis.sentiment) + ' text-white'}>
                {analysis.sentiment.toUpperCase()}
              </Badge>
              <div className="text-sm text-muted-foreground mt-2">
                Sentiment Score: {Math.round(analysis.sentimentScore * 100)}%
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-purple-500">
                {Math.round(analysis.sentimentScore * 100)}
              </div>
              <div className="text-xs text-muted-foreground">Confidence</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Communication Quality */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Communication Quality
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Clarity</span>
                <span className="text-sm font-bold">{analysis.communicationQuality.clarity}/10</span>
              </div>
              <Progress value={analysis.communicationQuality.clarity * 10} />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Confidence</span>
                <span className="text-sm font-bold">{analysis.communicationQuality.confidence}/10</span>
              </div>
              <Progress value={analysis.communicationQuality.confidence * 10} />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Articulation</span>
                <span className="text-sm font-bold">{analysis.communicationQuality.articulation}/10</span>
              </div>
              <Progress value={analysis.communicationQuality.articulation * 10} />
            </div>

            <div className="pt-2 border-t">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Overall Score</span>
                <span className="text-2xl font-bold text-purple-500">
                  {analysis.communicationQuality.overall}/100
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Technical Assessment */}
      {analysis.technicalAssessment && analysis.technicalAssessment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Technical Skills Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.technicalAssessment.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{skill.skill}</span>
                    <span className="text-sm font-bold">{skill.score}/10</span>
                  </div>
                  <Progress value={skill.score * 10} />
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Topics Discussed */}
      <Card>
        <CardHeader>
          <CardTitle>Topics Discussed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.topics.map((topic, index) => (
              <Badge key={index} variant="secondary">
                {topic}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Points */}
      <Card>
        <CardHeader>
          <CardTitle>Key Points</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-purple-500 mt-1">•</span>
                <span className="text-sm">{point}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Interests & Concerns */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Candidate Interests</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.interests.map((interest, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-green-500 mt-1">✓</span>
                  <span className="text-sm">{interest}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Concerns Raised</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.concerns.map((concern, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-yellow-500 mt-1">⚠</span>
                  <span className="text-sm">{concern}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Key Quotes */}
      {analysis.quotes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Quote className="h-5 w-5" />
              Notable Quotes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.quotes.map((quote, index) => (
                <div
                  key={index}
                  className="p-3 border-l-4 border-purple-500 bg-muted rounded italic"
                >
                  "{quote}"
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Red Flags */}
      {analysis.redFlags && analysis.redFlags.length > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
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

      {/* AI Recommendation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge
                className={`${getRecommendationColor(analysis.recommendation)} text-white text-lg px-4 py-2`}
              >
                {analysis.recommendation.replace('_', ' ').toUpperCase()}
              </Badge>
              <div className="text-right">
                <div className="text-2xl font-bold">{Math.round(analysis.confidenceScore * 100)}%</div>
                <div className="text-xs text-muted-foreground">Confidence</div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-2">Suggested Next Steps:</h4>
              <ul className="space-y-2">
                {analysis.suggestedNextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-purple-500 mt-1">→</span>
                    <span className="text-sm">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AICallAnalysis;

