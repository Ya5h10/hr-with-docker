import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';
import { io } from '../server';
import { emitToConsultancy, emitToUser } from '../socket';

const prisma = new PrismaClient();

// Get all interviews
export const getInterviews = async (req: AuthRequest, res: Response) => {
  try {
    const { status, type, candidateId, jobId, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      createdById: req.user!.id,
    };

    if (status) where.status = status;
    if (type) where.type = type;
    if (candidateId) where.candidateId = candidateId;
    if (jobId) where.jobId = jobId;

    const [interviews, total] = await Promise.all([
      prisma.interview.findMany({
        where,
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
          job: {
            select: {
              id: true,
              title: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { scheduledAt: 'desc' },
      }),
      prisma.interview.count({ where }),
    ]);

    res.json({
      interviews,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    });
  } catch (error) {
    console.error('Get interviews error:', error);
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
};

// Get interview by ID
export const getInterviewById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const interview = await prisma.interview.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
      include: {
        candidate: true,
        job: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    res.json(interview);
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({ error: 'Failed to fetch interview' });
  }
};

// Schedule interview
export const scheduleInterview = async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { candidateId, jobId, type, scheduledAt, duration, location, meetingLink } = req.body;

    const interview = await prisma.interview.create({
      data: {
        candidateId,
        jobId,
        type,
        scheduledAt: new Date(scheduledAt),
        duration: parseInt(duration),
        location,
        meetingLink,
        createdById: req.user!.id,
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
          },
        },
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'interview:scheduled', interview);
    }

    res.status(201).json(interview);
  } catch (error) {
    console.error('Schedule interview error:', error);
    res.status(500).json({ error: 'Failed to schedule interview' });
  }
};

// Update interview
export const updateInterview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, scheduledAt, duration, location, meetingLink, rating, decision, feedback } = req.body;

    const existingInterview = await prisma.interview.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!existingInterview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const interview = await prisma.interview.update({
      where: { id },
      data: {
        status,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        duration: duration ? parseInt(duration) : undefined,
        location,
        meetingLink,
        rating: rating ? parseFloat(rating) : undefined,
        decision,
        feedback,
        updatedAt: new Date(),
      },
      include: {
        candidate: true,
        job: true,
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'interview:updated', interview);
    }

    res.json(interview);
  } catch (error) {
    console.error('Update interview error:', error);
    res.status(500).json({ error: 'Failed to update interview' });
  }
};

// Cancel interview
export const cancelInterview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const interview = await prisma.interview.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const updatedInterview = await prisma.interview.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        feedback: reason ? { cancellationReason: reason } : undefined,
        updatedAt: new Date(),
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'interview:cancelled', updatedInterview);
    }

    res.json(updatedInterview);
  } catch (error) {
    console.error('Cancel interview error:', error);
    res.status(500).json({ error: 'Failed to cancel interview' });
  }
};

// Submit feedback
export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, decision, feedback } = req.body;

    const interview = await prisma.interview.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const updatedInterview = await prisma.interview.update({
      where: { id },
      data: {
        rating: parseFloat(rating),
        decision,
        feedback,
        status: 'COMPLETED',
        updatedAt: new Date(),
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'interview:feedback_submitted', updatedInterview);
    }

    res.json(updatedInterview);
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
};

