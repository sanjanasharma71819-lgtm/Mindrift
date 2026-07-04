/**
 * NotificationBell.tsx
 *
 * Animated notification bell for the app header.
 * - Shows unread count badge
 * - Shakes on new notifications (via mindrift_new_notification event)
 * - Pulse ring on badge when unread > 0
 * - Opens NotificationCenter drawer on click
 */
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { Bell } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { NotificationCenter } from "./NotificationCenter";

export function NotificationBell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const controls = useAnimationControls();

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Listen for new notification events to trigger shake animation
  const handleNewNotification = useCallback(() => {
    controls.start({
      rotate: [0, -12, 12, -8, 8, -4, 4, 0],
      transition: { duration: 0.6, ease: "easeInOut" },
    });
  }, [controls]);

  useEffect(() => {
    window.addEventListener("mindrift_new_notification", handleNewNotification);
    return () => window.removeEventListener("mindrift_new_notification", handleNewNotification);
  }, [handleNewNotification]);

  return (
    <>
      <div className="relative">
        <motion.button
          animate={controls}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setDrawerOpen(true)}
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
          className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white border border-white/5 transition-colors"
        >
          <Bell className="w-5 h-5" />

          {/* Unread badge */}
          <AnimatePresence>
            {!loading && unreadCount > 0 && (
              <motion.span
                key="badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-violet-500 text-white text-[9px] font-bold flex items-center justify-center px-1 leading-none shadow-glow"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Pulse ring when unread > 0 */}
          {!loading && unreadCount > 0 && (
            <motion.span
              className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full bg-violet-500/40"
              animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </motion.button>
      </div>

      {/* Notification Drawer */}
      <NotificationCenter
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        markAsRead={markAsRead}
        markAllAsRead={markAllAsRead}
        deleteNotification={deleteNotification}
      />
    </>
  );
}
