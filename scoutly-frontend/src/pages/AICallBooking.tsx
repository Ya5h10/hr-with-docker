import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import aiCallSchedulingService, { type AICallSchedulingDetails } from '@/services/aiCallSchedulingService';
import { AlertCircle, Calendar, Check, Clock, Loader2 } from 'lucide-react';

const formatDateTime = (value: string | Date) => {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const AICallBookingPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<'book' | 'reschedule'>('book');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai-call-scheduling', token],
    queryFn: () => aiCallSchedulingService.getSchedulingDetails(token!),
    enabled: Boolean(token),
    retry: false,
  });

  const bookMutation = useMutation({
    mutationFn: (slotId: string) => aiCallSchedulingService.bookSlot(token!, slotId),
    onSuccess: () => {
      toast({
        title: pendingAction === 'reschedule' ? 'Call rescheduled!' : 'Call scheduled!',
        description: 'You will receive a confirmation email shortly.',
      });
      refetch();
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.error ||
        'Failed to book slot. Please try again.';
      toast({
        title: 'Booking failed',
        description: errorMessage,
        variant: 'destructive',
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Skeleton className="w-full max-w-2xl h-96 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    const errorData = (error as any)?.response?.data;
    const isExpired = errorData?.expired === true;
    const statusCode = (error as any)?.response?.status;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-lg w-full p-6 text-center space-y-4">
          {isExpired ? (
            <>
              <AlertCircle className="h-12 w-12 mx-auto text-amber-500" />
              <p className="text-lg font-semibold">Scheduling link expired</p>
              <p className="text-sm text-muted-foreground">
                This link has expired. Please contact your recruiter to request a new scheduling link.
              </p>
            </>
          ) : statusCode === 404 ? (
            <>
              <AlertCircle className="h-12 w-12 mx-auto text-red-500" />
              <p className="text-lg font-semibold">Link not found</p>
              <p className="text-sm text-muted-foreground">
                This scheduling link is invalid or has been deactivated.
              </p>
            </>
          ) : (
            <>
              <AlertCircle className="h-12 w-12 mx-auto text-red-500" />
              <p className="text-lg font-semibold">Unable to load scheduling</p>
              <p className="text-sm text-muted-foreground">
                {errorData?.error || 'An error occurred. Please try again later.'}
              </p>
            </>
          )}
        </Card>
      </div>
    );
  }

  const schedulingData = data as AICallSchedulingDetails;
  const isBooked = Boolean(schedulingData.bookedSlotId);
  const expiresAt = new Date(schedulingData.expiresAt);
  const isExpiringSoon = expiresAt.getTime() - Date.now() < 24 * 60 * 60 * 1000; // Less than 24 hours

  const handleBookSlot = (slotId: string) => {
    if (isBooked && slotId === schedulingData.bookedSlotId) {
      toast({
        title: 'Already booked',
        description: 'This slot is already your confirmed booking.',
      });
      return;
    }

    setSelectedSlotId(slotId);
    setPendingAction(isBooked ? 'reschedule' : 'book');
    bookMutation.mutate(slotId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="p-6 space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                AI Screening Call
              </p>
              <h1 className="text-2xl font-semibold">{schedulingData.job.title}</h1>
              <p className="text-sm text-muted-foreground">
                Hello {schedulingData.candidate.name}, please select a time slot for your AI screening call.
              </p>
            </div>
            {isBooked && (
              <Badge variant="default" className="bg-green-100 text-green-700">
                <Check className="h-3 w-3 mr-1" />
                Scheduled
              </Badge>
            )}
          </div>

          {isExpiringSoon && !isBooked && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <p className="text-sm text-amber-800">
                This link expires {formatDistanceToNow(expiresAt, { addSuffix: true })}.
              </p>
            </div>
          )}
        </Card>

        {schedulingData.slots.length === 0 ? (
          <Card className="p-6 text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-semibold mb-2">No available slots</p>
            <p className="text-sm text-muted-foreground">
              All available time slots have been booked. Please contact your recruiter for more options.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {schedulingData.slots.map((slot) => {
              const isCurrentlyBooked = slot.id === schedulingData.bookedSlotId;
              const isPast = new Date(slot.end) < new Date();
              const isUnavailable = !slot.isAvailable && !isCurrentlyBooked;

              return (
                <Card
                  key={slot.id}
                  className={`p-4 flex flex-wrap items-center justify-between gap-4 ${
                    isCurrentlyBooked ? 'border-green-500 bg-green-50' : ''
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{formatDateTime(slot.start)}</p>
                        <p className="text-sm text-muted-foreground">
                          Duration: {Math.round(
                            (new Date(slot.end).getTime() - new Date(slot.start).getTime()) / 60000
                          )}{' '}
                          minutes
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCurrentlyBooked && (
                      <Badge variant="default" className="bg-green-100 text-green-700">
                        <Check className="h-3 w-3 mr-1" />
                        Your Booking
                      </Badge>
                    )}
                    {isPast && (
                      <Badge variant="outline" className="text-muted-foreground">
                        Past
                      </Badge>
                    )}
                    {isUnavailable && (
                      <Badge variant="outline" className="text-muted-foreground">
                        Unavailable
                      </Badge>
                    )}
                    <Button
                      size="sm"
                      variant={isCurrentlyBooked ? 'outline' : 'default'}
                      disabled={
                        isPast || isUnavailable || bookMutation.isPending || isCurrentlyBooked
                      }
                      onClick={() => handleBookSlot(slot.id)}
                    >
                      {bookMutation.isPending && selectedSlotId === slot.id ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          Booking...
                        </>
                      ) : isCurrentlyBooked ? (
                        'Current Slot'
                      ) : isBooked ? (
                        'Reschedule to This Slot'
                      ) : (
                        'Book This Slot'
                      )}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Need to reschedule?</p>
              <p>
                You can change your booking at any time before the call. If you need assistance,
                contact {schedulingData.job.createdBy.name} at {schedulingData.job.createdBy.email}.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AICallBookingPage;

