import { useCallback, useState } from 'react';

import type { Notification } from '@/popover/dashboard/components/NotificationBubble';

let notifIdCounter = 0;

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const pushNotification = useCallback((n: Omit<Notification, 'id'>) => {
    const id = `notif-${++notifIdCounter}`;
    setNotifications((prev) => [...prev, { ...n, id }]);
    return id;
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const updateNotification = useCallback((id: string, updates: Partial<Omit<Notification, 'id'>>) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
  }, []);

  return { notifications, pushNotification, dismissNotification, updateNotification };
}

export type Notifications = ReturnType<typeof useNotifications>;
