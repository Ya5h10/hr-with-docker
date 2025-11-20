import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  MapPin,
  Edit,
  Trash2,
  MoreVertical,
  Download,
  Share2,
} from 'lucide-react';
import { candidateService } from '@/services/candidateService';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/lib/utils';

// Import tab components (we'll create these next)
import { OverviewTab } from '@/components/candidate/OverviewTab';
import { TimelineTab } from '@/components/candidate/TimelineTab';
import { DocumentsTab } from '@/components/candidate/DocumentsTab';
import { NotesTab } from '@/components/candidate/NotesTab';
import { AIInsightsPanel } from '@/components/ai/AIInsightsPanel';

type Tab = 'overview' | 'timeline' | 'documents' | 'notes' | 'ai-insights';

const CandidateProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can: _can } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  // Fetch candidate data
  const { data: candidate, isLoading } = useQuery({
    queryKey: ['candidate', id],
    queryFn: () =>
      id ? candidateService.getMockCandidate(id) : Promise.reject('No ID'),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="p-6">
        <p className="text-center text-muted-foreground">Candidate not found</p>
      </div>
    );
  }

  // Match score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600 bg-success-100 dark:bg-success-900/20';
    if (score >= 60) return 'text-warning-600 bg-warning-100 dark:bg-warning-900/20';
    return 'text-danger-600 bg-danger-100 dark:bg-danger-900/20';
  };

  // Stage badge color
  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      new: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      screening: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
      interview: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300',
      offer: 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300',
      hired: 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300',
      rejected: 'bg-danger-100 text-danger-700 dark:bg-danger-900/20 dark:text-danger-300',
    };
    return colors[stage.toLowerCase()] || colors.new;
  };

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview' },
    { id: 'ai-insights' as Tab, label: 'AI Insights' },
    { id: 'timeline' as Tab, label: 'Timeline' },
    { id: 'documents' as Tab, label: 'Documents' },
    { id: 'notes' as Tab, label: 'Notes' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          {/* Back Button */}
          <button
            onClick={() => navigate('/candidates')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Candidates
          </button>

          <div className="flex items-start justify-between">
            {/* Candidate Info */}
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <img
                src={candidate.avatar_url || 'https://i.pravatar.cc/150'}
                alt={candidate.name}
                className="h-20 w-20 rounded-full object-cover"
              />

              <div>
                <h1 className="text-2xl font-bold">{candidate.name}</h1>
                <p className="text-muted-foreground">
                  {candidate.current_role} at {candidate.current_company}
                </p>

                {/* Quick Info */}
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {candidate.location}
                  </div>
                  <div>•</div>
                  <div>{candidate.experience_years} years exp</div>
                  <div>•</div>
                  <div>
                    Applied {formatDate(candidate.created_at)}
                  </div>
                </div>
              </div>
            </div>

            {/* Score & Actions */}
            <div className="flex items-center gap-4">
              {/* Match Score */}
              <div className={`px-6 py-3 rounded-lg ${getScoreColor(candidate.match_score)}`}>
                <div className="text-3xl font-bold">{candidate.match_score}%</div>
                <div className="text-xs font-medium">Match Score</div>
              </div>

              {/* Stage Badge */}
              <div className={`px-4 py-2 rounded-lg font-medium text-sm ${getStageColor(candidate.stage)}`}>
                {candidate.stage}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <CanAccess permission={Permission.CANDIDATE_EDIT}>
                  <button className="p-2 hover:bg-accent rounded-lg">
                    <Edit className="h-5 w-5" />
                  </button>
                </CanAccess>

                <button className="p-2 hover:bg-accent rounded-lg">
                  <Share2 className="h-5 w-5" />
                </button>

                <button className="p-2 hover:bg-accent rounded-lg">
                  <Download className="h-5 w-5" />
                </button>

                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="p-2 hover:bg-accent rounded-lg"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg py-1 z-50">
                      <CanAccess permission={Permission.CANDIDATE_DELETE}>
                        <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20">
                          <Trash2 className="h-4 w-4" />
                          Delete Candidate
                        </button>
                      </CanAccess>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-6 border-b">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'overview' && <OverviewTab candidate={candidate} />}
        {activeTab === 'ai-insights' && <AIInsightsPanel candidateId={candidate.id} />}
        {activeTab === 'timeline' && <TimelineTab candidateId={candidate.id} />}
        {activeTab === 'documents' && <DocumentsTab candidateId={candidate.id} />}
        {activeTab === 'notes' && <NotesTab candidateId={candidate.id} />}
      </div>
    </div>
  );
};

export default CandidateProfile;

