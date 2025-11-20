import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Download,
  User,
  MapPin,
  Briefcase,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
} from 'lucide-react';
import type { ShortlistedCandidate } from '@/types';

const ClientShortlist: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [jobFilter, setJobFilter] = useState<string>('all');

  // Mock data
  const candidates: ShortlistedCandidate[] = [
    {
      id: 'sl-1',
      candidate_id: 'cand-1',
      job_id: 'job-1',
      candidate: {
        id: 'cand-1',
        name: 'Sarah Johnson',
        email: 'sarah.j@email.com',
        phone: '+1 (555) 123-4567',
        current_role: 'Senior Software Engineer',
        current_company: 'TechCorp Inc',
        location: 'San Francisco, CA',
        avatar_url: undefined,
        resume_url: '/resumes/sarah-j.pdf',
        linkedin_url: 'https://linkedin.com/in/sarahj',
        match_score: 92,
        experience_years: 7,
      },
      shortlisted_at: '2025-02-08T10:00:00Z',
      shortlisted_by: 'John Smith',
      recruiter_notes: 'Excellent technical skills, great cultural fit',
      status: 'NEW',
    },
    {
      id: 'sl-2',
      candidate_id: 'cand-2',
      job_id: 'job-1',
      candidate: {
        id: 'cand-2',
        name: 'Michael Chen',
        email: 'michael.chen@email.com',
        current_role: 'Full-Stack Developer',
        current_company: 'StartupXYZ',
        location: 'Austin, TX',
        match_score: 88,
        experience_years: 5,
      },
      shortlisted_at: '2025-02-07T14:30:00Z',
      shortlisted_by: 'John Smith',
      recruiter_notes: 'Strong backend experience, ready to start immediately',
      status: 'REVIEWED',
      interview_scheduled: {
        date: '2025-02-15',
        time: '14:00',
        type: 'Technical Interview',
        meeting_link: 'https://meet.google.com/abc-defg-hij',
      },
    },
    {
      id: 'sl-3',
      candidate_id: 'cand-3',
      job_id: 'job-2',
      candidate: {
        id: 'cand-3',
        name: 'Emily Rodriguez',
        email: 'emily.r@email.com',
        current_role: 'Product Lead',
        current_company: 'InnovateCo',
        location: 'New York, NY',
        match_score: 95,
        experience_years: 6,
      },
      shortlisted_at: '2025-02-06T09:15:00Z',
      shortlisted_by: 'Jane Doe',
      recruiter_notes: 'Outstanding product vision, strong leadership',
      status: 'APPROVED',
    },
  ];

  const statusColors = {
    NEW: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    REVIEWED: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30',
    INTERVIEW_SCHEDULED: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
    INTERVIEWED: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30',
    APPROVED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    REJECTED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
  };

  const filteredCandidates = candidates.filter((item) => {
    if (
      searchQuery &&
      !item.candidate.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }
    if (jobFilter !== 'all' && item.job_id !== jobFilter) {
      return false;
    }
    return true;
  });

  const handleExport = () => {
    // Export shortlist as CSV
    const headers = ['Name', 'Current Role', 'Match Score', 'Status', 'Date Shared'];
    const data = filteredCandidates.map(c => [
      c.candidate.name,
      c.candidate.current_role || '',
      `${c.candidate.match_score}%`,
      c.status,
      c.shortlisted_at
    ]);
    
    const csvContent = [headers, ...data].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shortlist_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Shortlisted Candidates</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Review and provide feedback on recommended candidates
              </p>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search candidates..."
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
              <option value="NEW">New</option>
              <option value="REVIEWED">Reviewed</option>
              <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
              <option value="INTERVIEWED">Interviewed</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Jobs</option>
              <option value="job-1">Senior Full-Stack Developer</option>
              <option value="job-2">Product Manager</option>
              <option value="job-3">UX Designer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Candidates Grid */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCandidates.map((item) => (
            <div
              key={item.id}
              className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(`/client-portal/candidates/${item.candidate_id}`)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-500 to-blue-500 flex items-center justify-center text-white font-semibold text-lg">
                    {item.candidate.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{item.candidate.name}</h3>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star className="h-3 w-3 fill-warning-500 text-warning-500" />
                      <span className="text-sm font-medium text-warning-600">
                        {item.candidate.match_score}% Match
                      </span>
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    statusColors[item.status]
                  }`}
                >
                  {item.status.replace('_', ' ')}
                </span>
              </div>

              {/* Current Role */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {item.candidate.current_role}
                    {item.candidate.current_company && ` at ${item.candidate.current_company}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{item.candidate.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {item.candidate.experience_years} years experience
                  </span>
                </div>
              </div>

              {/* Recruiter Notes */}
              {item.recruiter_notes && (
                <div className="bg-accent rounded-lg p-3 mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Recruiter Notes</p>
                  <p className="text-sm">{item.recruiter_notes}</p>
                </div>
              )}

              {/* Interview Info */}
              {item.interview_scheduled && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-blue-600 mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">Interview Scheduled</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.interview_scheduled.date).toLocaleDateString()} at{' '}
                    {item.interview_scheduled.time}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.interview_scheduled.type}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                {item.status === 'NEW' || item.status === 'REVIEWED' ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/client-portal/feedback/${item.candidate_id}`);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Submit Feedback
                    </button>
                  </>
                ) : item.status === 'APPROVED' ? (
                  <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-success-100 dark:bg-success-900/30 text-success-600 rounded-lg text-sm font-medium">
                    <CheckCircle className="h-4 w-4" />
                    Approved
                  </div>
                ) : item.status === 'REJECTED' ? (
                  <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-danger-100 dark:bg-danger-900/30 text-danger-600 rounded-lg text-sm font-medium">
                    <XCircle className="h-4 w-4" />
                    Rejected
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-accent text-muted-foreground rounded-lg text-sm">
                    <Clock className="h-4 w-4" />
                    In Progress
                  </div>
                )}
              </div>

              {/* Shortlisted Info */}
              <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                Shortlisted by {item.shortlisted_by} on{' '}
                {new Date(item.shortlisted_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredCandidates.length === 0 && (
          <div className="text-center py-12">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No candidates found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientShortlist;

