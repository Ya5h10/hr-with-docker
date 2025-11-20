import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Users, Briefcase, Code, FileText, Target, TrendingUp } from 'lucide-react';
import type { CandidateSheetData } from '@/services/googleSheetsService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface CandidateSheetDataProps {
  candidates: CandidateSheetData[];
  isLoading?: boolean;
}

export const CandidateSheetDataDisplay: React.FC<CandidateSheetDataProps> = ({
  candidates,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sourced Candidates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Loading candidate data...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (candidates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sourced Candidates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No candidate data available yet.
          </div>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: number | string): string => {
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    if (isNaN(numScore)) return 'bg-gray-100 text-gray-800';
    if (numScore >= 80) return 'bg-green-100 text-green-800';
    if (numScore >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Sourced Candidates ({candidates.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {candidates.map((candidate, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{getInitials(candidate.candidate)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{candidate.candidate}</h3>
                      {candidate.linkedinProfile && (
                        <a
                          href={candidate.linkedinProfile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline flex items-center gap-1 mt-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          LinkedIn Profile
                        </a>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {typeof candidate.averageTotalFit === 'number' ||
                      !isNaN(parseFloat(String(candidate.averageTotalFit))) ? (
                        <Badge
                          className={getScoreColor(candidate.averageTotalFit)}
                          variant="secondary"
                        >
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {typeof candidate.averageTotalFit === 'number'
                            ? candidate.averageTotalFit.toFixed(1)
                            : parseFloat(String(candidate.averageTotalFit)).toFixed(1)}
                          % Fit
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  {candidate.selfDescription && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <FileText className="h-4 w-4" />
                        Self Description
                      </div>
                      <p className="text-sm">{candidate.selfDescription}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {candidate.technicalSkills && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Code className="h-4 w-4" />
                          Technical Skills
                        </div>
                        <p className="text-sm">{candidate.technicalSkills}</p>
                      </div>
                    )}

                    {candidate.experience && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Briefcase className="h-4 w-4" />
                          Experience
                        </div>
                        <p className="text-sm">{candidate.experience}</p>
                      </div>
                    )}
                  </div>

                  {candidate.fitEvaluation && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Target className="h-4 w-4" />
                        Fit Evaluation
                      </div>
                      <p className="text-sm">{candidate.fitEvaluation}</p>
                    </div>
                  )}

                  <div className="flex gap-4 pt-2 border-t">
                    {typeof candidate.technicalFitScore === 'number' ||
                    !isNaN(parseFloat(String(candidate.technicalFitScore))) ? (
                      <div>
                        <span className="text-xs text-muted-foreground">Technical Fit</span>
                        <Badge
                          className={getScoreColor(candidate.technicalFitScore)}
                          variant="outline"
                        >
                          {typeof candidate.technicalFitScore === 'number'
                            ? candidate.technicalFitScore.toFixed(1)
                            : parseFloat(String(candidate.technicalFitScore)).toFixed(1)}
                        </Badge>
                      </div>
                    ) : null}

                    {typeof candidate.culturalFitScore === 'number' ||
                    !isNaN(parseFloat(String(candidate.culturalFitScore))) ? (
                      <div>
                        <span className="text-xs text-muted-foreground">Cultural Fit</span>
                        <Badge
                          className={getScoreColor(candidate.culturalFitScore)}
                          variant="outline"
                        >
                          {typeof candidate.culturalFitScore === 'number'
                            ? candidate.culturalFitScore.toFixed(1)
                            : parseFloat(String(candidate.culturalFitScore)).toFixed(1)}
                        </Badge>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

