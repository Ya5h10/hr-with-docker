import React from 'react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';

const TEAM_MEMBERS = [
  { name: 'John Doe', email: 'john@company.com', role: 'ADMIN' },
  { name: 'Jane Smith', email: 'jane@company.com', role: 'RECRUITER' },
  { name: 'Bob Wilson', email: 'bob@company.com', role: 'TEAM_MEMBER' },
];

const TeamPage: React.FC = () => {
  const { can } = useAuth();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Team</h1>
          <p className="text-sm text-muted-foreground">
            Manage who has access to your consultancy
          </p>
        </div>
        <CanAccess permission={Permission.TEAM_INVITE}>
          <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm">
            Invite Member
          </button>
        </CanAccess>
      </div>

      <CanAccess
        permission={Permission.TEAM_VIEW}
        fallback={
          <div className="text-center py-12 rounded-lg border">
            <p className="text-muted-foreground">You don't have permission to view the team.</p>
          </div>
        }
      >
        <div className="space-y-4">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.email} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <span className="text-primary-600 font-medium">
                    {member.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded">
                  {member.role}
                </span>
                <CanAccess permission={Permission.TEAM_MANAGE}>
                  <button className="text-sm text-muted-foreground hover:text-foreground">
                    Manage
                  </button>
                </CanAccess>
              </div>
            </div>
          ))}
        </div>

        {can(Permission.TEAM_MANAGE) ? (
          <div className="p-4 bg-muted rounded-lg">
            <h3 className="text-sm font-medium mb-1">Pending Invitations</h3>
            <p className="text-xs text-muted-foreground">No pending invites</p>
          </div>
        ) : (
          <div className="p-4 bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg">
            <p className="text-sm text-warning-700 dark:text-warning-300">
              You don't have permission to invite team members. Contact your admin.
            </p>
          </div>
        )}
      </CanAccess>
    </div>
  );
};

export default TeamPage;

