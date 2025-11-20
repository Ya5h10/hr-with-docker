import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Phone,
  PlayCircle,
  Clock,
  CheckCircle,
  TrendingUp,
  Award,
  Download,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { AICall } from '@/types';

const AICalls: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [purposeFilter, setPurposeFilter] = useState<string>('all');

  // Mock data
  const calls: AICall[] = [
    {
      id: 'call-1',
      candidate_id: 'cand-1',
      candidate_name: 'Sarah Johnson',
      candidate_phone: '+1-555-0123',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      type: 'OUTBOUND',
      purpose: 'SCREENING',
      status: 'COMPLETED',
      ai_voice: 'alloy',
      ai_language: 'en-US',
      ai_instructions: 'Screen candidate for technical skills and availability',
      phone_number: '+1-555-0123',
      duration_seconds: 420,
      recording_url: '/recordings/call-1.mp3',
      scheduled_at: '2025-02-10T14:00:00Z',
      started_at: '2025-02-10T14:00:12Z',
      ended_at: '2025-02-10T14:07:32Z',
      sentiment: 'POSITIVE',
      sentiment_score: 0.78,
      ai_score: 87,
      key_points: ['5+ years React experience', 'Available immediately', 'Salary expectations: $130k'],
      questions_asked: 8,
      questions_answered: 8,
      next_steps: 'Schedule technical interview',
      follow_up_required: true,
      interview_recommended: true,
      cost_credits: 10,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-08T10:00:00Z',
      updated_at: '2025-02-10T14:07:32Z',
    },
    {
      id: 'call-2',
      candidate_id: 'cand-2',
      candidate_name: 'Michael Chen',
      candidate_phone: '+1-555-0456',
      job_id: 'job-2',
      job_title: 'Product Manager',
      type: 'OUTBOUND',
      purpose: 'SOURCING',
      status: 'COMPLETED',
      ai_voice: 'nova',
      ai_language: 'en-US',
      ai_instructions: 'Gauge interest in Product Manager role',
      phone_number: '+1-555-0456',
      duration_seconds: 180,
      recording_url: '/recordings/call-2.mp3',
      started_at: '2025-02-09T10:30:00Z',
      ended_at: '2025-02-09T10:33:00Z',
      sentiment: 'NEUTRAL',
      sentiment_score: 0.12,
      ai_score: 65,
      key_points: ['Interested but timing uncertain', 'Currently employed', 'Open to hearing more'],
      questions_asked: 5,
      questions_answered: 4,
      next_steps: 'Send detailed job description via email',
      follow_up_required: true,
      interview_recommended: false,
      cost_credits: 5,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-08T15:00:00Z',
      updated_at: '2025-02-09T10:33:00Z',
    },
    {
      id: 'call-3',
      candidate_id: 'cand-3',
      candidate_name: 'Emily Rodriguez',
      candidate_phone: '+1-555-0789',
      job_id: 'job-3',
      job_title: 'UX Designer',
      type: 'OUTBOUND',
      purpose: 'SCREENING',
      status: 'SCHEDULED',
      ai_voice: 'shimmer',
      ai_language: 'en-US',
      ai_instructions: 'Assess design experience and portfolio',
      phone_number: '+1-555-0789',
      duration_seconds: 0,
      scheduled_at: '2025-02-12T15:00:00Z',
      questions_asked: 0,
      questions_answered: 0,
      follow_up_required: false,
      interview_recommended: false,
      cost_credits: 10,
      created_by: 'user-2',
      created_by_name: 'Jane Doe',
      created_at: '2025-02-10T09:00:00Z',
      updated_at: '2025-02-10T09:00:00Z',
    },
    {
      id: 'call-4',
      candidate_id: 'cand-4',
      candidate_name: 'David Kim',
      candidate_phone: '+1-555-1111',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      type: 'OUTBOUND',
      purpose: 'SCREENING',
      status: 'FAILED',
      ai_voice: 'alloy',
      ai_language: 'en-US',
      ai_instructions: 'Screen for technical skills',
      phone_number: '+1-555-1111',
      duration_seconds: 0,
      started_at: '2025-02-09T16:00:00Z',
      error_message: 'Number unreachable',
      follow_up_required: true,
      interview_recommended: false,
      cost_credits: 0,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-09T15:45:00Z',
      updated_at: '2025-02-09T16:00:15Z',
    },
  ];

  const statusColors = {
    SCHEDULED: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    IN_PROGRESS: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
    COMPLETED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    FAILED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
    CANCELLED: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30',
    NO_ANSWER: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30',
  };

  const sentimentColors = {
    POSITIVE: 'text-success-600',
    NEUTRAL: 'text-gray-600',
    NEGATIVE: 'text-danger-600',
    MIXED: 'text-warning-600',
  };

  const filteredCalls = calls.filter((call) => {
    if (searchQuery && !call.candidate_name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && call.status !== statusFilter) {
      return false;
    }
    if (purposeFilter !== 'all' && call.purpose !== purposeFilter) {
      return false;
    }
    return true;
  });

  // Stats
  const stats = {
    totalCalls: calls.length,
    completed: calls.filter((c) => c.status === 'COMPLETED').length,
    avgScore: Math.round(
      calls.filter((c) => c.ai_score).reduce((sum, c) => sum + (c.ai_score || 0), 0) /
        calls.filter((c) => c.ai_score).length
    ),
    recommended: calls.filter((c) => c.interview_recommended).length,
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">AI Calls</h1>
              <p className="text-sm text-muted-foreground mt-1">
                AI-powered phone screening and candidate outreach
              </p>
            </div>
            <CanAccess permission={Permission.CALL_INITIATE}>
              <button
                onClick={() => navigate('/calls/schedule')}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Schedule Call
              </button>
            </CanAccess>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by candidate name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
              <option value="NO_ANSWER">No Answer</option>
            </select>

            <select
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Purposes</option>
              <option value="SCREENING">Screening</option>
              <option value="SOURCING">Sourcing</option>
              <option value="INTERVIEW">Interview</option>
              <option value="FOLLOW_UP">Follow-up</option>
              <option value="OFFER">Offer</option>
            </select>

            <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors">
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-[1800px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Calls</span>
              <Phone className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold">{stats.totalCalls}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Completed</span>
              <CheckCircle className="h-5 w-5 text-success-600" />
            </div>
            <p className="text-3xl font-bold">{stats.completed}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg AI Score</span>
              <Award className="h-5 w-5 text-warning-600" />
            </div>
            <p className="text-3xl font-bold">{stats.avgScore}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Recommended</span>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold">{stats.recommended}</p>
          </div>
        </div>

        {/* Calls List */}
        <div className="space-y-4">
          {filteredCalls.map((call) => (
            <div
              key={call.id}
              className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(`/calls/${call.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-500 to-blue-500 flex items-center justify-center text-white font-semibold text-lg">
                    {call.candidate_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">{call.candidate_name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[call.status]}`}>
                        {call.status.replace('_', ' ')}
                      </span>
                      {call.sentiment && (
                        <span className={`text-xs font-medium ${sentimentColors[call.sentiment]}`}>
                          {call.sentiment}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{call.purpose}</span>
                      <span>•</span>
                      <span>{call.job_title}</span>
                      {call.duration_seconds > 0 && (
                        <>
                          <span>•</span>
                          <span>{formatDuration(call.duration_seconds)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {call.ai_score && (
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-1">
                      <Award className="h-4 w-4 text-warning-500" />
                      <span className="text-lg font-bold">{call.ai_score}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">AI Score</p>
                  </div>
                )}
              </div>

              {/* Key Points */}
              {call.key_points && call.key_points.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Key Points:</p>
                  <div className="flex flex-wrap gap-2">
                    {call.key_points.map((point, idx) => (
                      <span key={idx} className="px-2 py-1 bg-accent rounded text-xs">
                        {point}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions & Info */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-4 text-sm">
                  {call.interview_recommended && (
                    <span className="flex items-center gap-1 text-success-600">
                      <CheckCircle className="h-4 w-4" />
                      Recommended
                    </span>
                  )}
                  {call.follow_up_required && (
                    <span className="flex items-center gap-1 text-warning-600">
                      <AlertCircle className="h-4 w-4" />
                      Follow-up needed
                    </span>
                  )}
                  {call.next_steps && (
                    <span className="text-muted-foreground">Next: {call.next_steps}</span>
                  )}
                </div>

                {call.status === 'COMPLETED' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Play recording audio
                        if (call.recording_url) {
                          window.open(call.recording_url, '_blank');
                        }
                      }}
                      className="p-2 hover:bg-accent rounded-lg transition-colors"
                      title="Play recording"
                    >
                      <PlayCircle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Navigate to call detail to view transcript
                        navigate(`/calls/${call.id}`);
                      }}
                      className="p-2 hover:bg-accent rounded-lg transition-colors"
                      title="View transcript"
                    >
                      <FileText className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {call.status === 'SCHEDULED' && (
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {new Date(call.scheduled_at!).toLocaleString()}
                  </span>
                )}

                {call.status === 'FAILED' && call.error_message && (
                  <span className="text-sm text-danger-600">{call.error_message}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredCalls.length === 0 && (
          <div className="text-center py-12 bg-card border rounded-lg">
            <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No AI calls found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Schedule your first AI call to screen candidates automatically
            </p>
            <CanAccess permission={Permission.CALL_INITIATE}>
              <button
                onClick={() => navigate('/calls/schedule')}
                className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Schedule AI Call
              </button>
            </CanAccess>
          </div>
        )}
      </div>
    </div>
  );
};

export default AICalls;

