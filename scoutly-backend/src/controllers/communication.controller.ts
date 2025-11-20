import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';
import { io } from '../server';
import { emitToConsultancy } from '../socket';

const prisma = new PrismaClient();

// Get all messages
export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const {
      type,
      status,
      direction,
      candidateId,
      jobId,
      page = '1',
      limit = '50'
    } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      userId: req.user!.id,
    };

    if (type) where.type = type;
    if (status) where.status = status;
    if (direction) where.direction = direction;
    if (candidateId) where.candidateId = candidateId;
    if (jobId) where.jobId = jobId;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          job: {
            select: {
              id: true,
              title: true,
            },
          }
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.message.count({ where }),
    ]);

    res.json({
      messages,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

// Get message by ID
export const getMessageById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const message = await prisma.message.findFirst({
      where: {
        id,
        userId: req.user!.id,
      },
      include: {
        candidate: true,
        user: {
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
        }
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Mark as read if opened
    if (message.status === 'DELIVERED' && message.direction === 'INBOUND') {
      await prisma.message.update({
        where: { id },
        data: {
          status: 'READ',
          readAt: new Date(),
        },
      });
    }

    res.json(message);
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({ error: 'Failed to fetch message' });
  }
};

// Send message
export const sendMessage = async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const {
      type,
      to,
      subject,
      body: messageBody,
      candidateId,
      scheduledAt,
      jobId
    } = req.body;

    let resolvedJobId = jobId;

    if (!resolvedJobId && candidateId) {
      const candidate = await prisma.candidate.findFirst({
        where: {
          id: candidateId,
          consultancyId: req.user!.consultancyId,
        },
        select: {
          jobId: true,
        },
      });

      resolvedJobId = candidate?.jobId;
    }

    if (!resolvedJobId) {
      return res.status(400).json({ error: 'jobId is required for communications' });
    }

    const job = await prisma.job.findFirst({
      where: {
        id: resolvedJobId,
        consultancyId: req.user!.consultancyId,
      },
      select: {
        id: true,
      },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const message = await prisma.message.create({
      data: {
        type,
        direction: 'OUTBOUND',
        status: scheduledAt ? 'SCHEDULED' : 'SENDING',
        subject,
        body: messageBody,
        from: req.user!.email,
        to,
        candidateId,
        userId: req.user!.id,
        jobId: resolvedJobId,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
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

    // Simulate sending (in real app, would integrate with SendGrid, Twilio, etc.)
    if (!scheduledAt) {
      await prisma.message.update({
        where: { id: message.id },
        data: {
          status: 'SENT',
          sentAt: new Date(),
        },
      });
    }

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'message:sent', message);
    }

    res.status(201).json(message);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// Update message status (for tracking)
export const updateMessageStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, openCount, clickCount } = req.body;

    const message = await prisma.message.findFirst({
      where: {
        id,
        userId: req.user!.id,
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        status,
        openCount: openCount !== undefined ? openCount : undefined,
        clickCount: clickCount !== undefined ? clickCount : undefined,
        deliveredAt: status === 'DELIVERED' ? new Date() : undefined,
        readAt: status === 'READ' ? new Date() : undefined,
      },
    });

    res.json(updatedMessage);
  } catch (error) {
    console.error('Update message status error:', error);
    res.status(500).json({ error: 'Failed to update message status' });
  }
};

// Get message thread (for a candidate)
export const getMessageThread = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;

    const messages = await prisma.message.findMany({
      where: {
        candidateId,
        userId: req.user!.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
          },
        }
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(messages);
  } catch (error) {
    console.error('Get message thread error:', error);
    res.status(500).json({ error: 'Failed to fetch message thread' });
  }
};

// Delete message
export const deleteMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const message = await prisma.message.findFirst({
      where: {
        id,
        userId: req.user!.id,
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    await prisma.message.delete({ where: { id } });

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
};

