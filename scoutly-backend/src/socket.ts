import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface AuthenticatedSocket extends Socket {
  userId?: string;
  consultancyId?: string;
  role?: string;
}

export function initializeSocket(io: Server) {
  // Authentication middleware for socket connections
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          role: true,
          consultancyId: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        return next(new Error('Authentication error: Invalid token'));
      }

      // Attach user info to socket
      socket.userId = user.id;
      socket.consultancyId = user.consultancyId;
      socket.role = user.role;

      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ Client connected: ${socket.id} (User: ${socket.userId})`);

    // Join user-specific room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join consultancy-specific room
    if (socket.consultancyId) {
      socket.join(`consultancy:${socket.consultancyId}`);
    }

    // Handle candidate stage updates
    socket.on('candidate:stage:update', async (data) => {
      try {
        const { candidateId, stage } = data;
        
        // Broadcast to consultancy room
        io.to(`consultancy:${socket.consultancyId}`).emit('candidate:stage:updated', {
          candidateId,
          stage,
          updatedBy: socket.userId,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        socket.emit('error', { message: 'Failed to update candidate stage' });
      }
    });

    // Handle real-time notifications
    socket.on('notification:send', (data) => {
      if (data.recipientId) {
        io.to(`user:${data.recipientId}`).emit('notification:received', data);
      }
    });

    // Handle credit updates
    socket.on('credits:updated', (data) => {
      if (socket.consultancyId) {
        io.to(`consultancy:${socket.consultancyId}`).emit('credits:balance:updated', data);
      }
    });

    // Handle interview updates
    socket.on('interview:scheduled', (data) => {
      io.to(`consultancy:${socket.consultancyId}`).emit('interview:new', data);
      
      // Notify candidate's assigned recruiter
      if (data.recruiterId) {
        io.to(`user:${data.recruiterId}`).emit('interview:scheduled', data);
      }
    });

    // Handle campaign events
    socket.on('campaign:started', (data) => {
      io.to(`consultancy:${socket.consultancyId}`).emit('campaign:status:updated', {
        ...data,
        status: 'RUNNING',
      });
    });

    socket.on('campaign:email:opened', (data) => {
      io.to(`consultancy:${socket.consultancyId}`).emit('campaign:email:tracked', data);
    });

    // Handle AI call events
    socket.on('ai-call:completed', (data) => {
      io.to(`consultancy:${socket.consultancyId}`).emit('ai-call:result', data);
      
      // Notify assigned recruiter
      if (data.recruiterId) {
        io.to(`user:${data.recruiterId}`).emit('ai-call:completed', data);
      }
    });

    // Handle typing indicators (for communications)
    socket.on('message:typing', (data) => {
      socket.broadcast.to(`consultancy:${socket.consultancyId}`).emit('user:typing', {
        userId: socket.userId,
        candidateId: data.candidateId,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id} (User: ${socket.userId})`);
    });
  });
}

// Helper functions to emit events from other parts of the application
export function emitToUser(io: Server, userId: string, event: string, data: any) {
  io.to(`user:${userId}`).emit(event, data);
}

export function emitToConsultancy(io: Server, consultancyId: string, event: string, data: any) {
  io.to(`consultancy:${consultancyId}`).emit(event, data);
}

export function emitCreditUpdate(io: Server, consultancyId: string, balance: number, transaction: any) {
  io.to(`consultancy:${consultancyId}`).emit('credits:updated', {
    balance,
    transaction,
    timestamp: new Date().toISOString(),
  });
}

export function emitCandidateUpdate(io: Server, consultancyId: string, candidate: any) {
  io.to(`consultancy:${consultancyId}`).emit('candidate:updated', {
    candidate,
    timestamp: new Date().toISOString(),
  });
}

export function emitNotification(io: Server, userId: string, notification: any) {
  io.to(`user:${userId}`).emit('notification:new', {
    ...notification,
    timestamp: new Date().toISOString(),
  });
}

