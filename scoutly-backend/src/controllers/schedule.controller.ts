import { Request, Response } from 'express';
import { PrismaClient, AvailabilityStatus, AvailabilityType, CallPurpose, InterviewType } from '@prisma/client';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth';
import emailService from '../services/email.service';

const prisma = new PrismaClient();
const APP_URL = process.env.APP_URL || 'http://localhost:5173';

const FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
});

const formatSlotTime = (value: Date) => FORMATTER.format(value);

const buildBookingLink = (token: string) => `${APP_URL}/booking/${token}`;

const ensureJobAccess = async (jobId: string, consultancyId: string) => {
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      consultancyId,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!job) {
    throw new Error('JOB_NOT_FOUND');
  }

  return job;
};

const ensureCandidate = async (candidateId: string, jobId: string, consultancyId: string) => {
  const candidate = await prisma.candidate.findFirst({
    where: {
      id: candidateId,
      jobId,
      consultancyId,
    },
  });

  if (!candidate) {
    throw new Error('CANDIDATE_NOT_FOUND');
  }

  return candidate;
};

export const createAvailabilitySlot = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { type, start, durationMinutes, end, candidateId, metadata } = req.body;

    if (!type || !start || (!durationMinutes && !end)) {
      return res.status(400).json({ error: 'type, start and durationMinutes/end are required' });
    }

    const job = await ensureJobAccess(jobId, req.user!.consultancyId);

    let linkedCandidate = null;
    if (candidateId) {
      linkedCandidate = await ensureCandidate(candidateId, jobId, req.user!.consultancyId);
    }

    const startDate = new Date(start);
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({ error: 'Invalid start date' });
    }

    let endDate: Date;
    if (end) {
      endDate = new Date(end);
      if (Number.isNaN(endDate.getTime())) {
        return res.status(400).json({ error: 'Invalid end date' });
      }
    } else {
      endDate = new Date(startDate.getTime() + Number(durationMinutes) * 60000);
    }

    const slot = await prisma.availabilitySlot.create({
      data: {
        jobId,
        candidateId,
        type,
        status: AvailabilityStatus.AVAILABLE,
        start: startDate,
        end: endDate,
        metadata,
        createdById: req.user!.id,
      },
      include: {
        candidate: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.json({ slot, job });
  } catch (error) {
    if ((error as Error).message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    if ((error as Error).message === 'CANDIDATE_NOT_FOUND') {
      return res.status(404).json({ error: 'Candidate not found or not part of this job' });
    }
    console.error('createAvailabilitySlot error', error);
    res.status(500).json({ error: 'Failed to create availability slot' });
  }
};

export const getJobAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { type, status } = req.query;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const slots = await prisma.availabilitySlot.findMany({
      where: {
        jobId,
        ...(type ? { type: type as AvailabilityType } : {}),
        ...(status ? { status: status as AvailabilityStatus } : {}),
      },
      include: {
        candidate: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { start: 'asc' },
    });

    res.json({ slots });
  } catch (error) {
    if ((error as Error).message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    console.error('getJobAvailability error', error);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
};

export const deleteAvailabilitySlot = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, slotId } = req.params;
    await ensureJobAccess(jobId, req.user!.consultancyId);

    const slot = await prisma.availabilitySlot.findUnique({ where: { id: slotId } });
    if (!slot || slot.jobId !== jobId) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (slot.status === AvailabilityStatus.BOOKED) {
      return res.status(400).json({ error: 'Cannot delete booked slot' });
    }

    await prisma.availabilitySlot.delete({ where: { id: slotId } });
    res.json({ success: true });
  } catch (error) {
    if ((error as Error).message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    console.error('deleteAvailabilitySlot error', error);
    res.status(500).json({ error: 'Failed to delete slot' });
  }
};

const sendBookingInviteEmail = async ({
  email,
  candidateName,
  jobTitle,
  bookingLink,
  slots,
  type,
}: {
  email: string;
  candidateName: string;
  jobTitle: string;
  bookingLink: string;
  slots: { start: Date }[];
  type: 'AI Call' | 'Interview';
}) => {
  const slotList = slots
    .map((slot) => `<li>${formatSlotTime(slot.start)}</li>`)
    .join('');

  const html = `
    <h2>Hi ${candidateName},</h2>
    <p>We'd like to schedule a ${type.toLowerCase()} for the <strong>${jobTitle}</strong> role.</p>
    <p>Please pick a time that works for you:</p>
    <ul>${slotList}</ul>
    <p><a href="${bookingLink}">Click here</a> to confirm or reschedule.</p>
    <p>Looking forward to speaking with you!</p>
  `;

  await emailService.sendEmail({
    to: email,
    subject: `${type} availability for ${jobTitle}`,
    html,
  });
};

const sendBookingConfirmationEmail = async ({
  candidateEmail,
  candidateName,
  recruiterEmail,
  jobTitle,
  slot,
  type,
}: {
  candidateEmail: string;
  candidateName: string;
  recruiterEmail?: string | null;
  jobTitle: string;
  slot: Date;
  type: 'AI Call' | 'Interview';
}) => {
  const html = `
    <h2>You're confirmed!</h2>
    <p>Your ${type.toLowerCase()} for <strong>${jobTitle}</strong> is scheduled for <strong>${formatSlotTime(slot)}</strong>.</p>
    <p>If you need to make changes, use the same booking link to reschedule.</p>
  `;

  await emailService.sendEmail({
    to: candidateEmail,
    subject: `${type} confirmed for ${jobTitle}`,
    html,
  });

  if (recruiterEmail) {
    await emailService.sendEmail({
      to: recruiterEmail,
      subject: `${type} confirmed with ${candidateName}`,
      html: `<p>${candidateName} confirmed a ${type.toLowerCase()} for ${formatSlotTime(slot)}.</p>`,
    });
  }
};

const updateSlotsForCandidate = async (slotIds: string[], candidateId: string, linkId: string, type: AvailabilityType) => {
  await prisma.availabilitySlot.updateMany({
    where: {
      id: { in: slotIds },
    },
    data: {
      candidateId,
      status: AvailabilityStatus.HELD,
      aiCallId: type === 'AI_CALL' ? linkId : undefined,
      interviewId: type === 'INTERVIEW' ? linkId : undefined,
    },
  });
};

export const sendAICallInvite = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { candidateId, slotIds, purpose } = req.body;

    if (!candidateId) {
      return res.status(400).json({ error: 'candidateId is required' });
    }

    const job = await ensureJobAccess(jobId, req.user!.consultancyId);
    const candidate = await ensureCandidate(candidateId, jobId, req.user!.consultancyId);

    let slots = await prisma.availabilitySlot.findMany({
      where: {
        jobId,
        type: 'AI_CALL',
        status: AvailabilityStatus.AVAILABLE,
        ...(slotIds?.length ? { id: { in: slotIds } } : {}),
        OR: [{ candidateId: null }, { candidateId }],
      },
      orderBy: { start: 'asc' },
    });

    // Auto-generate slots if none exist
    if (!slots.length) {
      console.log(`No AI call slots found for job ${jobId}. Auto-generating default slots...`);
      const defaultSlots = [];
      const now = new Date();
      
      // Generate 10 slots over the next 5 business days (2 slots per day: 10am and 2pm)
      for (let day = 1; day <= 5; day++) {
        const slotDate = new Date(now);
        slotDate.setDate(now.getDate() + day);
        
        // Skip weekends
        const dayOfWeek = slotDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) continue;
        
        // Morning slot: 10:00 AM - 10:30 AM
        const morningStart = new Date(slotDate);
        morningStart.setHours(10, 0, 0, 0);
        const morningEnd = new Date(morningStart);
        morningEnd.setMinutes(30);
        
        // Afternoon slot: 2:00 PM - 2:30 PM
        const afternoonStart = new Date(slotDate);
        afternoonStart.setHours(14, 0, 0, 0);
        const afternoonEnd = new Date(afternoonStart);
        afternoonEnd.setMinutes(30);
        
        defaultSlots.push(
          {
            jobId,
            type: 'AI_CALL',
            status: AvailabilityStatus.AVAILABLE,
            start: morningStart,
            end: morningEnd,
          },
          {
            jobId,
            type: 'AI_CALL',
            status: AvailabilityStatus.AVAILABLE,
            start: afternoonStart,
            end: afternoonEnd,
          }
        );
      }
      
      if (defaultSlots.length > 0) {
        await prisma.availabilitySlot.createMany({ data: defaultSlots });
        console.log(`Created ${defaultSlots.length} default AI call slots for job ${jobId}`);
        
        // Fetch the newly created slots
        slots = await prisma.availabilitySlot.findMany({
          where: {
            jobId,
            type: 'AI_CALL',
            status: AvailabilityStatus.AVAILABLE,
            OR: [{ candidateId: null }, { candidateId }],
          },
          orderBy: { start: 'asc' },
        });
      }
    }

    if (!slots.length) {
      return res.status(400).json({ error: 'No available slots to include in the invite' });
    }

    const bookingToken = crypto.randomBytes(32).toString('hex');
    const rescheduleToken = crypto.randomBytes(32).toString('hex');

    const aiCall = await prisma.aICall.create({
      data: {
        jobId,
        candidateId,
        purpose: (purpose as CallPurpose) || 'SCREENING',
        status: 'SCHEDULED',
        createdById: req.user!.id,
        bookingToken,
        rescheduleToken,
        notificationEmailSentAt: new Date(),
      },
      include: {
        job: {
          select: { createdBy: { select: { email: true } } },
        },
      },
    });

    await updateSlotsForCandidate(
      slots.map((slot) => slot.id),
      candidateId,
      aiCall.id,
      'AI_CALL'
    );

    await sendBookingInviteEmail({
      email: candidate.email,
      candidateName: candidate.name,
      jobTitle: job.title,
      bookingLink: buildBookingLink(bookingToken),
      slots,
      type: 'AI Call',
    });

    res.json({ aiCall, slots });
  } catch (error) {
    if ((error as Error).message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    if ((error as Error).message === 'CANDIDATE_NOT_FOUND') {
      return res.status(404).json({ error: 'Candidate not found or not part of this job' });
    }
    console.error('sendAICallInvite error', error);
    res.status(500).json({ error: 'Failed to send AI call invite' });
  }
};

