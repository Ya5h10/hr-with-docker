import { Request, Response } from 'express';
import { PrismaClient, CallStatus, AvailabilityStatus } from '@prisma/client';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth';
import emailService from '../services/email.service';

const prisma = new PrismaClient();
const APP_URL = process.env.APP_URL || 'http://localhost:5173';
const TOKEN_EXPIRY_HOURS = 168; // 7 days

// Generate unique token
const generateToken = () => crypto.randomBytes(32).toString('hex');

// Validate token format
const isValidTokenFormat = (token: string): boolean => {
  return /^[a-f0-9]{64}$/.test(token);
};

// Check if token is expired (based on call creation time)
const isTokenExpired = (issuedAt: Date): boolean => {
  const expiryTime = new Date(issuedAt.getTime() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);
  return new Date() > expiryTime;
};

const getTokenIssuedAt = (call: {
  notificationEmailSentAt: Date | null;
  updatedAt?: Date;
  createdAt: Date;
}) => call.notificationEmailSentAt ?? call.updatedAt ?? call.createdAt;

const sanitizeMessage = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br />');

const buildEmailHtml = ({
  candidateName,
  jobTitle,
  schedulingUrl,
  customMessage,
  senderName,
}: {
  candidateName: string;
  jobTitle: string;
  schedulingUrl: string;
  customMessage?: string;
  senderName: string;
}) => {
  const messageBlock = customMessage?.trim()
    ? `<p style="margin: 16px 0;">${sanitizeMessage(customMessage)}</p>`
    : '';

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Schedule Your AI Screening Call</h2>
      <p>Dear ${candidateName},</p>
      <p>We'd like to schedule an AI screening call for the position: <strong>${jobTitle}</strong>.</p>
      ${messageBlock}
      <p>Please click the link below to select a time that works best for you:</p>
      <p style="margin: 24px 0;">
        <a href="${schedulingUrl}"
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Schedule Your Call
        </a>
      </p>
      <p>You can revisit this same link any time if you need to reschedule.</p>
      <p style="color: #666; font-size: 12px;">${schedulingUrl}</p>
      <p style="color: #999; font-size: 11px; margin-top: 30px;">
        This link will expire in 7 days. If you need a new link, please reply to this email.
      </p>
      <p>Best regards,<br>${senderName}</p>
    </div>
  `;
};

// Validate call can be scheduled
const canScheduleCall = (call: any): { valid: boolean; reason?: string } => {
  // Check if call is already completed
  if (call.status === 'COMPLETED') {
    return { valid: false, reason: 'This call has already been completed' };
  }

  // Check if call is cancelled
  if (call.status === 'CANCELLED') {
    return { valid: false, reason: 'This call has been cancelled' };
  }

  // Check if call is in progress
  if (call.status === 'IN_PROGRESS') {
    return { valid: false, reason: 'This call is currently in progress' };
  }

  // Check if already confirmed and scheduled
  if (call.status === 'SCHEDULED' && call.candidateConfirmedAt && call.scheduledAt) {
    const scheduledTime = new Date(call.scheduledAt);
    if (scheduledTime > new Date()) {
      return { valid: false, reason: 'This call is already scheduled' };
    }
  }

  return { valid: true };
};

// Validate slot availability
const validateSlotAvailability = async (
  slotId: string,
  candidateId: string,
  callId: string
): Promise<{ valid: boolean; reason?: string; slot?: any }> => {
  const slot = await prisma.availabilitySlot.findUnique({
    where: { id: slotId },
    include: {
      candidate: {
        select: { id: true, name: true },
      },
    },
  });

  if (!slot) {
    return { valid: false, reason: 'Slot not found' };
  }

  // Check if slot is in the past
  if (new Date(slot.end) < new Date()) {
    return { valid: false, reason: 'This slot has already passed' };
  }

  // Check if slot is already booked by another candidate
  if (
    slot.status === AvailabilityStatus.BOOKED &&
    slot.candidateId !== candidateId
  ) {
    return {
      valid: false,
      reason: 'This slot has already been booked by another candidate',
    };
  }

  // Check if slot type matches
  if (slot.type !== 'AI_CALL') {
    return { valid: false, reason: 'Slot type mismatch' };
  }

  // Check if slot is linked to a different call
  if (slot.aiCallId && slot.aiCallId !== callId && slot.status === AvailabilityStatus.BOOKED) {
    return { valid: false, reason: 'Slot is already assigned to another call' };
  }

  return { valid: true, slot };
};

// Generate scheduling link for candidate
export const generateAICallSchedulingLink = async (req: AuthRequest, res: Response) => {
  try {
    const { callId } = req.params;
    const {
      regenerate = false,
      sendEmail = true,
      message: customMessage,
    }: { regenerate?: boolean; sendEmail?: boolean; message?: string } = req.body ?? {};

    // Find the AI call
    const aiCall = await prisma.aICall.findFirst({
      where: {
        id: callId,
        job: {
          consultancyId: req.user!.consultancyId,
        },
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            createdBy: {
              select: {
                email: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!aiCall) {
      return res.status(404).json({ error: 'AI call not found' });
    }

    const now = new Date();

    // Validate call can be scheduled
    const validation = canScheduleCall(aiCall);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason });
    }

    const issuedAt = getTokenIssuedAt(aiCall);
    const tokenExpired = !aiCall.bookingToken || isTokenExpired(issuedAt);
    let bookingToken = aiCall.bookingToken;
    let rescheduleToken = aiCall.rescheduleToken;
    const shouldRegenerate = regenerate || tokenExpired || !bookingToken;

    const updateData: Record<string, any> = {};

    if (shouldRegenerate) {
      bookingToken = generateToken();
      rescheduleToken = generateToken();
      updateData.bookingToken = bookingToken;
      updateData.rescheduleToken = rescheduleToken;
    } else {
      bookingToken = aiCall.bookingToken!;
      rescheduleToken = aiCall.rescheduleToken ?? generateToken();
      if (!aiCall.rescheduleToken) {
        updateData.rescheduleToken = rescheduleToken;
      }
    }

    if (sendEmail) {
      updateData.notificationEmailSentAt = now;
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.aICall.update({
        where: { id: callId },
        data: updateData,
      });
    }

    // Get available slots for this job
    const availableSlots = await prisma.availabilitySlot.findMany({
      where: {
        jobId: aiCall.jobId,
        type: 'AI_CALL',
        status: {
          in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.HELD],
        },
        OR: [
          { candidateId: null },
          { candidateId: aiCall.candidateId },
        ],
        start: {
          gte: new Date(), // Only future slots
        },
      },
      orderBy: { start: 'asc' },
      take: 20, // Limit to prevent overwhelming the candidate
    });

    if (availableSlots.length === 0 && sendEmail) {
      return res.status(400).json({
        error: 'No available slots found. Please create availability slots first.',
      });
    }

    const schedulingUrl = `${APP_URL}/ai-call/${bookingToken}`;
    if (sendEmail) {
      const html = buildEmailHtml({
        candidateName: aiCall.candidate.name,
        jobTitle: aiCall.job.title,
        schedulingUrl,
        customMessage,
        senderName: aiCall.job.createdBy.name || 'HR Team',
      });

      try {
        await emailService.sendEmail({
          to: aiCall.candidate.email,
          subject: `Schedule Your AI Screening Call - ${aiCall.job.title}`,
          html,
        });
      } catch (emailError) {
        console.error('Failed to send scheduling email:', emailError);
        // Don't fail the request if email fails, but log it
      }
    }

    const expiryReference =
      sendEmail || shouldRegenerate ? now : issuedAt;

    res.json({
      callId: aiCall.id,
      token: bookingToken,
      schedulingUrl,
      expiresAt: new Date(expiryReference.getTime() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000),
      availableSlotsCount: availableSlots.length,
      emailSent: sendEmail,
    });
  } catch (error: any) {
    console.error('Generate scheduling link error:', error);
    res.status(500).json({ error: 'Failed to generate scheduling link' });
  }
};

// Get scheduling details (public route)
export const getAICallSchedulingDetails = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Validate token format
    if (!isValidTokenFormat(token)) {
      return res.status(400).json({ error: 'Invalid token format' });
    }

    // Find AI call by token
    const aiCall = await prisma.aICall.findFirst({
      where: { bookingToken: token },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            description: true,
            location: true,
            createdBy: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!aiCall) {
      return res.status(404).json({ error: 'Scheduling link not found or invalid' });
    }

    // Check if token is expired
    if (isTokenExpired(aiCall.createdAt)) {
      return res.status(410).json({
        error: 'This scheduling link has expired',
        expired: true,
        canRegenerate: true,
      });
    }

    // Validate call can be scheduled
    const validation = canScheduleCall(aiCall);
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.reason,
        callStatus: aiCall.status,
      });
    }

    // Get available slots
    const slots = await prisma.availabilitySlot.findMany({
      where: {
        jobId: aiCall.jobId,
        type: 'AI_CALL',
        status: {
          in: [AvailabilityStatus.AVAILABLE, AvailabilityStatus.HELD, AvailabilityStatus.BOOKED],
        },
        OR: [
          { candidateId: null },
          { candidateId: aiCall.candidateId },
        ],
        start: {
          gte: new Date(), // Only future slots
        },
      },
      orderBy: { start: 'asc' },
    });

    // Find currently booked slot
    const bookedSlot = slots.find(
      (slot) =>
        slot.status === AvailabilityStatus.BOOKED &&
        slot.candidateId === aiCall.candidateId &&
        slot.aiCallId === aiCall.id
    );

    res.json({
      call: {
        id: aiCall.id,
        status: aiCall.status,
        purpose: aiCall.purpose,
        scheduledAt: aiCall.scheduledAt,
        candidateConfirmedAt: aiCall.candidateConfirmedAt,
      },
      candidate: aiCall.candidate,
      job: aiCall.job,
      slots: slots.map((slot) => ({
        id: slot.id,
        start: slot.start,
        end: slot.end,
        status: slot.status,
        isBooked: slot.status === AvailabilityStatus.BOOKED && slot.candidateId === aiCall.candidateId,
        isAvailable: slot.status === AvailabilityStatus.AVAILABLE || 
                    (slot.status === AvailabilityStatus.HELD && slot.candidateId === aiCall.candidateId),
      })),
      bookedSlotId: bookedSlot?.id || null,
      expiresAt: new Date(aiCall.createdAt.getTime() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000),
    });
  } catch (error) {
    console.error('Get scheduling details error:', error);
    res.status(500).json({ error: 'Failed to load scheduling details' });
  }
};

// Book a slot (public route with transaction)
export const bookAICallSlot = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { slotId } = req.body;

    if (!slotId) {
      return res.status(400).json({ error: 'Slot ID is required' });
    }

    // Validate token format
    if (!isValidTokenFormat(token)) {
      return res.status(400).json({ error: 'Invalid token format' });
    }

    const transaction = await prisma.$transaction(async (tx) => {
      // Find AI call with lock (for race condition prevention)
      const aiCall = await tx.aICall.findFirst({
        where: { bookingToken: token },
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          job: {
            select: {
              id: true,
              title: true,
              createdBy: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      if (!aiCall) {
        throw new Error('CALL_NOT_FOUND');
      }

      // Check token expiration
      if (isTokenExpired(aiCall.createdAt)) {
        throw new Error('TOKEN_EXPIRED');
      }

      // Validate call can be scheduled
      const validation = canScheduleCall(aiCall);
      if (!validation.valid) {
        throw new Error(`CALL_INVALID: ${validation.reason}`);
      }

      // Validate slot availability (with lock)
      const slotValidation = await validateSlotAvailability(slotId, aiCall.candidateId, aiCall.id);
      if (!slotValidation.valid) {
        throw new Error(`SLOT_INVALID: ${slotValidation.reason}`);
      }

      const slot = slotValidation.slot!;

      // Double-check slot is still available (race condition check)
      const currentSlot = await tx.availabilitySlot.findUnique({
        where: { id: slotId },
      });

      if (!currentSlot) {
        throw new Error('SLOT_NOT_FOUND');
      }

      if (
        currentSlot.status === AvailabilityStatus.BOOKED &&
        currentSlot.candidateId !== aiCall.candidateId
      ) {
        throw new Error('SLOT_ALREADY_BOOKED');
      }

      // Release previous booking if exists
      const previousSlot = await tx.availabilitySlot.findFirst({
        where: {
          aiCallId: aiCall.id,
          status: AvailabilityStatus.BOOKED,
        },
      });

      if (previousSlot && previousSlot.id !== slotId) {
        await tx.availabilitySlot.update({
          where: { id: previousSlot.id },
          data: {
            status: AvailabilityStatus.AVAILABLE,
            candidateId: null,
            aiCallId: null,
          },
        });
      }

      // Book the new slot
      const updatedSlot = await tx.availabilitySlot.update({
        where: { id: slotId },
        data: {
          candidateId: aiCall.candidateId,
          status: AvailabilityStatus.BOOKED,
          aiCallId: aiCall.id,
        },
      });

      // Update AI call
      const updatedCall = await tx.aICall.update({
        where: { id: aiCall.id },
        data: {
          scheduledAt: updatedSlot.start,
          status: 'SCHEDULED',
          candidateConfirmedAt: new Date(),
        },
      });

      // Update candidate pipeline stage if needed
      await tx.candidate.update({
        where: { id: aiCall.candidateId },
        data: {
          pipelineStage: 'AI_SCHEDULED',
        },
      });

      return { slot: updatedSlot, call: updatedCall, aiCall };
    });

    // Send confirmation email
    const aiCall = transaction.aiCall;
    const schedulingUrl = `${APP_URL}/ai-call/${aiCall.bookingToken}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Call Scheduled Successfully!</h2>
        <p>Dear ${aiCall.candidate.name},</p>
        <p>Your AI screening call for <strong>${aiCall.job.title}</strong> has been scheduled for:</p>
        <p style="font-size: 18px; font-weight: bold; margin: 20px 0;">
          ${new Date(transaction.slot.start).toLocaleString()}
        </p>
        <p>If you need to reschedule, revisit this link at any time:</p>
        <p style="color: #666; font-size: 12px;">${schedulingUrl}</p>
        <p>We look forward to speaking with you!</p>
        <p>Best regards,<br>${aiCall.job.createdBy.name || 'HR Team'}</p>
      </div>
    `;

    try {
      await emailService.sendEmail({
        to: aiCall.candidate.email,
        subject: `AI Call Scheduled - ${aiCall.job.title}`,
        html,
      });

      // Notify recruiter
      if (aiCall.job.createdBy.email) {
        await emailService.sendEmail({
          to: aiCall.job.createdBy.email,
          subject: `Candidate Scheduled AI Call - ${aiCall.candidate.name}`,
          html: `<p>${aiCall.candidate.name} has scheduled their AI screening call for ${new Date(transaction.slot.start).toLocaleString()}.</p>`,
        });
      }
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Don't fail the request
    }

    res.json({
      success: true,
      slot: transaction.slot,
      call: transaction.call,
      message: 'Slot booked successfully',
    });
  } catch (error: any) {
    // Handle specific error types
    if (error.message === 'SLOT_ID_REQUIRED') {
      return res.status(400).json({ error: 'Slot ID is required' });
    }
    if (error.message === 'INVALID_TOKEN_FORMAT') {
      return res.status(400).json({ error: 'Invalid token format' });
    }
    if (error.message === 'CALL_NOT_FOUND') {
      return res.status(404).json({ error: 'Scheduling link not found' });
    }
    if (error.message === 'TOKEN_EXPIRED') {
      return res.status(410).json({ error: 'This scheduling link has expired' });
    }
    if (error.message.startsWith('CALL_INVALID:')) {
      return res.status(400).json({ error: error.message.replace('CALL_INVALID: ', '') });
    }
    if (error.message.startsWith('SLOT_INVALID:')) {
      return res.status(400).json({ error: error.message.replace('SLOT_INVALID: ', '') });
    }
    if (error.message === 'SLOT_NOT_FOUND') {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if (error.message === 'SLOT_ALREADY_BOOKED') {
      return res.status(409).json({
        error: 'This slot was just booked by another candidate. Please select a different slot.',
      });
    }

    console.error('Book slot error:', error);
    res.status(500).json({ error: 'Failed to book slot' });
  }
};

// Reschedule booking
export const rescheduleAICallSlot = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { slotId } = req.body;

    if (!slotId) {
      return res.status(400).json({ error: 'Slot ID is required' });
    }

    // Validate token format
    if (!isValidTokenFormat(token)) {
      return res.status(400).json({ error: 'Invalid token format' });
    }

    const transaction = await prisma.$transaction(async (tx) => {
      // Find AI call by reschedule token
      const aiCall = await tx.aICall.findFirst({
        where: { rescheduleToken: token },
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          job: {
            select: {
              id: true,
              title: true,
              createdBy: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      if (!aiCall) {
        throw new Error('CALL_NOT_FOUND');
      }

      // Check token expiration
      if (isTokenExpired(aiCall.createdAt)) {
        throw new Error('TOKEN_EXPIRED');
      }

      // Validate call can be rescheduled
      if (aiCall.status === 'COMPLETED') {
        throw new Error('CALL_COMPLETED');
      }
      if (aiCall.status === 'CANCELLED') {
        throw new Error('CALL_CANCELLED');
      }

      // Validate slot availability
      const slotValidation = await validateSlotAvailability(slotId, aiCall.candidateId, aiCall.id);
      if (!slotValidation.valid) {
        throw new Error(`SLOT_INVALID: ${slotValidation.reason}`);
      }

      const slot = slotValidation.slot!;

      // Double-check slot is still available
      const currentSlot = await tx.availabilitySlot.findUnique({
        where: { id: slotId },
      });

      if (!currentSlot) {
        throw new Error('SLOT_NOT_FOUND');
      }

      if (
        currentSlot.status === AvailabilityStatus.BOOKED &&
        currentSlot.candidateId !== aiCall.candidateId
      ) {
        throw new Error('SLOT_ALREADY_BOOKED');
      }

      // Release previous booking
      const previousSlot = await tx.availabilitySlot.findFirst({
        where: {
          aiCallId: aiCall.id,
          status: AvailabilityStatus.BOOKED,
        },
      });

      if (previousSlot) {
        await tx.availabilitySlot.update({
          where: { id: previousSlot.id },
          data: {
            status: AvailabilityStatus.AVAILABLE,
            candidateId: null,
            aiCallId: null,
          },
        });
      }

      // Book the new slot
      const updatedSlot = await tx.availabilitySlot.update({
        where: { id: slotId },
        data: {
          candidateId: aiCall.candidateId,
          status: AvailabilityStatus.BOOKED,
          aiCallId: aiCall.id,
        },
      });

      // Update AI call
      const updatedCall = await tx.aICall.update({
        where: { id: aiCall.id },
        data: {
          scheduledAt: updatedSlot.start,
          status: 'SCHEDULED',
          candidateConfirmedAt: new Date(),
        },
      });

      return { slot: updatedSlot, call: updatedCall, aiCall };
    });

    // Send confirmation email
    const aiCall = transaction.aiCall;
    const schedulingUrl = `${APP_URL}/ai-call/${aiCall.bookingToken}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Call Rescheduled Successfully!</h2>
        <p>Dear ${aiCall.candidate.name},</p>
        <p>Your AI screening call for <strong>${aiCall.job.title}</strong> has been rescheduled to:</p>
        <p style="font-size: 18px; font-weight: bold; margin: 20px 0;">
          ${new Date(transaction.slot.start).toLocaleString()}
        </p>
        <p>If you need to make further changes, revisit this link:</p>
        <p style="color: #666; font-size: 12px;">${schedulingUrl}</p>
        <p>We look forward to speaking with you!</p>
        <p>Best regards,<br>${aiCall.job.createdBy.name || 'HR Team'}</p>
      </div>
    `;

    try {
      await emailService.sendEmail({
        to: aiCall.candidate.email,
        subject: `AI Call Rescheduled - ${aiCall.job.title}`,
        html,
      });

      if (aiCall.job.createdBy.email) {
        await emailService.sendEmail({
          to: aiCall.job.createdBy.email,
          subject: `Candidate Rescheduled AI Call - ${aiCall.candidate.name}`,
          html: `<p>${aiCall.candidate.name} has rescheduled their AI screening call to ${new Date(transaction.slot.start).toLocaleString()}.</p>`,
        });
      }
    } catch (emailError) {
      console.error('Failed to send reschedule confirmation email:', emailError);
    }

    res.json({
      success: true,
      slot: transaction.slot,
      call: transaction.call,
      message: 'Call rescheduled successfully',
    });
  } catch (error: any) {
    if (error.message === 'CALL_NOT_FOUND') {
      return res.status(404).json({ error: 'Rescheduling link not found' });
    }
    if (error.message === 'TOKEN_EXPIRED') {
      return res.status(410).json({ error: 'This rescheduling link has expired' });
    }
    if (error.message === 'CALL_COMPLETED') {
      return res.status(400).json({ error: 'Cannot reschedule a completed call' });
    }
    if (error.message === 'CALL_CANCELLED') {
      return res.status(400).json({ error: 'Cannot reschedule a cancelled call' });
    }
    if (error.message.startsWith('SLOT_INVALID:')) {
      return res.status(400).json({ error: error.message.replace('SLOT_INVALID: ', '') });
    }
    if (error.message === 'SLOT_NOT_FOUND') {
      return res.status(404).json({ error: 'Slot not found' });
    }
    if (error.message === 'SLOT_ALREADY_BOOKED') {
      return res.status(409).json({
        error: 'This slot was just booked by another candidate. Please select a different slot.',
      });
    }

    console.error('Reschedule slot error:', error);
    res.status(500).json({ error: 'Failed to reschedule call' });
  }
};

