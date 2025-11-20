import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, Send, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/api';

const campaignSchema = z.object({
  name: z.string().min(3, 'Campaign name must be at least 3 characters'),
  type: z.enum(['EMAIL', 'SMS', 'LINKEDIN', 'WHATSAPP']),
  subject: z.string().optional(),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  jobId: z.string().optional(),
  scheduledAt: z.string().optional(),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

const CampaignForm: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [campaignType, setCampaignType] = useState<'EMAIL' | 'SMS' | 'LINKEDIN' | 'WHATSAPP'>('EMAIL');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      type: 'EMAIL',
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: (data: CampaignFormData & { candidateIds: string[] }) =>
      api.post('/campaigns', data),
    onSuccess: () => {
      toast({
        title: 'Campaign Created',
        description: 'Your campaign has been created successfully.',
      });
      navigate('/campaigns');
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create campaign. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: CampaignFormData) => {
    if (selectedCandidates.length === 0) {
      toast({
        title: 'No Recipients',
        description: 'Please select at least one candidate.',
        variant: 'destructive',
      });
      return;
    }

    createCampaignMutation.mutate({
      ...data,
      candidateIds: selectedCandidates,
    });
  };

  // Mock candidates for selection
  const mockCandidates = [
    { id: '1', name: 'John Doe', email: 'john@example.com', phone: '+1234567890' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com', phone: '+1234567892' },
  ];

  const toggleCandidate = (candidateId: string) => {
    setSelectedCandidates((prev) =>
      prev.includes(candidateId)
        ? prev.filter((id) => id !== candidateId)
        : [...prev, candidateId]
    );
  };

  const templateVariables = [
    '{{first_name}}',
    '{{last_name}}',
    '{{company}}',
    '{{job_title}}',
    '{{recruiter_name}}',
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/campaigns')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Campaigns
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Create Campaign</h1>
          <p className="text-gray-600 mt-2">
            Reach out to multiple candidates at once with personalized messages
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Campaign Details */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Campaign Details</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Campaign Name *</Label>
                    <Input
                      id="name"
                      {...register('name')}
                      placeholder="e.g., Senior React Developer Outreach"
                    />
                    {errors.name && (
                      <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>Campaign Type *</Label>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {(['EMAIL', 'SMS', 'LINKEDIN', 'WHATSAPP'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setCampaignType(type);
                            register('type').onChange({ target: { value: type } });
                          }}
                          className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                            campaignType === type
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {campaignType === 'EMAIL' && (
                    <div>
                      <Label htmlFor="subject">Email Subject *</Label>
                      <Input
                        id="subject"
                        {...register('subject')}
                        placeholder="Exciting Opportunity at TechCorp"
                      />
                      {errors.subject && (
                        <p className="text-sm text-red-600 mt-1">{errors.subject.message}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <Label htmlFor="content">Message Content *</Label>
                    <textarea
                      id="content"
                      {...register('content')}
                      rows={10}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Hi {{first_name}},&#10;&#10;I came across your profile and was impressed by your experience..."
                    />
                    {errors.content && (
                      <p className="text-sm text-red-600 mt-1">{errors.content.message}</p>
                    )}
                    
                    {/* Template Variables */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="text-sm text-gray-600">Quick Insert:</span>
                      {templateVariables.map((variable) => (
                        <Badge
                          key={variable}
                          variant="outline"
                          className="cursor-pointer hover:bg-gray-100"
                          onClick={() => {
                            const textarea = document.getElementById('content') as HTMLTextAreaElement;
                            const start = textarea.selectionStart;
                            const end = textarea.selectionEnd;
                            const text = textarea.value;
                            const before = text.substring(0, start);
                            const after = text.substring(end);
                            textarea.value = before + variable + after;
                            textarea.focus();
                            textarea.setSelectionRange(start + variable.length, start + variable.length);
                          }}
                        >
                          {variable}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="scheduledAt">Schedule Send (Optional)</Label>
                    <Input
                      id="scheduledAt"
                      type="datetime-local"
                      {...register('scheduledAt')}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Leave empty to send immediately
                    </p>
                  </div>
                </div>
              </Card>

              {/* Recipients */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Select Recipients ({selectedCandidates.length} selected)
                </h2>

                <div className="space-y-2">
                  {mockCandidates.map((candidate) => (
                    <div
                      key={candidate.id}
                      onClick={() => toggleCandidate(candidate.id)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedCandidates.includes(candidate.id)
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{candidate.name}</h3>
                          <p className="text-sm text-gray-600">
                            {campaignType === 'EMAIL' ? candidate.email : candidate.phone}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedCandidates.includes(candidate.id)}
                          onChange={() => {}}
                          className="w-5 h-5 text-indigo-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Actions */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Actions</h3>
                <div className="space-y-3">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createCampaignMutation.isPending}
                  >
                    {watch('scheduledAt') ? (
                      <>
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule Campaign
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        {createCampaignMutation.isPending ? 'Sending...' : 'Send Now'}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/campaigns')}
                  >
                    Cancel
                  </Button>
                </div>
              </Card>

              {/* Preview */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Preview</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm space-y-2">
                    <div>
                      <span className="font-medium">Type:</span> {campaignType}
                    </div>
                    <div>
                      <span className="font-medium">Recipients:</span> {selectedCandidates.length}
                    </div>
                    {watch('scheduledAt') && (
                      <div>
                        <span className="font-medium">Scheduled:</span>{' '}
                        {new Date(watch('scheduledAt') || '').toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* Tips */}
              <Card className="p-6 bg-indigo-50 border-indigo-200">
                <h3 className="font-semibold text-indigo-900 mb-2">💡 Tips</h3>
                <ul className="text-sm text-indigo-800 space-y-1">
                  <li>• Personalize with template variables</li>
                  <li>• Keep messages concise and clear</li>
                  <li>• Include a clear call-to-action</li>
                  <li>• Test with a small group first</li>
                </ul>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CampaignForm;

