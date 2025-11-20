import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Mail,
  MessageSquare,
  Send,
  Inbox,
  Star,
  Archive,
  Clock,
  XCircle,
  Eye,
  Download,
  Paperclip,
  Calendar,
  User,
} from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Message } from '@/types';

type ViewMode = 'inbox' | 'sent' | 'drafts' | 'scheduled' | 'archived';

const Communications: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [_selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  // Mock data - Messages
  const messages: Message[] = [
    {
      id: 'msg-1',
      type: 'EMAIL',
      direction: 'INBOUND',
      status: 'DELIVERED',
      from_name: 'Sarah Johnson',
      from_email: 'sarah.j@email.com',
      to_name: 'John Smith',
      to_email: 'john@company.com',
      to_candidate_id: 'cand-1',
      subject: 'Re: Senior Full-Stack Developer Position',
      body: 'Thank you for reaching out! I\'m very interested in this opportunity and would love to learn more about the role and your company. When would be a good time to schedule a call?',
      thread_id: 'thread-1',
      reply_count: 3,
      open_count: 1,
      click_count: 0,
      sent_at: '2025-02-10T14:30:00Z',
      delivered_at: '2025-02-10T14:30:05Z',
      read_at: '2025-02-10T14:35:00Z',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-10T14:30:00Z',
      updated_at: '2025-02-10T14:35:00Z',
      is_starred: false,
      is_archived: false,
      is_spam: false,
    },
    {
      id: 'msg-2',
      type: 'EMAIL',
      direction: 'OUTBOUND',
      status: 'SENT',
      from_name: 'John Smith',
      from_email: 'john@company.com',
      from_user_id: 'user-1',
      to_candidate_id: 'cand-2',
      to_name: 'Michael Chen',
      to_email: 'michael.c@email.com',
      subject: 'Product Manager Opportunity at TechCorp',
      body: 'Hi Michael,\n\nI came across your profile and was impressed by your experience in product management. We have an exciting opportunity for a Product Manager role that I think would be a great fit for your background.\n\nWould you be open to a brief call to discuss?\n\nBest regards,\nJohn',
      thread_id: 'thread-2',
      reply_count: 0,
      open_count: 2,
      click_count: 1,
      sent_at: '2025-02-09T10:00:00Z',
      delivered_at: '2025-02-09T10:00:03Z',
      opened_at: '2025-02-09T11:15:00Z',
      job_id: 'job-2',
      job_title: 'Product Manager',
      template_id: 'tmpl-1',
      template_name: 'Initial Outreach',
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-09T10:00:00Z',
      updated_at: '2025-02-09T11:15:00Z',
      is_starred: false,
      is_archived: false,
      is_spam: false,
    },
    {
      id: 'msg-3',
      type: 'SMS',
      direction: 'OUTBOUND',
      status: 'DELIVERED',
      from_name: 'John Smith',
      from_phone: '+1-555-9999',
      from_user_id: 'user-1',
      to_candidate_id: 'cand-3',
      to_name: 'Emma Wilson',
      to_phone: '+1-555-0789',
      subject: undefined,
      body: 'Hi Emma, this is John from TechCorp. Just a quick reminder about your interview tomorrow at 2 PM. Looking forward to meeting you! Reply STOP to opt out.',
      thread_id: 'thread-3',
      reply_count: 1,
      open_count: 1,
      click_count: 0,
      sent_at: '2025-02-11T09:00:00Z',
      delivered_at: '2025-02-11T09:00:02Z',
      read_at: '2025-02-11T09:05:00Z',
      job_id: 'job-3',
      job_title: 'UX Designer',
      sms_segments: 1,
      sms_cost: 0.01,
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-11T09:00:00Z',
      updated_at: '2025-02-11T09:05:00Z',
      is_starred: false,
      is_archived: false,
      is_spam: false,
    },
    {
      id: 'msg-4',
      type: 'EMAIL',
      direction: 'OUTBOUND',
      status: 'SCHEDULED',
      from_name: 'John Smith',
      from_email: 'john@company.com',
      from_user_id: 'user-1',
      to_candidate_id: 'cand-4',
      to_name: 'David Kim',
      to_email: 'david.k@email.com',
      subject: 'Follow-up: Software Engineer Position',
      body: 'Hi David,\n\nI wanted to follow up on our conversation last week about the Software Engineer position. Are you still interested in moving forward?\n\nLet me know if you have any questions!\n\nBest,\nJohn',
      thread_id: 'thread-4',
      reply_count: 0,
      open_count: 0,
      click_count: 0,
      scheduled_at: '2025-02-13T10:00:00Z',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-11T16:00:00Z',
      updated_at: '2025-02-11T16:00:00Z',
      is_starred: false,
      is_archived: false,
      is_spam: false,
    },
    {
      id: 'msg-5',
      type: 'EMAIL',
      direction: 'OUTBOUND',
      status: 'FAILED',
      from_name: 'John Smith',
      from_email: 'john@company.com',
      from_user_id: 'user-1',
      to_candidate_id: 'cand-5',
      to_name: 'Lisa Anderson',
      to_email: 'lisa.invalid@email.com',
      subject: 'Backend Engineer Opportunity',
      body: 'Hi Lisa, We have an exciting opportunity...',
      thread_id: 'thread-5',
      reply_count: 0,
      open_count: 0,
      click_count: 0,
      sent_at: '2025-02-08T15:00:00Z',
      failed_at: '2025-02-08T15:00:10Z',
      error_message: 'Email address does not exist',
      bounce_reason: 'Invalid email address',
      job_id: 'job-4',
      job_title: 'Backend Engineer',
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-08T15:00:00Z',
      updated_at: '2025-02-08T15:00:10Z',
      is_starred: false,
      is_archived: false,
      is_spam: false,
    },
  ];

  const statusColors = {
    DRAFT: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30',
    SCHEDULED: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    SENDING: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
    SENT: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    DELIVERED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    READ: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30',
    FAILED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
    BOUNCED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
  };

  const typeIcons = {
    EMAIL: Mail,
    SMS: MessageSquare,
    WHATSAPP: MessageSquare,
  };

  const filteredMessages = messages.filter((msg) => {
    // View mode filter
    if (viewMode === 'inbox' && msg.direction !== 'INBOUND') return false;
    if (viewMode === 'sent' && msg.direction !== 'OUTBOUND') return false;
    if (viewMode === 'drafts' && msg.status !== 'DRAFT') return false;
    if (viewMode === 'scheduled' && msg.status !== 'SCHEDULED') return false;
    if (viewMode === 'archived' && !msg.is_archived) return false;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (
        !msg.to_name.toLowerCase().includes(query) &&
        !msg.from_name.toLowerCase().includes(query) &&
        !(msg.subject?.toLowerCase().includes(query)) &&
        !msg.body.toLowerCase().includes(query)
      ) {
        return false;
      }
    }

    // Type filter
    if (typeFilter !== 'all' && msg.type !== typeFilter) return false;

    // Status filter
    if (statusFilter !== 'all' && msg.status !== statusFilter) return false;

    return true;
  });

  // Stats
  const stats = {
    total: messages.length,
    inbox: messages.filter((m) => m.direction === 'INBOUND').length,
    sent: messages.filter((m) => m.direction === 'OUTBOUND' && m.status === 'SENT').length,
    scheduled: messages.filter((m) => m.status === 'SCHEDULED').length,
    failed: messages.filter((m) => m.status === 'FAILED').length,
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Communications</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage all your candidate communications in one place
              </p>
            </div>
            <CanAccess permission={Permission.COMMUNICATION_SEND}>
              <button
                onClick={() => navigate('/communications/compose')}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Compose
              </button>
            </CanAccess>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="SENT">Sent</option>
              <option value="DELIVERED">Delivered</option>
              <option value="READ">Read</option>
              <option value="FAILED">Failed</option>
            </select>

            <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors">
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-3">
            <div className="bg-card border rounded-lg p-4 space-y-2">
              <button
                onClick={() => setViewMode('inbox')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  viewMode === 'inbox'
                    ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                    : 'hover:bg-accent'
                }`}
              >
                <Inbox className="h-5 w-5" />
                <span className="flex-1 text-left font-medium">Inbox</span>
                {stats.inbox > 0 && (
                  <span className="px-2 py-1 bg-primary-600 text-white text-xs rounded-full">
                    {stats.inbox}
                  </span>
                )}
              </button>

              <button
                onClick={() => setViewMode('sent')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  viewMode === 'sent'
                    ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                    : 'hover:bg-accent'
                }`}
              >
                <Send className="h-5 w-5" />
                <span className="flex-1 text-left font-medium">Sent</span>
                <span className="text-sm text-muted-foreground">{stats.sent}</span>
              </button>

              <button
                onClick={() => setViewMode('drafts')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  viewMode === 'drafts'
                    ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                    : 'hover:bg-accent'
                }`}
              >
                <Mail className="h-5 w-5" />
                <span className="flex-1 text-left font-medium">Drafts</span>
              </button>

              <button
                onClick={() => setViewMode('scheduled')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  viewMode === 'scheduled'
                    ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                    : 'hover:bg-accent'
                }`}
              >
                <Clock className="h-5 w-5" />
                <span className="flex-1 text-left font-medium">Scheduled</span>
                {stats.scheduled > 0 && (
                  <span className="text-sm text-muted-foreground">{stats.scheduled}</span>
                )}
              </button>

              <button
                onClick={() => setViewMode('archived')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  viewMode === 'archived'
                    ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                    : 'hover:bg-accent'
                }`}
              >
                <Archive className="h-5 w-5" />
                <span className="flex-1 text-left font-medium">Archived</span>
              </button>

              <div className="pt-4 border-t mt-4">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors">
                  <Star className="h-5 w-5" />
                  <span className="flex-1 text-left font-medium">Starred</span>
                </button>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-card border rounded-lg p-4 mt-4">
              <h3 className="font-semibold mb-3">Quick Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Messages</span>
                  <span className="font-medium">{stats.total}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Failed</span>
                  <span className="font-medium text-danger-600">{stats.failed}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages List */}
          <div className="col-span-9">
            <div className="bg-card border rounded-lg">
              {/* Messages */}
              <div className="divide-y">
                {filteredMessages.map((message) => {
                  const TypeIcon = typeIcons[message.type] || Mail;
                  const isUnread = message.direction === 'INBOUND' && !message.read_at;
                  
                  return (
                    <div
                      key={message.id}
                      className={`p-4 hover:bg-accent cursor-pointer transition-colors ${
                        isUnread ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                      }`}
                      onClick={() => setSelectedMessage(message)}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          message.direction === 'INBOUND'
                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                            : 'bg-primary-100 text-primary-600 dark:bg-primary-900/30'
                        }`}>
                          {message.direction === 'INBOUND'
                            ? message.from_name.charAt(0)
                            : message.to_name.charAt(0)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <TypeIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <span className={`font-medium truncate ${isUnread ? 'font-bold' : ''}`}>
                              {message.direction === 'INBOUND' ? message.from_name : message.to_name}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[message.status]}`}>
                              {message.status}
                            </span>
                            {message.is_starred && (
                              <Star className="h-4 w-4 text-warning-500 fill-warning-500 flex-shrink-0" />
                            )}
                          </div>

                          {message.subject && (
                            <p className={`text-sm mb-1 truncate ${isUnread ? 'font-semibold' : 'font-medium'}`}>
                              {message.subject}
                            </p>
                          )}

                          <p className="text-sm text-muted-foreground truncate">{message.body}</p>

                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            {message.job_title && (
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {message.job_title}
                              </span>
                            )}
                            {message.attachments && message.attachments.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Paperclip className="h-3 w-3" />
                                {message.attachments.length}
                              </span>
                            )}
                            {message.open_count > 0 && (
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {message.open_count}
                              </span>
                            )}
                            {message.reply_count > 0 && (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                {message.reply_count}
                              </span>
                            )}
                            {message.scheduled_at && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDateTime(message.scheduled_at)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right text-sm text-muted-foreground flex-shrink-0">
                          <p>{formatDateTime(message.sent_at || message.created_at)}</p>
                          {message.status === 'FAILED' && (
                            <span className="flex items-center gap-1 text-danger-600 mt-1">
                              <XCircle className="h-4 w-4" />
                              Failed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Empty State */}
              {filteredMessages.length === 0 && (
                <div className="text-center py-12">
                  <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">No messages found</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Try adjusting your filters or compose a new message
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Communications;

