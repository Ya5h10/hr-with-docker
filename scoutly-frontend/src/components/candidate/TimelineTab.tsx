import React from 'react';
import { Mail, Phone, Calendar, FileText, TrendingUp, UserPlus, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface TimelineTabProps {
  candidateId: string;
}

export const TimelineTab: React.FC<TimelineTabProps> = ({ candidateId: _candidateId }) => {
  // Mock activity data
  const activities = [
    {
      id: '1',
      type: 'stage_change',
      title: 'Stage Changed',
      description: 'Moved to Screening from New',
      user_name: 'John Recruiter',
      user_avatar: 'https://i.pravatar.cc/150?img=12',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      type: 'email_sent',
      title: 'Email Sent',
      description: 'Sent initial outreach email',
      user_name: 'Sarah Admin',
      user_avatar: 'https://i.pravatar.cc/150?img=5',
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      type: 'call_made',
      title: 'AI Call Completed',
      description: 'Candidate answered, interested in role',
      user_name: 'System',
      created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      type: 'note_added',
      title: 'Note Added',
      description: 'Great communication skills, technical knowledge is solid',
      user_name: 'John Recruiter',
      user_avatar: 'https://i.pravatar.cc/150?img=12',
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '5',
      type: 'interview_scheduled',
      title: 'Interview Scheduled',
      description: 'Technical interview scheduled for Nov 15, 2:00 PM',
      user_name: 'Sarah Admin',
      user_avatar: 'https://i.pravatar.cc/150?img=5',
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '6',
      type: 'score_updated',
      title: 'Match Score Updated',
      description: 'Score increased from 85% to 92%',
      user_name: 'System',
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '7',
      type: 'document_uploaded',
      title: 'Resume Uploaded',
      description: 'Updated resume uploaded',
      user_name: 'Candidate',
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'stage_change':
        return <TrendingUp className="h-4 w-4" />;
      case 'email_sent':
        return <Mail className="h-4 w-4" />;
      case 'call_made':
        return <Phone className="h-4 w-4" />;
      case 'interview_scheduled':
        return <Calendar className="h-4 w-4" />;
      case 'document_uploaded':
        return <FileText className="h-4 w-4" />;
      case 'note_added':
        return <FileText className="h-4 w-4" />;
      case 'score_updated':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <UserPlus className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'stage_change':
        return 'bg-primary-100 dark:bg-primary-900/20 text-primary-600';
      case 'email_sent':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-600';
      case 'call_made':
        return 'bg-purple-100 dark:bg-purple-900/20 text-purple-600';
      case 'interview_scheduled':
        return 'bg-success-100 dark:bg-success-900/20 text-success-600';
      case 'score_updated':
        return 'bg-warning-100 dark:bg-warning-900/20 text-warning-600';
      default:
        return 'bg-accent text-foreground';
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

        <div className="space-y-6">
          {activities.map((activity) => (
            <div key={activity.id} className="relative pl-14">
              {/* Icon */}
              <div className={`absolute left-0 top-1 h-12 w-12 rounded-full flex items-center justify-center ${getActivityColor(activity.type)}`}>
                {getActivityIcon(activity.type)}
              </div>

              {/* Content */}
              <div className="bg-card border rounded-lg p-4">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold">{activity.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {activity.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </div>
                </div>

                {/* User info */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                  {activity.user_avatar ? (
                    <img
                      src={activity.user_avatar}
                      alt={activity.user_name}
                      className="h-6 w-6 rounded-full"
                    />
                  ) : (
                    <div className="h-6 w-6 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                      <span className="text-xs font-medium text-primary-600">
                        {activity.user_name[0]}
                      </span>
                    </div>
                  )}
                  <span className="text-sm text-muted-foreground">{activity.user_name}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

