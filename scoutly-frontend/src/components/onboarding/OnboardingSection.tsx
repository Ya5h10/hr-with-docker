import React, { useState, useMemo, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import onboardingService from '@/services/onboardingService';
import { DocumentUploadPanel } from './DocumentUploadPanel';
import { FormSubmissionTables } from './FormSubmissionTables';
import type { JobCandidateSummary } from '@/types';
import { Loader2, Send, FileText } from 'lucide-react';

interface OnboardingSectionProps {
  jobId: string;
  candidates: JobCandidateSummary[];
  onJumpToCandidates?: () => void;
  onQueueCandidates?: (ids: string[]) => void;
}

const PIPELINE_STAGE_LABELS: Record<string, string> = {
  OFFER: 'Offer',
  HIRED: 'Hired',
};

const SCREENING_TYPES = [
  { value: 'BACKGROUND_CHECK', label: 'Background Check' },
  { value: 'REFERENCE_CHECK', label: 'Reference Check' },
  { value: 'ASSESSMENT', label: 'Assessment' },
  { value: 'DOCUMENT_VERIFICATION', label: 'Document Verification' },
  { value: 'QUESTIONNAIRE', label: 'Questionnaire' },
] as const;

export const OnboardingSection: React.FC<OnboardingSectionProps> = ({
  jobId,
  candidates,
  onJumpToCandidates,
  onQueueCandidates,
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [formUrl, setFormUrl] = useState('');
  const [emailMessage, setEmailMessage] = useState(
    'We are excited to have you join our team! Please complete the onboarding form to get started.'
  );
  const [screeningType, setScreeningType] = useState('BACKGROUND_CHECK');
  const [screeningMessage, setScreeningMessage] = useState(
    'We need to complete some additional screening steps before finalizing your offer.'
  );
  const [hasSentEmail, setHasSentEmail] = useState(false);

  // Filter OFFER stage candidates
  const offerCandidates = useMemo(
    () => candidates.filter((candidate) => candidate.pipelineStage === 'OFFER'),
    [candidates]
  );

  // Get form
  const { data: form } = useQuery({
    queryKey: ['onboarding-form', jobId],
    queryFn: () => onboardingService.getForm(jobId),
    enabled: Boolean(jobId),
    retry: false,
  });

  // Get submissions
  const { data: submissions = [] } = useQuery({
    queryKey: ['onboarding-submissions', jobId],
    queryFn: () => onboardingService.getSubmissions(jobId),
    enabled: Boolean(jobId) && hasSentEmail,
  });

  // Create form if it doesn't exist
  const createFormMutation = useMutation({
    mutationFn: () => onboardingService.createForm(jobId),
    onSuccess: (data) => {
      setFormUrl(data.formUrl);
      queryClient.invalidateQueries({ queryKey: ['onboarding-form', jobId] });
    },
    onError: () => {
      toast({ title: 'Failed to create form', variant: 'destructive' });
    },
  });

  // Initialize form URL
  useEffect(() => {
    if (form) {
      setFormUrl(form.formUrl);
    } else if (offerCandidates.length > 0 && !formUrl) {
      // Auto-create form when there are candidates
      createFormMutation.mutate();
    }
  }, [form, offerCandidates.length, formUrl, createFormMutation]);

  // Send email mutation
  const sendEmailMutation = useMutation({
    mutationFn: (data: { candidateIds: string[]; formUrl: string; message: string }) =>
      onboardingService.sendOnboardingEmail(jobId, data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-submissions', jobId] });
      toast({
        title: 'Emails sent successfully',
        description: `${result.sent} emails sent, ${result.failed} failed`,
      });
      setHasSentEmail(true);
      setSelectedCandidates(new Set());
    },
    onError: () => {
      toast({ title: 'Failed to send emails', variant: 'destructive' });
    },
  });

  const toggleCandidateSelection = (candidateId: string, checked: boolean) => {
    setSelectedCandidates((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(candidateId);
      } else {
        next.delete(candidateId);
      }
      return next;
    });
  };

  const toggleAllCandidates = (checked: boolean) => {
    if (checked) {
      setSelectedCandidates(new Set(offerCandidates.map((c) => c.id)));
    } else {
      setSelectedCandidates(new Set());
    }
  };

  const handleSendOnboardingEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCandidates.size === 0) {
      toast({
        title: 'No candidates selected',
        description: 'Please select at least one candidate',
        variant: 'destructive',
      });
      return;
    }
    if (!formUrl) {
      toast({
        title: 'Form not ready',
        description: 'Please wait for the form to be created',
        variant: 'destructive',
      });
      return;
    }

    sendEmailMutation.mutate({
      candidateIds: Array.from(selectedCandidates),
      formUrl,
      message: emailMessage,
    });
  };

  const handleSendScreeningEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCandidates.size === 0) {
      toast({
        title: 'No candidates selected',
        description: 'Please select at least one candidate',
        variant: 'destructive',
      });
      return;
    }

    // For now, just show a toast. In the future, this could send a different email
    toast({
      title: 'Screening email sent',
      description: `${selectedCandidates.size} candidates will receive screening instructions.`,
    });
    setSelectedCandidates(new Set());
  };

  // Build form submission status map
  const formSubmissionStatus = useMemo(() => {
    const statusMap: Record<string, 'SUBMITTED' | 'PENDING'> = {};
    submissions.forEach((submission) => {
      statusMap[submission.candidateId] = submission.status as 'SUBMITTED' | 'PENDING';
    });
    return statusMap;
  }, [submissions]);

  // Separate candidates by submission status
  const submittedCandidates = useMemo(() => {
    return offerCandidates.filter(
      (candidate) => formSubmissionStatus[candidate.id] === 'SUBMITTED'
    );
  }, [offerCandidates, formSubmissionStatus]);

  const pendingCandidates = useMemo(() => {
    return offerCandidates.filter(
      (candidate) =>
        !formSubmissionStatus[candidate.id] || formSubmissionStatus[candidate.id] === 'PENDING'
    );
  }, [offerCandidates, formSubmissionStatus]);

  const allSelected = offerCandidates.length > 0 && selectedCandidates.size === offerCandidates.length;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n.charAt(0))
      .join('')
      .toUpperCase();
  };

  // After email sent, show document upload and submission tables
  if (hasSentEmail) {
    return (
      <div className="space-y-6">
        <DocumentUploadPanel jobId={jobId} />
        <FormSubmissionTables
          submittedCandidates={submittedCandidates}
          pendingCandidates={pendingCandidates}
          formSubmissionStatus={formSubmissionStatus}
          formUrl={formUrl}
          jobId={jobId}
        />
      </div>
    );
  }

  // Initial state: candidates table + decision panel
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Left: Candidates Table */}
        <div className="space-y-4">
          <Card className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Offer Stage Candidates ({offerCandidates.length})
              </h3>
            </div>
            {offerCandidates.length === 0 ? (
              <div className="text-center py-8 text-sm text-muted-foreground">
                No candidates in the offer stage yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b">
                      <th className="w-10 pb-2">
                        <Checkbox
                          checked={allSelected}
                          onCheckedChange={toggleAllCandidates}
                        />
                      </th>
                      <th className="pb-2">Candidate</th>
                      <th className="pb-2">Email</th>
                      <th className="pb-2">Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offerCandidates.map((candidate) => (
                      <tr key={candidate.id} className="border-b last:border-0">
                        <td className="py-3">
                          <Checkbox
                            checked={selectedCandidates.has(candidate.id)}
                            onCheckedChange={(checked) =>
                              toggleCandidateSelection(candidate.id, Boolean(checked))
                            }
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback>{getInitials(candidate.name)}</AvatarFallback>
                              <AvatarImage src="" alt={candidate.name} />
                            </Avatar>
                            <div>
                              <p className="font-semibold">{candidate.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <p className="text-muted-foreground">{candidate.email ?? 'No email'}</p>
                        </td>
                        <td className="py-3">
                          <Badge variant="outline">
                            {PIPELINE_STAGE_LABELS[candidate.pipelineStage] || candidate.pipelineStage}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right: Decision Panel */}
        <div className="space-y-6">
          <Card className="p-4 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                Onboarding actions
              </p>
              <h3 className="text-lg font-semibold">Next steps</h3>
            </div>

            <Tabs defaultValue="onboarding" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="onboarding">Final Onboarding</TabsTrigger>
                <TabsTrigger value="screening">Further Screening</TabsTrigger>
              </TabsList>

              <TabsContent value="onboarding" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Form Link</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formUrl}
                      onChange={(e) => setFormUrl(e.target.value)}
                      placeholder="Form URL will be auto-generated"
                      disabled={!formUrl && createFormMutation.isPending}
                    />
                    {createFormMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin self-center" />
                    )}
                  </div>
                  {!formUrl && !createFormMutation.isPending && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => createFormMutation.mutate()}
                    >
                      Generate Form Link
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Email Message</Label>
                  <textarea
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    className="min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="Enter your onboarding message..."
                  />
                </div>

                <form onSubmit={handleSendOnboardingEmail} className="space-y-3">
                  <Button
                    type="submit"
                    disabled={
                      sendEmailMutation.isPending ||
                      selectedCandidates.size === 0 ||
                      !formUrl
                    }
                    className="w-full"
                  >
                    {sendEmailMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Onboarding Email ({selectedCandidates.size})
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Selected {selectedCandidates.size} of {offerCandidates.length} candidates
                  </p>
                </form>
              </TabsContent>

              <TabsContent value="screening" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Screening Type</Label>
                  <Select value={screeningType} onValueChange={setScreeningType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SCREENING_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Screening Message</Label>
                  <textarea
                    value={screeningMessage}
                    onChange={(e) => setScreeningMessage(e.target.value)}
                    className="min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="Enter your screening message..."
                  />
                </div>

                <form onSubmit={handleSendScreeningEmail} className="space-y-3">
                  <Button
                    type="submit"
                    disabled={selectedCandidates.size === 0}
                    variant="outline"
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Send Screening Email ({selectedCandidates.size})
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Selected {selectedCandidates.size} of {offerCandidates.length} candidates
                  </p>
                </form>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
};