export const sendInterviewInvite = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { candidateId, slotIds, interviewType, durationMinutes } = req.body;

    if (!candidateId) {
      return res.status(400).json({ error: 'candidateId is required' });
    }

    const job = await ensureJobAccess(jobId, req.user!.consultancyId);
    const candidate = await ensureCandidate(candidateId, jobId, req.user!.consultancyId);

    const slots = await prisma.availabilitySlot.findMany({
      where: {
        jobId,
        type: 'INTERVIEW',
        status: AvailabilityStatus.AVAILABLE,
        ...(slotIds?.length ? { id: { in: slotIds } } : {}),
        OR: [{ candidateId: null }, { candidateId }],
      },
      orderBy: { start: 'asc' },
    });

    if (!slots.length) {
      return res.status(400).json({ error: 'No available slots to include in the invite' });
    }

    const bookingToken = crypto.randomBytes(32).toString('hex');
    const rescheduleToken = crypto.randomBytes(32).toString('hex');

    const interview = await prisma.interview.create({
      data: {
        jobId,
        candidateId,
        type: (interviewType as InterviewType) || 'VIDEO',
        duration: durationMinutes || 30,
        status: 'SCHEDULED',
        createdById: req.user!.id,
        bookingToken,
        rescheduleToken,
        notificationEmailSentAt: new Date(),
      },
      include: {
        job: {
          select: { createdBy: { select: { email: true } } },
        },
      },
    });

    await updateSlotsForCandidate(
      slots.map((slot) => slot.id),
      candidateId,
      interview.id,
      'INTERVIEW'
    );

    await sendBookingInviteEmail({
      email: candidate.email,
      candidateName: candidate.name,
      jobTitle: job.title,
      bookingLink: buildBookingLink(bookingToken),
      slots,
      type: 'Interview',
    });

    res.json({ interview, slots });
  } catch (error) {
    if ((error as Error).message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    if ((error as Error).message === 'CANDIDATE_NOT_FOUND') {
      return res.status(404).json({ error: 'Candidate not found or not part of this job' });
    }
    console.error('sendInterviewInvite error', error);
    res.status(500).json({ error: 'Failed to send interview invite' });
  }
};

