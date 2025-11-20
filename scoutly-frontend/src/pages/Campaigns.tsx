import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Download,
  Play,
  Pause,
  Mail,
  MessageSquare,
  TrendingUp,
  Users,
  Send,
  Eye,
  MoreVertical,
} from 'lucide-react';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import type { Campaign } from '@/types';

const Campaigns: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Mock campaigns data
  const campaigns: Campaign[] = [
    {
      id: 'camp-1',
      name: 'Senior Developer Sourcing - Q1 2025',
      description: 'Outreach to experienced full-stack developers for multiple positions',
      type: 'EMAIL',
      status: 'COMPLETED',
      job_id: 'job-1',
      job_title: 'Senior Full-Stack Developer',
      message: 'Hi {{firstName}}, We have an exciting opportunity...',
      subject: 'Exciting Full-Stack Developer Opportunity at TechCorp',
      personalization_fields: ['firstName', 'currentCompany', 'jobTitle'],
      target_audience: {
        filters: {
          skills: ['React', 'Node.js'],
          experience_min: 5,
        },
      },
      total_recipients: 150,
      schedule_type: 'IMMEDIATE',
      stats: {
        sent: 150,
        delivered: 147,
        opened: 89,
        clicked: 34,
        replied: 12,
        bounced: 3,
        failed: 0,
        unsubscribed: 2,
      },
      settings: {
        track_opens: true,
        track_clicks: true,
        send_from_name: 'John Smith - TechCorp',
        send_from_email: 'john@techcorp.com',
        reply_to_email: 'recruiting@techcorp.com',
      },
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-01-15T10:00:00Z',
      updated_at: '2025-01-20T14:30:00Z',
      started_at: '2025-01-15T11:00:00Z',
      completed_at: '2025-01-18T16:00:00Z',
      estimated_credits: 150,
      credits_used: 150,
    },
    {
      id: 'camp-2',
      name: 'Product Manager Follow-up',
      description: 'Follow-up with interested PM candidates',
      type: 'EMAIL',
      status: 'RUNNING',
      job_id: 'job-2',
      job_title: 'Product Manager',
      message: 'Thanks for your interest...',
      subject: 'Next Steps for Product Manager Role',
      personalization_fields: ['firstName'],
      target_audience: {
        candidate_ids: ['cand-1', 'cand-2', 'cand-3'],
      },
      total_recipients: 45,
      schedule_type: 'IMMEDIATE',
      stats: {
        sent: 32,
        delivered: 31,
        opened: 18,
        clicked: 7,
        replied: 3,
        bounced: 1,
        failed: 0,
        unsubscribed: 0,
      },
      settings: {
        track_opens: true,
        track_clicks: true,
        send_from_name: 'TechCorp Recruiting',
        send_from_email: 'recruiting@techcorp.com',
        reply_to_email: 'recruiting@techcorp.com',
        throttle_rate: 50,
      },
      created_by: 'user-2',
      created_by_name: 'Jane Doe',
      created_at: '2025-02-01T09:00:00Z',
      updated_at: '2025-02-10T11:20:00Z',
      started_at: '2025-02-10T11:20:00Z',
      estimated_credits: 45,
      credits_used: 32,
    },
    {
      id: 'camp-3',
      name: 'UX Designer SMS Outreach',
      description: 'Quick SMS to top UX designer candidates',
      type: 'SMS',
      status: 'SCHEDULED',
      job_id: 'job-3',
      job_title: 'UX Designer',
      message: 'Hi {{firstName}}! We loved your portfolio. Are you open to new opportunities?',
      personalization_fields: ['firstName'],
      target_audience: {
        candidate_ids: ['cand-4', 'cand-5'],
      },
      total_recipients: 25,
      schedule_type: 'SCHEDULED',
      scheduled_at: '2025-02-15T14:00:00Z',
      stats: {
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        replied: 0,
        bounced: 0,
        failed: 0,
        unsubscribed: 0,
      },
      settings: {
        track_opens: false,
        track_clicks: false,
        send_from_name: 'TechCorp',
        send_from_phone: '+1-555-0123',
      },
      created_by: 'user-1',
      created_by_name: 'John Smith',
      created_at: '2025-02-08T15:00:00Z',
      updated_at: '2025-02-08T15:00:00Z',
      estimated_credits: 25,
      credits_used: 0,
    },
  ];

  const statusColors = {
    DRAFT: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30',
    SCHEDULED: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
    RUNNING: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30',
    PAUSED: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30',
    COMPLETED: 'bg-success-100 text-success-600 dark:bg-success-900/30',
    CANCELLED: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30',
  };

  const typeIcons = {
    EMAIL: Mail,
    SMS: MessageSquare,
    LINKEDIN: Users,
    WHATSAPP: MessageSquare,
  };

  const filteredCampaigns = campaigns.filter((campaign) => {
    if (searchQuery && !campaign.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && campaign.status !== statusFilter) {
      return false;
    }
    if (typeFilter !== 'all' && campaign.type !== typeFilter) {
      return false;
    }
    return true;
  });

  // Calculate stats
  const stats = {
    totalCampaigns: campaigns.length,
    activeCampaigns: campaigns.filter((c) => c.status === 'RUNNING' || c.status === 'SCHEDULED')
      .length,
    totalSent: campaigns.reduce((sum, c) => sum + c.stats.sent, 0),
    avgOpenRate:
      campaigns.reduce((sum, c) => {
        const rate = c.stats.sent > 0 ? (c.stats.opened / c.stats.sent) * 100 : 0;
        return sum + rate;
      }, 0) / campaigns.length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Campaigns</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Create and manage outreach campaigns to candidates
              </p>
            </div>
            <CanAccess permission={Permission.CAMPAIGN_CREATE}>
              <button
                onClick={() => navigate('/campaigns/new')}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create Campaign
              </button>
            </CanAccess>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search campaigns..."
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
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="RUNNING">Running</option>
              <option value="PAUSED">Paused</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS</option>
              <option value="LINKEDIN">LinkedIn</option>
              <option value="WHATSAPP">WhatsApp</option>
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
              <span className="text-sm text-muted-foreground">Total Campaigns</span>
              <TrendingUp className="h-5 w-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold">{stats.totalCampaigns}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Active Campaigns</span>
              <Play className="h-5 w-5 text-success-600" />
            </div>
            <p className="text-3xl font-bold">{stats.activeCampaigns}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Messages Sent</span>
              <Send className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold">{stats.totalSent}</p>
          </div>
          <div className="bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg Open Rate</span>
              <Eye className="h-5 w-5 text-warning-600" />
            </div>
            <p className="text-3xl font-bold">{stats.avgOpenRate.toFixed(1)}%</p>
          </div>
        </div>

        {/* Campaigns List */}
        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => {
            const TypeIcon = typeIcons[campaign.type];
            const openRate =
              campaign.stats.sent > 0
                ? ((campaign.stats.opened / campaign.stats.sent) * 100).toFixed(1)
                : 0;
            const replyRate =
              campaign.stats.sent > 0
                ? ((campaign.stats.replied / campaign.stats.sent) * 100).toFixed(1)
                : 0;

            return (
              <div
                key={campaign.id}
                className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/campaigns/${campaign.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
                      <TypeIcon className="h-6 w-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold">{campaign.name}</h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            statusColors[campaign.status]
                          }`}
                        >
                          {campaign.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{campaign.description}</p>
                      {campaign.job_title && (
                        <p className="text-xs text-primary-600 mt-1">{campaign.job_title}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {campaign.status === 'RUNNING' && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            // In production: await campaignService.pauseCampaign(campaign.id);
                            // toast.success('Campaign paused');
                          } catch (error) {
                            console.error('Error pausing campaign:', error);
                          }
                        }}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <Pause className="h-4 w-4" />
                      </button>
                    )}
                    {campaign.status === 'PAUSED' && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            // In production: await campaignService.resumeCampaign(campaign.id);
                            // toast.success('Campaign resumed');
                          } catch (error) {
                            console.error('Error resuming campaign:', error);
                          }
                        }}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <Play className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Show dropdown menu with more actions
                        // (edit, duplicate, delete, view details, etc.)
                      }}
                      className="p-2 hover:bg-accent rounded-lg transition-colors"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-5 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{campaign.total_recipients}</p>
                    <p className="text-xs text-muted-foreground">Recipients</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success-600">{campaign.stats.sent}</p>
                    <p className="text-xs text-muted-foreground">Sent</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{campaign.stats.opened}</p>
                    <p className="text-xs text-muted-foreground">Opened ({openRate}%)</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-warning-600">{campaign.stats.clicked}</p>
                    <p className="text-xs text-muted-foreground">Clicked</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary-600">{campaign.stats.replied}</p>
                    <p className="text-xs text-muted-foreground">Replied ({replyRate}%)</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t text-xs text-muted-foreground flex items-center justify-between">
                  <span>Created by {campaign.created_by_name}</span>
                  <span>{new Date(campaign.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredCampaigns.length === 0 && (
          <div className="text-center py-12 bg-card border rounded-lg">
            <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">No campaigns found</p>
            <p className="text-sm text-muted-foreground mt-2">
              Create your first campaign to start reaching out to candidates
            </p>
            <CanAccess permission={Permission.CAMPAIGN_CREATE}>
              <button
                onClick={() => navigate('/campaigns/new')}
                className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Create Campaign
              </button>
            </CanAccess>
          </div>
        )}
      </div>
    </div>
  );
};

export default Campaigns;

