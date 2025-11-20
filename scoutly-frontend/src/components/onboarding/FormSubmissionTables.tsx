import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import onboardingService, { type OnboardingFormSubmission } from '@/services/onboardingService';
import type { JobCandidateSummary } from '@/types';
import { Eye, Mail, Send, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface FormSubmissionTablesProps {
  submittedCandidates: JobCandidateSummary[];
  pendingCandidates: JobCandidateSummary[];
  formSubmissionStatus: Record<string, 'SUBMITTED' | 'PENDING'>;
  formUrl: string;
  jobId: string;
  onResendLink?: (candidateId: string) => void;
  onViewForm?: (candidateId: string) => void;
  onSendReminder?: (candidateIds: string[]) => void;
}

export const FormSubmissionTables: React.FC<FormSubmissionTablesProps> = ({
  submittedCandidates,
  pendingCandidates,
  formSubmissionStatus,
  formUrl,
  jobId,
  onResendLink,
  onViewForm,
  onSendReminder,
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: submissions = [] } = useQuery({
    queryKey: ['onboarding-submissions', jobId],
    queryFn: () => onboardingService.getSubmissions(jobId),
    enabled: Boolean(jobId),
  });

  const resendMutation = useMutation({
    mutationFn: async (candidateId: string) => {
      await onboardingService.sendOnboardingEmail(jobId, {
        candidateIds: [candidateId],
        formUrl,
        message: 'Please complete your onboarding form.',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-submissions', jobId] });
      toast({ title: 'Link resent successfully' });
      if (onResendLink) {
        // Call with first pending candidate ID for now
        if (pendingCandidates.length > 0) {
          onResendLink(pendingCandidates[0].id);
        }
      }
    },
    onError: () => {
      toast({ title: 'Failed to resend link', variant: 'destructive' });
    },
  });

  const reminderMutation = useMutation({
    mutationFn: async (candidateIds: string[]) => {
      await onboardingService.sendOnboardingEmail(jobId, {
        candidateIds,
        formUrl,
        message: 'This is a reminder to complete your onboarding form.',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-submissions', jobId] });
      toast({ title: 'Reminders sent successfully' });
      if (onSendReminder) {
        onSendReminder(pendingCandidates.map((c) => c.id));
      }
    },
    onError: () => {
      toast({ title: 'Failed to send reminders', variant: 'destructive' });
    },
  });

  const getSubmissionForCandidate = (candidateId: string) => {
    return submissions.find((s) => s.candidateId === candidateId);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Form Submitted Table */}
      {submittedCandidates.length > 0 && (
        <Card className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Form Submitted ({submittedCandidates.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="pb-2">Candidate</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Submitted</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {submittedCandidates.map((candidate) => {
                  const submission = getSubmissionForCandidate(candidate.id);
                  return (
                    <tr key={candidate.id} className="border-b last:border-0">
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
                        <Badge variant="default" className="bg-green-100 text-green-700">
                          Submitted
                        </Badge>
                      </td>
                      <td className="py-3">
                        {submission?.submittedAt ? (
                          <span className="text-muted-foreground">
                            {formatDistanceToNow(new Date(submission.submittedAt), {
                              addSuffix: true,
                            })}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (onViewForm) {
                              onViewForm(candidate.id);
                            }
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Form
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Form Pending Table */}
      {pendingCandidates.length > 0 && (
        <Card className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Form Pending ({pendingCandidates.length})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                reminderMutation.mutate(pendingCandidates.map((c) => c.id));
              }}
              disabled={reminderMutation.isPending}
            >
              {reminderMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-1" />
                  Send Reminder
                </>
              )}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="pb-2">Candidate</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Sent</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingCandidates.map((candidate) => {
                  const submission = getSubmissionForCandidate(candidate.id);
                  return (
                    <tr key={candidate.id} className="border-b last:border-0">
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
                        <Badge variant="outline" className="bg-amber-100 text-amber-700">
                          Pending
                        </Badge>
                      </td>
                      <td className="py-3">
                        {submission?.createdAt ? (
                          <span className="text-muted-foreground">
                            {formatDistanceToNow(new Date(submission.createdAt), {
                              addSuffix: true,
                            })}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            resendMutation.mutate(candidate.id);
                          }}
                          disabled={resendMutation.isPending}
                        >
                          {resendMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Mail className="h-4 w-4 mr-1" />
                              Resend Link
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {submittedCandidates.length === 0 && pendingCandidates.length === 0 && (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            <p>No form submissions yet.</p>
            <p className="text-sm mt-2">Send onboarding emails to candidates to get started.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