const findBookingByToken = async (token: string) => {
  const aiCall = await prisma.aICall.findFirst({
    where: { bookingToken: token },
    include: {
      candidate: { select: { id: true, name: true, email: true } },
      job: {
        select: {
          id: true,
          title: true,
          createdBy: { select: { email: true } },
        },
      },
    },
  });
  if (aiCall) {
    return { type: 'AI_CALL' as AvailabilityType, record: aiCall };
  }

  const interview = await prisma.interview.findFirst({
    where: { bookingToken: token },
    include: {
      candidate: { select: { id: true, name: true, email: true } },
      job: {
        select: {
          id: true,
          title: true,
          createdBy: { select: { email: true } },
        },
      },
    },
  });
  if (interview) {
    return { type: 'INTERVIEW' as AvailabilityType, record: interview };
  }

  return null;
};

export const getBookingDetails = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const booking = await findBookingByToken(token);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const slots = await prisma.availabilitySlot.findMany({
      where: {
        jobId: booking.record.jobId,
        type: booking.type,
        status: { in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.HELD, AvailabilityStatus.BOOKED] },
        OR: [
          { candidateId: null },
          { candidateId: booking.record.candidateId },
        ],
      },
      orderBy: { start: 'asc' },
    });

    const bookedSlot = slots.find((slot) => slot.status === AvailabilityStatus.BOOKED);

    res.json({
      type: booking.type,
      job: booking.record.job,
      candidate: booking.record.candidate,
      slots,
      confirmedSlotId: bookedSlot?.id || null,
    });
  } catch (error) {
    console.error('getBookingDetails error', error);
    res.status(500).json({ error: 'Failed to load booking details' });
  }
};

