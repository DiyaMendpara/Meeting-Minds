import { useState, useEffect, useCallback, useRef } from 'react';
import { notificationService, type EmailLog } from '@/api/services/notification.service';
import { useAuth } from './useAuth';
import { toast } from 'react-hot-toast';
import { io, Socket } from 'socket.io-client';

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<EmailLog[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const socketRef = useRef<Socket | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const [logs, count] = await Promise.all([
        notificationService.getMyNotifications(),
        notificationService.getUnreadCount()
      ]);
      setNotifications(logs);
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = localStorage.getItem('token');
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
    const socketUrl = baseUrl.replace('/api', '') + '/notifications';
    
    const socket = io(socketUrl, {
      query: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to notification socket');
    });

    socket.on('notification', (payload: any) => {
      if (payload.id) {
        setNotifications(prev => [payload, ...prev].slice(0, 50));
        setUnreadCount(prev => prev + 1);
        
        toast.success(`New Notification: ${payload.subject}`, {
          duration: 4000,
          position: 'top-right',
          icon: '🔔',
          style: {
            borderRadius: '10px',
            background: '#0f172a',
            color: '#fff',
          },
        });
      }
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from notification socket');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllRead,
    refresh: fetchNotifications
  };
};
