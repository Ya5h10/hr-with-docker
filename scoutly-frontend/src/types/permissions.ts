export enum Permission {
  // Candidate Permissions
  CANDIDATE_VIEW = 'candidate:view',
  CANDIDATE_CREATE = 'candidate:create',
  CANDIDATE_EDIT = 'candidate:edit',
  CANDIDATE_DELETE = 'candidate:delete',
  CANDIDATE_STAGE_UPDATE = 'candidate:stage_update',
  CANDIDATE_EXPORT = 'candidate:export',
  
  // Job Permissions
  JOB_VIEW = 'job:view',
  JOB_CREATE = 'job:create',
  JOB_EDIT = 'job:edit',
  JOB_DELETE = 'job:delete',
  JOB_PUBLISH = 'job:publish',
  
  // Campaign Permissions
  CAMPAIGN_VIEW = 'campaign:view',
  CAMPAIGN_CREATE = 'campaign:create',
  CAMPAIGN_EDIT = 'campaign:edit',
  CAMPAIGN_DELETE = 'campaign:delete',
  CAMPAIGN_LAUNCH = 'campaign:launch',
  
  // Interview Permissions
  INTERVIEW_VIEW = 'interview:view',
  INTERVIEW_SCHEDULE = 'interview:schedule',
  INTERVIEW_RESCHEDULE = 'interview:reschedule',
  INTERVIEW_CANCEL = 'interview:cancel',
  INTERVIEW_FEEDBACK = 'interview:feedback',
  
  // Communication Permissions
  COMMUNICATION_VIEW = 'communication:view',
  COMMUNICATION_SEND = 'communication:send',
  COMMUNICATION_TEMPLATE_MANAGE = 'communication:template_manage',
  
  // AI Call Permissions
  CALL_VIEW = 'call:view',
  CALL_INITIATE = 'call:initiate',
  CALL_TRANSCRIPT_VIEW = 'call:transcript_view',
  
  // Analytics Permissions
  ANALYTICS_VIEW = 'analytics:view',
  ANALYTICS_EXPORT = 'analytics:export',
  
  // Credit Permissions
  CREDIT_VIEW = 'credit:view',
  CREDIT_PURCHASE = 'credit:purchase',
  CREDIT_MANAGE = 'credit:manage',
  
  // Team Permissions
  TEAM_VIEW = 'team:view',
  TEAM_INVITE = 'team:invite',
  TEAM_MANAGE = 'team:manage',
  TEAM_REMOVE = 'team:remove',
  
  // Settings Permissions
  SETTINGS_VIEW = 'settings:view',
  SETTINGS_EDIT = 'settings:edit',
  SETTINGS_BILLING = 'settings:billing',
  SETTINGS_INTEGRATIONS = 'settings:integrations',
  
  // Client Portal Permissions (for CLIENT role)
  CLIENT_VIEW_SHORTLIST = 'client:view_shortlist',
  CLIENT_SUBMIT_FEEDBACK = 'client:submit_feedback',
  CLIENT_VIEW_REPORTS = 'client:view_reports',
  
  // System Admin Permissions
  SYSTEM_ADMIN = 'system:admin',
  CONSULTANCY_MANAGE = 'consultancy:manage',
}

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  SUPER_ADMIN: [
    Permission.SYSTEM_ADMIN,
    Permission.CONSULTANCY_MANAGE,
    // Has all permissions
    ...Object.values(Permission),
  ],
  
  ADMIN: [
    // Candidate permissions
    Permission.CANDIDATE_VIEW,
    Permission.CANDIDATE_CREATE,
    Permission.CANDIDATE_EDIT,
    Permission.CANDIDATE_DELETE,
    Permission.CANDIDATE_STAGE_UPDATE,
    Permission.CANDIDATE_EXPORT,
    
    // Job permissions
    Permission.JOB_VIEW,
    Permission.JOB_CREATE,
    Permission.JOB_EDIT,
    Permission.JOB_DELETE,
    Permission.JOB_PUBLISH,
    
    // Campaign permissions
    Permission.CAMPAIGN_VIEW,
    Permission.CAMPAIGN_CREATE,
    Permission.CAMPAIGN_EDIT,
    Permission.CAMPAIGN_DELETE,
    Permission.CAMPAIGN_LAUNCH,
    
    // Interview permissions
    Permission.INTERVIEW_VIEW,
    Permission.INTERVIEW_SCHEDULE,
    Permission.INTERVIEW_RESCHEDULE,
    Permission.INTERVIEW_CANCEL,
    Permission.INTERVIEW_FEEDBACK,
    
    // Communication permissions
    Permission.COMMUNICATION_VIEW,
    Permission.COMMUNICATION_SEND,
    Permission.COMMUNICATION_TEMPLATE_MANAGE,
    
    // AI Call permissions
    Permission.CALL_VIEW,
    Permission.CALL_INITIATE,
    Permission.CALL_TRANSCRIPT_VIEW,
    
    // Analytics permissions
    Permission.ANALYTICS_VIEW,
    Permission.ANALYTICS_EXPORT,
    
    // Credit permissions
    Permission.CREDIT_VIEW,
    Permission.CREDIT_PURCHASE,
    Permission.CREDIT_MANAGE,
    
    // Team permissions
    Permission.TEAM_VIEW,
    Permission.TEAM_INVITE,
    Permission.TEAM_MANAGE,
    Permission.TEAM_REMOVE,
    
    // Settings permissions
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_EDIT,
    Permission.SETTINGS_BILLING,
    Permission.SETTINGS_INTEGRATIONS,
  ],
  
  CONSULTANCY_ADMIN: [
    // Candidate permissions
    Permission.CANDIDATE_VIEW,
    Permission.CANDIDATE_CREATE,
    Permission.CANDIDATE_EDIT,
    Permission.CANDIDATE_DELETE,
    Permission.CANDIDATE_STAGE_UPDATE,
    Permission.CANDIDATE_EXPORT,
    
    // Job permissions
    Permission.JOB_VIEW,
    Permission.JOB_CREATE,
    Permission.JOB_EDIT,
    Permission.JOB_DELETE,
    Permission.JOB_PUBLISH,
    
    // Campaign permissions
    Permission.CAMPAIGN_VIEW,
    Permission.CAMPAIGN_CREATE,
    Permission.CAMPAIGN_EDIT,
    Permission.CAMPAIGN_DELETE,
    Permission.CAMPAIGN_LAUNCH,
    
    // Interview permissions
    Permission.INTERVIEW_VIEW,
    Permission.INTERVIEW_SCHEDULE,
    Permission.INTERVIEW_RESCHEDULE,
    Permission.INTERVIEW_CANCEL,
    Permission.INTERVIEW_FEEDBACK,
    
    // Communication permissions
    Permission.COMMUNICATION_VIEW,
    Permission.COMMUNICATION_SEND,
    Permission.COMMUNICATION_TEMPLATE_MANAGE,
    
    // AI Call permissions
    Permission.CALL_VIEW,
    Permission.CALL_INITIATE,
    Permission.CALL_TRANSCRIPT_VIEW,
    
    // Analytics permissions
    Permission.ANALYTICS_VIEW,
    Permission.ANALYTICS_EXPORT,
    
    // Credit permissions
    Permission.CREDIT_VIEW,
    Permission.CREDIT_PURCHASE,
    Permission.CREDIT_MANAGE,
    
    // Team permissions
    Permission.TEAM_VIEW,
    Permission.TEAM_INVITE,
    Permission.TEAM_MANAGE,
    Permission.TEAM_REMOVE,
    
    // Settings permissions
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_EDIT,
    Permission.SETTINGS_BILLING,
    Permission.SETTINGS_INTEGRATIONS,
  ],
  
  CONSULTANCY_RECRUITER: [
    // Candidate permissions
    Permission.CANDIDATE_VIEW,
    Permission.CANDIDATE_CREATE,
    Permission.CANDIDATE_EDIT,
    Permission.CANDIDATE_STAGE_UPDATE,
    Permission.CANDIDATE_EXPORT,
    
    // Job permissions
    Permission.JOB_VIEW,
    Permission.JOB_CREATE,
    Permission.JOB_EDIT,
    
    // Campaign permissions
    Permission.CAMPAIGN_VIEW,
    Permission.CAMPAIGN_CREATE,
    Permission.CAMPAIGN_EDIT,
    Permission.CAMPAIGN_LAUNCH,
    
    // Interview permissions
    Permission.INTERVIEW_VIEW,
    Permission.INTERVIEW_SCHEDULE,
    Permission.INTERVIEW_RESCHEDULE,
    Permission.INTERVIEW_FEEDBACK,
    
    // Communication permissions
    Permission.COMMUNICATION_VIEW,
    Permission.COMMUNICATION_SEND,
    
    // AI Call permissions
    Permission.CALL_VIEW,
    Permission.CALL_INITIATE,
    Permission.CALL_TRANSCRIPT_VIEW,
    
    // Analytics permissions
    Permission.ANALYTICS_VIEW,
    
    // Credit permissions
    Permission.CREDIT_VIEW,
    
    // Team permissions
    Permission.TEAM_VIEW,
    
    // Settings permissions
    Permission.SETTINGS_VIEW,
  ],
  
  CONSULTANCY_VIEWER: [
    // Candidate permissions
    Permission.CANDIDATE_VIEW,
    Permission.CANDIDATE_EDIT,
    Permission.CANDIDATE_STAGE_UPDATE,
    
    // Job permissions
    Permission.JOB_VIEW,
    
    // Interview permissions
    Permission.INTERVIEW_VIEW,
    Permission.INTERVIEW_SCHEDULE,
    Permission.INTERVIEW_FEEDBACK,
    
    // Communication permissions
    Permission.COMMUNICATION_VIEW,
    Permission.COMMUNICATION_SEND,
    
    // Team permissions
    Permission.TEAM_VIEW,
    
    // Settings permissions
    Permission.SETTINGS_VIEW,
  ],
  
  CLIENT_ADMIN: [
    // Client portal admin permissions
    Permission.CLIENT_VIEW_SHORTLIST,
    Permission.CLIENT_SUBMIT_FEEDBACK,
    Permission.CLIENT_VIEW_REPORTS,
    Permission.INTERVIEW_VIEW,
    Permission.INTERVIEW_SCHEDULE,
    Permission.TEAM_VIEW,
    Permission.TEAM_INVITE,
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_EDIT,
  ],
  
  CLIENT_INTERVIEWER: [
    // Client portal interviewer permissions
    Permission.CLIENT_VIEW_SHORTLIST,
    Permission.CLIENT_SUBMIT_FEEDBACK,
    Permission.CLIENT_VIEW_REPORTS,
    Permission.SETTINGS_VIEW,
  ],
};

