import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { notificationService } from '@/services/endpoints';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const refresh = async () => {
    if (!user) {
      setItems([]);
      setUnread(0);
      return;
    }
    try {
      const res = await notificationService.list();
      setItems(res.data.items || []);
      setUnread(res.data.unread || 0);
    } catch (e) {
      // silent
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    const token = localStorage.getItem('lfc_token');
    if (!token) return undefined;
    const socket = io({
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socket.on('notification:new', (n) => {
      toast(n.message || n.title);
      setItems((prev) => [n, ...prev]);
      setUnread((u) => u + 1);
    });
    return () => socket.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markAllRead = async () => {
    await notificationService.markAllRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
  };

  const markRead = async (id) => {
    await notificationService.markRead(id);
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  };

  return (
    <NotificationContext.Provider value={{ items, unread, refresh, markRead, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
