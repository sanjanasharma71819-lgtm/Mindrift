import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Clock, Brain, Trophy, Sparkles, Trash2, CheckSquare } from "lucide-react";
import { Notification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string | number) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string | number) => void;
}

// Grouping helper
function groupNotifications(list: Notification[]) {
  const today: Notification[] = [];
  const yesterday: Notification[] = [];
  const earlier: Notification[] = [];

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  list.forEach((n) => {
    const time = new Date(n.createdAt).getTime();
    if (time >= startOfToday) {
      today.push(n);
    } else if (time >= startOfYesterday) {
      yesterday.push(n);
    } else {
      earlier.push(n);
    }
  });

  return { today, yesterday, earlier };
}

// Icon mapper
function getNotificationIcon(type: string) {
  switch (type) {
    case "motivation":
      return <Heart className="w-4 h-4 text-rose-400" />;
    case "reminder":
      return <Clock className="w-4 h-4 text-blue-400" />;
    case "checkin":
      return <Brain className="w-4 h-4 text-emerald-400" />;
    case "reward":
      return <Trophy className="w-4 h-4 text-amber-400" />;
    case "insight":
      return <Sparkles className="w-4 h-4 text-violet-400" />;
    default:
      return <Sparkles className="w-4 h-4 text-primary" />;
  }
}

// Glow mapper for card borders
function getCardHighlightClass(type: string, read: boolean) {
  if (read) return "border-l-transparent bg-white/[0.02]";
  switch (type) {
    case "motivation":
      return "border-l-rose-500 bg-rose-500/[0.03]";
    case "reminder":
      return "border-l-blue-500 bg-blue-500/[0.03]";
    case "checkin":
      return "border-l-emerald-500 bg-emerald-500/[0.03]";
    case "reward":
      return "border-l-amber-500 bg-amber-500/[0.03]";
    case "insight":
      return "border-l-violet-500 bg-violet-500/[0.03]";
    default:
      return "border-l-primary bg-primary/[0.03]";
  }
}

export function NotificationCenter({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
}: NotificationCenterProps) {
  const { today, yesterday, earlier } = groupNotifications(notifications);

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const renderSection = (title: string, list: Notification[]) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
          {title}
        </h4>
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {list.map((n) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 100, transition: { duration: 0.2 } }}
                whileHover={{ scale: 1.01 }}
                onClick={() => !n.read && markAsRead(n.id)}
                className={cn(
                  "relative flex gap-3.5 p-4 rounded-2xl border-l-[3px] border border-y-white/5 border-r-white/5 glass transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md",
                  getCardHighlightClass(n.type, n.read)
                )}
              >
                {/* Type Icon */}
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                  {getNotificationIcon(n.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-sm font-medium tracking-tight truncate block",
                        n.read ? "text-white/80" : "text-white font-bold"
                      )}
                    >
                      {n.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {n.message}
                  </p>
                </div>

                {/* Delete button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(n.id);
                  }}
                  className="flex-shrink-0 p-1.5 rounded-lg bg-white/5 opacity-0 group-hover:opacity-100 hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 transition"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {/* Unread circle badge */}
                {!n.read && (
                  <div className="absolute top-4 right-2 w-1.5 h-1.5 rounded-full bg-violet-400 shadow-glow" />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="relative w-full max-w-md h-full flex flex-col glass-strong border-l border-border shadow-2xl z-10"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-white">Notifications</h3>
                {unreadCount > 0 && (
                  <p className="text-xs text-violet-400 font-medium mt-0.5">
                    You have {unreadCount} unread updates
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/85 flex items-center gap-1.5 transition-colors border border-white/5"
                    title="Mark all as read"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
                    <span className="hidden sm:inline">Mark all read</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {notifications.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shadow-inner">
                    <Brain className="w-8 h-8 text-violet-400 opacity-80" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">No wellness updates yet</p>
                    <p className="text-xs text-muted-foreground max-w-[240px]">
                      We'll notify you whenever something important happens.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {renderSection("Today", today)}
                  {renderSection("Yesterday", yesterday)}
                  {renderSection("Earlier", earlier)}
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
