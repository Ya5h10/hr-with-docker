import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useCreditStore } from '@/stores/creditStore';
import { useCandidateStore } from '@/stores/candidateStore';

let socket: Socket | null = null;

export const initializeSocket = (): Socket => {
  const token = useAuthStore.getState().token;
  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

  if (socket && socket.connected) {
    return socket;
  }

  socket = io(socketUrl, {
    auth: {
      token,
    },
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  // Connection events
  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message);
  });

  // Real-time event handlers
  setupSocketListeners(socket);

  return socket;
};

function setupSocketListeners(socket: Socket) {
  // Candidate updates
  socket.on('candidate:updated', (data) => {
    console.log('Candidate updated:', data);
    useCandidateStore.getState().updateCandidate(data.candidate);
  });

  socket.on('candidate:stage:updated', (data) => {
    console.log('Candidate stage updated:', data);
    useCandidateStore.getState().updateCandidateStage(data.candidateId, data.stage);
  });

  // Credit updates
  socket.on('credits:updated', (data) => {
    console.log('Credits updated:', data);
    useCreditStore.getState().setBalance(data.balance);
    if (data.transaction) {
      useCreditStore.getState().addTransaction(data.transaction);
    }
  });

  socket.on('credits:balance:updated', (data) => {
    useCreditStore.getState().setBalance(data.balance);
  });

  // Notifications
  socket.on('notification:new', (notification) => {
    console.log('New notification:', notification);
    useNotificationStore.getState().addNotification(notification);
  });

  socket.on('notification:received', (notification) => {
    useNotificationStore.getState().addNotification(notification);
  });

  // Interview events
  socket.on('interview:new', (data) => {
    console.log('New interview scheduled:', data);
    useNotificationStore.getState().addNotification({
      id: Date.now().toString(),
      type: 'info',
      title: 'Interview Scheduled',
      message: `New interview scheduled for ${data.candidateName}`,
      read: false,
      timestamp: new Date(),
    });
  });

  socket.on('interview:scheduled', (data) => {
    useNotificationStore.getState().addNotification({
      id: Date.now().toString(),
      type: 'info',
      title: 'Interview Scheduled',
      message: data.message || 'An interview has been scheduled',
      read: false,
      timestamp: new Date(),
    });
  });

  // Campaign events
  socket.on('campaign:status:updated', (data) => {
    console.log('Campaign status updated:', data);
  });

  socket.on('campaign:email:tracked', (data) => {
    console.log('Campaign email tracked:', data);
  });

  // AI Call events
  socket.on('ai-call:result', (data) => {
    console.log('AI call result:', data);
    useNotificationStore.getState().addNotification({
      id: Date.now().toString(),
      type: 'info',
      title: 'AI Call Completed',
      message: `AI call completed with score: ${data.score}`,
      read: false,
      timestamp: new Date(),
    });
  });

  socket.on('ai-call:completed', (data) => {
    console.log('AI call completed:', data);
  });

  // User typing (for real-time collaboration)
  socket.on('user:typing', (data) => {
    console.log('User typing:', data);
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('Socket disconnected manually');
  }
};

export const getSocket = (): Socket | null => {
  return socket;
};

// Emit events
export const emitCandidateStageUpdate = (candidateId: string, stage: string) => {
  if (socket && socket.connected) {
    socket.emit('candidate:stage:update', { candidateId, stage });
  }
};

export const emitTyping = (candidateId: string) => {
  if (socket && socket.connected) {
    socket.emit('message:typing', { candidateId });
  }
};

export const emitNotification = (recipientId: string, notification: any) => {
  if (socket && socket.connected) {
    socket.emit('notification:send', { recipientId, ...notification });
  }
};

export const emitCampaignStarted = (campaignId: string, data: any) => {
  if (socket && socket.connected) {
    socket.emit('campaign:started', { campaignId, ...data });
  }
};

export const emitEmailOpened = (emailId: string, candidateId: string) => {
  if (socket && socket.connected) {
    socket.emit('campaign:email:opened', { emailId, candidateId });
  }
};

export const emitAICallCompleted = (callId: string, data: any) => {
  if (socket && socket.connected) {
    socket.emit('ai-call:completed', { callId, ...data });
  }
};

export const emitInterviewScheduled = (interviewData: any) => {
  if (socket && socket.connected) {
    socket.emit('interview:scheduled', interviewData);
  }
};

