import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { initializeSocket, disconnectSocket, getSocket } from '@/services/socket';
import type { Socket } from 'socket.io-client';

export const useSocket = () => {
  const { isAuthenticated, token } = useAuthStore();
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (isAuthenticated && token) {
      const socketInstance = initializeSocket();
      setSocket(socketInstance);

      const handleConnect = () => setIsConnected(true);
      const handleDisconnect = () => setIsConnected(false);

      socketInstance.on('connect', handleConnect);
      socketInstance.on('disconnect', handleDisconnect);

      // Set initial connection state
      setIsConnected(socketInstance.connected);

      return () => {
        socketInstance.off('connect', handleConnect);
        socketInstance.off('disconnect', handleDisconnect);
      };
    } else {
      // Disconnect socket if user logs out
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
    }
  }, [isAuthenticated, token]);

  return {
    socket,
    isConnected,
  };
};

// Hook for listening to specific socket events
export const useSocketEvent = <T = any>(event: string, handler: (data: T) => void) => {
  useEffect(() => {
    const socket = getSocket();
    
    if (socket && socket.connected) {
      socket.on(event, handler);

      return () => {
        socket.off(event, handler);
      };
    }
  }, [event, handler]);
};

