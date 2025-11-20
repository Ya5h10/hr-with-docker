import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';
import { io } from '../server';
import { emitToConsultancy } from '../socket';

const prisma = new PrismaClient();

// Get all campaigns
export const getCampaigns = async (req: AuthRequest, res: Response) => {
  try {
    const { status, type, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      createdById: req.user!.id,
    };

    if (status) where.status = status;
    if (type) where.type = type;

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        include: {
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
          recipients: {
            select: {
              id: true,
              status: true,
              candidateId: true,
            },
          },
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.campaign.count({ where }),
    ]);

    res.json({
      campaigns,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
};

// Get campaign by ID
export const getCampaignById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
      include: {
        job: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        recipients: {
          include: {
            candidate: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json(campaign);
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
};

// Create campaign
export const createCampaign = async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, type, subject, content, jobId, candidateIds, scheduledAt } = req.body;

    const campaign = await prisma.campaign.create({
      data: {
        name,
        type,
        subject,
        content,
        jobId,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        createdById: req.user!.id,
        recipients: {
          create: candidateIds.map((candidateId: string) => ({
            candidateId,
          })),
        },
      },
      include: {
        recipients: true,
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'campaign:created', campaign);
    }

    res.status(201).json(campaign);
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
};

// Update campaign
export const updateCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, subject, content, status, scheduledAt } = req.body;

    const existingCampaign = await prisma.campaign.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!existingCampaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        name,
        subject,
        content,
        status,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
        updatedAt: new Date(),
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'campaign:updated', campaign);
    }

    res.json(campaign);
  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
};

// Delete campaign
export const deleteCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    await prisma.campaign.delete({ where: { id } });

    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
};

// Launch campaign
export const launchCampaign = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        createdById: req.user!.id,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: {
        status: 'RUNNING',
        startedAt: new Date(),
      },
    });

    // Emit real-time update
    if (req.user?.consultancyId) {
      emitToConsultancy(io as any, req.user.consultancyId, 'campaign:launched', updatedCampaign);
    }

    res.json(updatedCampaign);
  } catch (error) {
    console.error('Launch campaign error:', error);
    res.status(500).json({ error: 'Failed to launch campaign' });
  }
};

