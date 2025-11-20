import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MessageSquare,
  Check,
  X,
  Clock,
  Eye,
  MousePointerClick,
  Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const CampaignDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data - replace with real API call
  const campaign = {
    id: id,
    name: 'Senior React Developer Outreach',
    type: 'EMAIL',
    status: 'COMPLETED',
    subject: 'Exciting Opportunity at TechCorp',
    content: `Hi {{first_name}},

I came across your profile and was impressed by your experience with React and Node.js. We have an exciting opportunity at TechCorp that I think would be a great fit for you.

Would you be interested in learning more?

Best regards,
{{recruiter_name}}`,
    createdAt: '2025-11-10T10:00:00Z',
    startedAt: '2025-11-10T10:05:00Z',
    completedAt: '2025-11-10T10:30:00Z',
    recipients: [
      {
        id: '1',
        candidate: { id: '1', name: 'John Doe', email: 'john@example.com' },
        status: 'OPENED',
        openCount: 2,
        clickCount: 1,
        sentAt: '2025-11-10T10:05:00Z',
        deliveredAt: '2025-11-10T10:05:10Z',
        openedAt: '2025-11-10T10:15:00Z',
      },
      {
        id: '2',
        candidate: { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
        status: 'CLICKED',
        openCount: 3,
        clickCount: 2,
        sentAt: '2025-11-10T10:05:00Z',
        deliveredAt: '2025-11-10T10:05:12Z',
        openedAt: '2025-11-10T10:20:00Z',
      },
      {
        id: '3',
        candidate: { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
        status: 'DELIVERED',
        openCount: 0,
        clickCount: 0,
        sentAt: '2025-11-10T10:05:00Z',
        deliveredAt: '2025-11-10T10:05:15Z',
      },
      {
        id: '4',
        candidate: { id: '4', name: 'Alice Williams', email: 'alice@example.com' },
        status: 'REPLIED',
        openCount: 1,
        clickCount: 1,
        sentAt: '2025-11-10T10:05:00Z',
        deliveredAt: '2025-11-10T10:05:08Z',
        openedAt: '2025-11-10T10:18:00Z',
      },
    ],
  };

  const stats = {
    total: campaign.recipients.length,
    sent: campaign.recipients.filter((r) => r.status !== 'PENDING').length,
    delivered: campaign.recipients.filter((r) =>
      ['DELIVERED', 'OPENED', 'CLICKED', 'REPLIED'].includes(r.status)
    ).length,
    opened: campaign.recipients.filter((r) =>
      ['OPENED', 'CLICKED', 'REPLIED'].includes(r.status)
    ).length,
    clicked: campaign.recipients.filter((r) => ['CLICKED', 'REPLIED'].includes(r.status)).length,
    replied: campaign.recipients.filter((r) => r.status === 'REPLIED').length,
    failed: campaign.recipients.filter((r) => ['BOUNCED', 'FAILED'].includes(r.status)).length,
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: any }> = {
      PENDING: { variant: 'secondary', icon: Clock },
      SENT: { variant: 'default', icon: Send },
      DELIVERED: { variant: 'default', icon: Check },
      OPENED: { variant: 'default', icon: Eye },
      CLICKED: { variant: 'default', icon: MousePointerClick },
      REPLIED: { variant: 'default', icon: MessageSquare },
      BOUNCED: { variant: 'destructive', icon: X },
      FAILED: { variant: 'destructive', icon: X },
    };

    const config = variants[status] || variants.PENDING;
    const Icon = config?.icon;

    return (
      <Badge variant={config?.variant ?? 'default'} className="flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />}
        {status}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate('/campaigns')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Campaigns
          </Button>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
              <div className="flex items-center gap-4 mt-2">
                <Badge>{campaign.type}</Badge>
                <Badge
                  variant={
                    campaign.status === 'COMPLETED'
                      ? 'default'
                      : campaign.status === 'RUNNING'
                      ? 'default'
                      : 'secondary'
                  }
                >
                  {campaign.status}
                </Badge>
                <span className="text-sm text-gray-600">
                  Created {new Date(campaign.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline">Duplicate</Button>
              <Button variant="outline">Edit</Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
          <Card className="p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.sent}</div>
            <div className="text-sm text-gray-600">Sent</div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
            <div className="text-sm text-gray-600">Delivered</div>
            <div className="text-xs text-gray-500">
              {((stats.delivered / stats.total) * 100).toFixed(1)}%
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-purple-600">{stats.opened}</div>
            <div className="text-sm text-gray-600">Opened</div>
            <div className="text-xs text-gray-500">
              {((stats.opened / stats.delivered) * 100).toFixed(1)}%
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-indigo-600">{stats.clicked}</div>
            <div className="text-sm text-gray-600">Clicked</div>
            <div className="text-xs text-gray-500">
              {((stats.clicked / stats.opened) * 100).toFixed(1)}%
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-emerald-600">{stats.replied}</div>
            <div className="text-sm text-gray-600">Replied</div>
            <div className="text-xs text-gray-500">
              {((stats.replied / stats.delivered) * 100).toFixed(1)}%
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </Card>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="p-6">
              <Tabs defaultValue="recipients">
                <TabsList>
                  <TabsTrigger value="recipients">
                    Recipients ({campaign.recipients.length})
                  </TabsTrigger>
                  <TabsTrigger value="content">Message Content</TabsTrigger>
                </TabsList>

                <TabsContent value="recipients" className="mt-4">
                  <div className="space-y-2">
                    {campaign.recipients.map((recipient) => (
                      <div
                        key={recipient.id}
                        className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{recipient.candidate.name}</h3>
                            <p className="text-sm text-gray-600">{recipient.candidate.email}</p>
                          </div>
                          {getStatusBadge(recipient.status)}
                        </div>
                        
                        <div className="flex gap-4 text-sm text-gray-600">
                          {recipient.sentAt && (
                            <div>
                              <Send className="w-3 h-3 inline mr-1" />
                              Sent: {new Date(recipient.sentAt).toLocaleString()}
                            </div>
                          )}
                          {recipient.openCount > 0 && (
                            <div>
                              <Eye className="w-3 h-3 inline mr-1" />
                              Opens: {recipient.openCount}
                            </div>
                          )}
                          {recipient.clickCount > 0 && (
                            <div>
                              <MousePointerClick className="w-3 h-3 inline mr-1" />
                              Clicks: {recipient.clickCount}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="content" className="mt-4">
                  <div className="space-y-4">
                    {campaign.type === 'EMAIL' && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Subject</label>
                        <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                          {campaign.subject}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700">Message</label>
                      <div className="mt-1 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                        {campaign.content}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Timeline */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Timeline</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <div className="font-medium text-sm">Created</div>
                    <div className="text-xs text-gray-600">
                      {new Date(campaign.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                {campaign.startedAt && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium text-sm">Started</div>
                      <div className="text-xs text-gray-600">
                        {new Date(campaign.startedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}
                {campaign.completedAt && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div>
                      <div className="font-medium text-sm">Completed</div>
                      <div className="text-xs text-gray-600">
                        {new Date(campaign.completedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Performance */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Performance</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Delivery Rate</span>
                    <span className="font-medium">
                      {((stats.delivered / stats.total) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(stats.delivered / stats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Open Rate</span>
                    <span className="font-medium">
                      {((stats.opened / stats.delivered) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${(stats.opened / stats.delivered) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Click Rate</span>
                    <span className="font-medium">
                      {((stats.clicked / stats.opened) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: `${(stats.clicked / stats.opened) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Reply Rate</span>
                    <span className="font-medium">
                      {((stats.replied / stats.delivered) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-600 h-2 rounded-full"
                      style={{ width: `${(stats.replied / stats.delivered) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;