const applySlotSelection = async ({
  availabilitySlotId,
  booking,
}: {
  availabilitySlotId: string;
  booking: { type: AvailabilityType; record: any };
}) => {
  const slot = await prisma.availabilitySlot.findUnique({ where: { id: availabilitySlotId } });
  if (!slot) {
    throw new Error('SLOT_NOT_FOUND');
  }

  if (slot.status === AvailabilityStatus.BOOKED && slot.candidateId !== booking.record.candidateId) {
    throw new Error('SLOT_UNAVAILABLE');
  }

  if (slot.type !== booking.type || slot.jobId !== booking.record.jobId) {
    throw new Error('SLOT_MISMATCH');
  }

  // Release previous booking if exists
  const previousSlot = await prisma.availabilitySlot.findFirst({
    where: {
      OR: [
        { aiCallId: booking.type === 'AI_CALL' ? booking.record.id : undefined },
        { interviewId: booking.type === 'INTERVIEW' ? booking.record.id : undefined },
      ],
      status: AvailabilityStatus.BOOKED,
    },
  });

  if (previousSlot && previousSlot.id !== slot.id) {
    await prisma.availabilitySlot.update({
      where: { id: previousSlot.id },
      data: {
        status: AvailabilityStatus.AVAILABLE,
        candidateId: null,
        aiCallId: booking.type === 'AI_CALL' ? null : previousSlot.aiCallId,
        interviewId: booking.type === 'INTERVIEW' ? null : previousSlot.interviewId,
      },
    });
  }

  const updatedSlot = await prisma.availabilitySlot.update({
    where: { id: slot.id },
    data: {
      candidateId: booking.record.candidateId,
      status: AvailabilityStatus.BOOKED,
      aiCallId: booking.type === 'AI_CALL' ? booking.record.id : slot.aiCallId,
      interviewId: booking.type === 'INTERVIEW' ? booking.record.id : slot.interviewId,
    },
  });

  if (booking.type === 'AI_CALL') {
    await prisma.aICall.update({
      where: { id: booking.record.id },
      data: {
        scheduledAt: updatedSlot.start,
        status: 'SCHEDULED',
        candidateConfirmedAt: new Date(),
      },
    });
  } else {
    await prisma.interview.update({
      where: { id: booking.record.id },
      data: {
        scheduledAt: updatedSlot.start,
        status: 'CONFIRMED',
        candidateConfirmedAt: new Date(),
      },
    });
  }

  return updatedSlot;
};

export const confirmBooking = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { slotId } = req.body;

    if (!slotId) {
      return res.status(400).json({ error: 'slotId is required' });
    }

    const booking = await findBookingByToken(token);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const slot = await applySlotSelection({ availabilitySlotId: slotId, booking });

    await sendBookingConfirmationEmail({
      candidateEmail: booking.record.candidate.email,
      candidateName: booking.record.candidate.name,
      recruiterEmail: booking.record.job.createdBy?.email,
      jobTitle: booking.record.job.title,
      slot: slot.start,
      type: booking.type === 'AI_CALL' ? 'AI Call' : 'Interview',
    });

    res.json({ success: true, slot });
  } catch (error) {
    if ((error as Error).message === 'SLOT_NOT_FOUND') {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if ((error as Error).message === 'SLOT_UNAVAILABLE') {
      return res.status(400).json({ error: 'Slot already booked' });
    }
    if ((error as Error).message === 'SLOT_MISMATCH') {
      return res.status(400).json({ error: 'Slot does not match booking' });
    }
    console.error('confirmBooking error', error);
    res.status(500).json({ error: 'Failed to confirm booking' });
  }
};

export const rescheduleBooking = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { slotId } = req.body;

    if (!slotId) {
      return res.status(400).json({ error: 'slotId is required' });
    }

    const booking = await findBookingByToken(token);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const slot = await applySlotSelection({ availabilitySlotId: slotId, booking });

    await sendBookingConfirmationEmail({
      candidateEmail: booking.record.candidate.email,
      candidateName: booking.record.candidate.name,
      recruiterEmail: booking.record.job.createdBy?.email,
      jobTitle: booking.record.job.title,
      slot: slot.start,
      type: booking.type === 'AI_CALL' ? 'AI Call' : 'Interview',
    });

    res.json({ success: true, slot });
  } catch (error) {
    if ((error as Error).message === 'SLOT_NOT_FOUND') {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if ((error as Error).message === 'SLOT_UNAVAILABLE') {
      return res.status(400).json({ error: 'Slot already booked' });
    }
    if ((error as Error).message === 'SLOT_MISMATCH') {
      return res.status(400).json({ error: 'Slot does not match booking' });
    }
    console.error('rescheduleBooking error', error);
    res.status(500).json({ error: 'Failed to reschedule booking' });
  }
};

