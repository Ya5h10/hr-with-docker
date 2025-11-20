import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import scheduleService from '@/services/scheduleService';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import type { AvailabilitySlot, BookingDetails } from '@/types';

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const BookingPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();

  const bookingQuery = useQuery({
    queryKey: ['booking', token],
    queryFn: () => scheduleService.getBookingDetails(token!),
    enabled: Boolean(token),
  });

  const confirmMutation = useMutation({
    mutationFn: (slotId: string) => scheduleService.confirmBooking(token!, slotId),
    onSuccess: () => {
      toast({ title: 'Booking updated' });
      bookingQuery.refetch();
    },
    onError: () => toast({ title: 'Unable to update booking', variant: 'destructive' }),
  });

  const data = bookingQuery.data as BookingDetails | undefined;

  if (bookingQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="w-[420px] h-[320px] rounded-2xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-lg w-full p-6 text-center space-y-3">
          <p className="text-lg font-semibold">Booking link invalid or expired</p>
          <p className="text-sm text-muted-foreground">
            Reach out to your recruiter to request a new scheduling link.
          </p>
        </Card>
      </div>
    );
  }

  const isConfirmed = Boolean(data.confirmedSlotId);

  const renderSlot = (slot: AvailabilitySlot) => {
    const isCurrent = slot.id === data.confirmedSlotId;
    return (
      <Card key={slot.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-semibold">{formatDateTime(slot.start)}</p>
          <p className="text-sm text-muted-foreground">
            Duration: {Math.round((new Date(slot.end).getTime() - new Date(slot.start).getTime()) / 60000)} minutes
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isCurrent && <Badge variant="secondary">Confirmed</Badge>}
          <Button
            size="sm"
            variant={isCurrent ? 'outline' : 'default'}
            disabled={confirmMutation.isPending && confirmMutation.variables === slot.id}
            onClick={() => confirmMutation.mutate(slot.id)}
          >
            {isCurrent ? 'Change to this slot' : isConfirmed ? 'Reschedule to this slot' : 'Confirm slot'}
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="p-6 space-y-2">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {data.type === 'AI_CALL' ? 'AI Screening Call' : 'Interview'}
          </p>
          <h1 className="text-2xl font-semibold">{data.job.title}</h1>
          <p className="text-sm text-muted-foreground">
            Hello {data.candidate.name}, pick a time that works best for you. You can update this later if needed.
          </p>
        </Card>

        <div className="space-y-3">
          {data.slots.length === 0 && (
            <Card className="p-6 text-center text-muted-foreground">
              No slots are currently available. Please contact your recruiter for assistance.
            </Card>
          )}
          {data.slots.map(renderSlot)}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;

