import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    consultancyId: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        consultancyId: true,
        isActive: true
      }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Permission checking middleware
export const hasPermission = (requiredPermissions: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Super admin has all permissions
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    // Role-based permission matrix (simplified version)
    const rolePermissions: Record<string, string[]> = {
      ADMIN: ['*'], // All permissions (admin role from database)
      CONSULTANCY_ADMIN: ['*'], // All permissions except system admin
      CONSULTANCY_RECRUITER: [
        'CANDIDATE_VIEW', 'CANDIDATE_CREATE', 'CANDIDATE_EDIT', 'CANDIDATE_STAGE_UPDATE',
        'JOB_VIEW', 'JOB_CREATE', 'JOB_EDIT',
        'CAMPAIGN_VIEW', 'CAMPAIGN_CREATE', 'CAMPAIGN_LAUNCH',
        'INTERVIEW_VIEW', 'INTERVIEW_SCHEDULE',
        'MESSAGE_VIEW', 'MESSAGE_SEND'
      ],
      CONSULTANCY_VIEWER: [
        'CANDIDATE_VIEW', 'JOB_VIEW', 'ANALYTICS_VIEW'
      ],
      CLIENT_ADMIN: [
        'CLIENT_VIEW_SHORTLIST', 'CLIENT_SUBMIT_FEEDBACK', 'CLIENT_VIEW_REPORTS', 
        'CLIENT_MANAGE_TEAM', 'CLIENT_SCHEDULE_INTERVIEW'
      ],
      CLIENT_INTERVIEWER: [
        'CLIENT_VIEW_SHORTLIST', 'CLIENT_SUBMIT_FEEDBACK'
      ]
    };

    const userPermissions = rolePermissions[req.user.role] || [];

    const hasAccess = requiredPermissions.some(permission =>
      userPermissions.includes('*') || userPermissions.includes(permission)
    );

    if (!hasAccess) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};


