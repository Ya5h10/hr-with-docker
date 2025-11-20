import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Calendar,
  Video,
  Phone,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  List,
  CalendarDays,
  Download,
  Star,
} from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Interview } from '@/types';

type ViewMode = 'list' | 'calendar';

const Interviews: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Mock data
  const interviews: Interview[] = [
    {
      id: 'int-1',
      candidate_id: 'cand-1',
      candidate_name: 'Sarah Johnson',
      candidate_email: 'sarah.j@email.com',
      candidate_phone: '+1-555-0123',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      title: 'Technical Interview - Round 1',
      description: 'System design and coding assessment',
      type: 'TECHNICAL',
      mode: 'VIDEO',
      status: 'SCHEDULED',
      scheduled_at: '2025-02-15T14:00:00Z',
      duration_minutes: 60,
      timezone: 'America/New_York',
      end_time: '2025-02-15T15:00:00Z',
      platform: 'ZOOM',
      meeting_link: 'https://zoom.us/j/123456789',
      meeting_id: '123 456 789',
      interviewers: [
        {
          id: 'int-user-1',
          user_id: 'user-2',
          name: 'Michael Chen',
          email: 'michael@company.com',
          role: 'ADMIN',
          title: 'Senior Engineering Manager',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: false,
        },
        {
          id: 'int-user-2',
          user_id: 'user-3',
          name: 'Emily Davis',
          email: 'emily@company.com',
          role: 'RECRUITER',
          title: 'Tech Recruiter',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: false,
        },
      ],
      organizer_id: 'user-1',
      organizer_name: 'John Smith',
      calendar_synced: true,
      reminders_sent: false,
      reminder_times: ['2025-02-15T13:00:00Z', '2025-02-15T13:45:00Z'],
      has_conflicts: false,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-10T09:00:00Z',
      updated_at: '2025-02-10T09:00:00Z',
    },
    {
      id: 'int-2',
      candidate_id: 'cand-2',
      candidate_name: 'David Kim',
      candidate_email: 'david.k@email.com',
      job_id: 'job-2',
      job_title: 'Product Manager',
      title: 'Behavioral Interview',
      type: 'BEHAVIORAL',
      mode: 'VIDEO',
      status: 'COMPLETED',
      scheduled_at: '2025-02-08T10:00:00Z',
      duration_minutes: 45,
      timezone: 'America/New_York',
      end_time: '2025-02-08T10:45:00Z',
      platform: 'GOOGLE_MEET',
      meeting_link: 'https://meet.google.com/abc-defg-hij',
      interviewers: [
        {
          id: 'int-user-3',
          user_id: 'user-4',
          name: 'Lisa Wang',
          email: 'lisa@company.com',
          role: 'ADMIN',
          title: 'VP of Product',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: true,
          feedback_id: 'fb-1',
        },
      ],
      organizer_id: 'user-1',
      organizer_name: 'John Smith',
      overall_rating: 4.5,
      decision: 'YES',
      next_round: true,
      calendar_synced: true,
      reminders_sent: true,
      reminder_times: [],
      has_conflicts: false,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-05T14:00:00Z',
      updated_at: '2025-02-08T10:45:00Z',
    },
    {
      id: 'int-3',
      candidate_id: 'cand-3',
      candidate_name: 'Emma Wilson',
      candidate_email: 'emma.w@email.com',
      job_id: 'job-3',
      job_title: 'UX Designer',
      title: 'Portfolio Review',
      type: 'PANEL',
      mode: 'IN_PERSON',
      status: 'CONFIRMED',
      scheduled_at: '2025-02-16T13:00:00Z',
      duration_minutes: 90,
      timezone: 'America/New_York',
      end_time: '2025-02-16T14:30:00Z',
      platform: 'IN_PERSON',
      location: 'Main Office, 123 Tech Street',
      room: 'Conference Room B',
      interviewers: [
        {
          id: 'int-user-4',
          user_id: 'user-5',
          name: 'Robert Taylor',
          email: 'robert@company.com',
          role: 'ADMIN',
          title: 'Design Director',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: false,
        },
        {
          id: 'int-user-5',
          user_id: 'user-6',
          name: 'Anna Martinez',
          email: 'anna@company.com',
          role: 'TEAM_MEMBER',
          title: 'Senior UX Designer',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: false,
        },
      ],
      organizer_id: 'user-1',
      organizer_name: 'John Smith',
      calendar_synced: true,
      reminders_sent: false,
      reminder_times: ['2025-02-16T12:00:00Z'],
      has_conflicts: false,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-11T16:00:00Z',
      updated_at: '2025-02-12T10:00:00Z',
    },
    {
      id: 'int-4',
      candidate_id: 'cand-4',
      candidate_name: 'James Brown',
      candidate_email: 'james.b@email.com',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      title: 'Phone Screen',
      type: 'PHONE_SCREEN',
      mode: 'PHONE',
      status: 'NO_SHOW',
      scheduled_at: '2025-02-07T15:00:00Z',
      duration_minutes: 30,
      timezone: 'America/New_York',
      end_time: '2025-02-07T15:30:00Z',
      platform: 'PHONE',
      interviewers: [
        {
          id: 'int-user-6',
          user_id: 'user-1',
          name: 'John Smith',
          email: 'john@company.com',
          role: 'RECRUITER',
          title: 'Senior Recruiter',
          is_available: true,
          accepted: true,
          response_status: 'ACCEPTED',
          has_submitted_feedback: false,
        },
      ],
      organizer_id: 'user-1',
      organizer_name: 'John Smith',
      calendar_synced: false,
      reminders_sent: true,
      reminder_times: [],
      has_conflicts: false,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-06T11:00:00Z',
      updated_at: '2025-02-07T15:30:00Z',
    },
  ];

  const statusColors = {
    SCHEDULED: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    CONFIRMED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    IN_PROGRESS: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
    COMPLETED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    CANCELLED: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30',
    NO_SHOW: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
    RESCHEDULED: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
  };

  const typeIcons = {
    PHONE_SCREEN: Phone,
    VIDEO: Video,
    ONSITE: MapPin,
    TECHNICAL: Calendar,
    BEHAVIORAL: Users,
    PANEL: Users,
    FINAL: Star,
    CULTURE_FIT: Users,
  };

  const filteredInterviews = interviews.filter((interview) => {
    if (searchQuery && !interview.candidate_name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && interview.status !== statusFilter) {
      return false;
    }
    if (typeFilter !== 'all' && interview.type !== typeFilter) {
      return false;
    }
    return true;
  });

  // Stats
  const stats = {
    total: interviews.length,
    upcoming: interviews.filter((i) => i.status === 'SCHEDULED' || i.status === 'CONFIRMED').length,
    completed: interviews.filter((i) => i.status === 'COMPLETED').length,
    avgRating: interviews.filter((i) => i.overall_rating).reduce((sum, i) => sum + (i.overall_rating || 0), 0) / interviews.filter((i) => i.overall_rating).length || 0,
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Interviews</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Schedule and manage candidate interviews
              </p>
            </div>
            <CanAccess permission={Permission.INTERVIEW_SCHEDULE}>
              <button
                onClick={() => navigate('/interviews/schedule')}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Schedule Interview
              </button>
            </CanAccess>
          </div>

          {/* Search, Filters, and View Toggle */}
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
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="NO_SHOW">No Show</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="PHONE_SCREEN">Phone Screen</option>
              <option value="VIDEO">Video</option>
              <option value="TECHNICAL">Technical</option>
              <option value="BEHAVIORAL">Behavioral</option>
              <option value="PANEL">Panel</option>
            </select>

            <div className="flex items-center border rounded-lg">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-accent'} transition-colors rounded-l-lg`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`p-2 ${viewMode === 'calendar' ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-accent'} transition-colors rounded-r-lg`}
              >
                <CalendarDays className="h-4 w-4" />
              </button>
            </div>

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
              <span className="text-sm text-muted-foreground">Total Interviews</span>
              <Calendar className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Upcoming</span>
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold">{stats.upcoming}</p>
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
              <span className="text-sm text-muted-foreground">Avg Rating</span>
              <Star className="h-5 w-5 text-warning-600" />
            </div>
            <p className="text-3xl font-bold">{stats.avgRating.toFixed(1)}</p>
          </div>
        </div>

        {/* Interviews List */}
        {viewMode === 'list' && (
          <div className="space-y-4">
            {filteredInterviews.map((interview) => {
              const TypeIcon = typeIcons[interview.type] || Calendar;
              
              return (
                <div
                  key={interview.id}
                  className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/interviews/${interview.id}`)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-500 to-blue-500 flex items-center justify-center text-white font-semibold text-lg">
                        {interview.candidate_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold">{interview.candidate_name}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[interview.status]}`}>
                            {interview.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <TypeIcon className="h-4 w-4" />
                            {interview.type.replace('_', ' ')}
                          </span>
                          <span>•</span>
                          <span>{interview.job_title}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {interview.duration_minutes} min
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-medium">{formatDateTime(interview.scheduled_at)}</p>
                      {interview.overall_rating && (
                        <div className="flex items-center gap-1 justify-end mt-1">
                          <Star className="h-4 w-4 text-warning-500 fill-warning-500" />
                          <span className="text-sm font-semibold">{interview.overall_rating}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interview Details */}
                  <div className="flex items-center gap-6 mb-4 text-sm">
                    {interview.mode === 'VIDEO' && interview.meeting_link && (
                      <span className="flex items-center gap-1 text-primary-600">
                        <Video className="h-4 w-4" />
                        {interview.platform}
                      </span>
                    )}
                    {interview.mode === 'IN_PERSON' && interview.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {interview.room}
                      </span>
                    )}
                    {interview.mode === 'PHONE' && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        Phone Call
                      </span>
                    )}
                  </div>

                  {/* Interviewers */}
                  <div className="flex items-center gap-2 pt-4 border-t">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div className="flex items-center gap-2">
                      {interview.interviewers.map((interviewer) => (
                        <div
                          key={interviewer.id}
                          className="flex items-center gap-2 px-2 py-1 bg-accent rounded text-sm"
                        >
                          {interviewer.avatar ? (
                            <img
                              src={interviewer.avatar}
                              alt={interviewer.name}
                              className="h-5 w-5 rounded-full"
                            />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs">
                              {interviewer.name.charAt(0)}
                            </div>
                          )}
                          <span>{interviewer.name}</span>
                          {interviewer.has_submitted_feedback && (
                            <CheckCircle className="h-4 w-4 text-success-600" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Decision */}
                  {interview.decision && (
                    <div className="mt-4 pt-4 border-t">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                        interview.decision === 'STRONG_YES' || interview.decision === 'YES'
                          ? 'bg-success-100 text-success-700 dark:bg-success-900/30'
                          : interview.decision === 'MAYBE'
                          ? 'bg-warning-100 text-warning-700 dark:bg-warning-900/30'
                          : 'bg-danger-100 text-danger-700 dark:bg-danger-900/30'
                      }`}>
                        {interview.decision.replace('_', ' ')}
                        {interview.next_round && ' → Next Round'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Calendar View Placeholder */}
        {viewMode === 'calendar' && (
          <div className="bg-card border rounded-lg p-12 text-center">
            <CalendarDays className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Calendar View</h3>
            <p className="text-muted-foreground">
              Visual calendar with interviews would be displayed here
            </p>
          </div>
        )}

        {/* Empty State */}
        {filteredInterviews.length === 0 && (
          <div className="text-center py-12 bg-card border rounded-lg">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No interviews found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Schedule your first interview to get started
            </p>
            <CanAccess permission={Permission.INTERVIEW_SCHEDULE}>
              <button
                onClick={() => navigate('/interviews/schedule')}
                className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Schedule Interview
              </button>
            </CanAccess>
          </div>
        )}
      </div>
    </div>
  );
};

export default Interviews;

