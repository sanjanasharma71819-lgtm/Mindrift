import { useState, useEffect, useCallback, useRef } from "react";
import { notificationsApi } from "@/services/api";
import { toast } from "sonner";

export interface Notification {
  id: string | number;
  type: "motivation" | "reminder" | "checkin" | "reward" | "insight";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const STORAGE_KEY = "mindrift_notifications_fallback";

const DEFAULT_NOTIFICATIONS: Notification[] = [
  { 
    id: 'mock_mot_1', 
    type: 'motivation', 
    title: 'Daily Motivation', 
    message: 'You are doing great today! Keep up the positive energy and take things one step at a time.', 
    read: false, 
    createdAt: new Date().toISOString() 
  },
  { 
    id: 'mock_rem_1', 
    type: 'reminder', 
    title: 'Task Reminder', 
    message: 'Don\'t forget to complete your scheduled wellness tasks for today.', 
    read: false, 
    createdAt: new Date(Date.now() - 3600000).toISOString() 
  },
  { 
    id: 'mock_chk_1', 
    type: 'checkin', 
    title: 'Daily Check-in', 
    message: 'Time for your daily mood check-in. Take a moment to reflect on how you are feeling.', 
    read: false, 
    createdAt: new Date(Date.now() - 7200000).toISOString() 
  }
];

function loadLocalNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_NOTIFICATIONS;
  } catch {
    return DEFAULT_NOTIFICATIONS;
  }
}

function saveLocalNotifications(notifications: Notification[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch {}
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const knownIdsRef = useRef<Set<string | number>>(new Set());
  const isFirstLoadRef = useRef(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await notificationsApi.getAll();
      let list: Notification[] = Array.isArray(data) ? data : [];
      
      // If backend returns empty, fallback to our persistent local notifications
      if (list.length === 0) {
        list = loadLocalNotifications();
      } else {
        saveLocalNotifications(list);
      }

      // Sort: newest first
      const sortedList = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      setNotifications(sortedList);

      // Check for new unread notifications to trigger a toast
      if (!isFirstLoadRef.current) {
        const newUnread = sortedList.filter(
          (n) => !n.read && !knownIdsRef.current.has(n.id)
        );
        newUnread.forEach((n) => {
          toast(n.title, {
            description: n.message,
            duration: 5000,
          });
          // Trigger shake/pulse on the bell via window event
          window.dispatchEvent(new CustomEvent("mindrift_new_notification", { detail: n }));
        });
      }

      // Update known IDs list
      sortedList.forEach((n) => knownIdsRef.current.add(n.id));
      isFirstLoadRef.current = false;

      // Update unread count
      const countData = await notificationsApi.getUnreadCount();
      setUnreadCount(countData?.count ?? sortedList.filter((n) => !n.read).length);
    } catch (err) {
      console.warn("[Notifications Hook] Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll notifications every 30 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markAsRead = async (id: string | number) => {
    // Optimistic UI update
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      saveLocalNotifications(updated);
      return updated;
    });
    setUnreadCount((c) => Math.max(0, c - 1));

    try {
      await notificationsApi.markAsRead(id);
    } catch (err) {
      console.error("[Notifications Hook] Failed to mark read:", err);
      // Revert on error
      fetchNotifications();
    }
  };

  const markAllAsRead = async () => {
    // Optimistic UI update
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      saveLocalNotifications(updated);
      return updated;
    });
    setUnreadCount(0);

    try {
      await notificationsApi.markAllAsRead();
    } catch (err) {
      console.error("[Notifications Hook] Failed to mark all read:", err);
      fetchNotifications();
    }
  };

  const deleteNotification = async (id: string | number) => {
    // Optimistic UI update
    const target = notifications.find((n) => n.id === id);
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      saveLocalNotifications(updated);
      return updated;
    });
    if (target && !target.read) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }

    try {
      await notificationsApi.delete(id);
    } catch (err) {
      console.error("[Notifications Hook] Failed to delete:", err);
      fetchNotifications();
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications,
  };
}
