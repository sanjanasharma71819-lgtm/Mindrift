import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Clock,
  Brain,
  Trophy,
  Sparkles,
  Trash2,
  CheckSquare,
  Cpu,
  Zap,
  BellRing,
  RefreshCw,
} from "lucide-react";
import { useNotifications, type Notification } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({ meta: [{ title: "AI Wellness Hub · MINDRIFT" }] }),
  component: NotificationsPage,
});

type FilterKey = "all" | "insight" | "motivation" | "reminder" | "reward" | "checkin";

const CATEGORIES = [
  { key: "all" as FilterKey,        label: "All Updates",    emoji: "✨", icon: Sparkles, color: "text-violet-400",  border: "border-violet-500/30",  bg: "bg-violet-500/10",  glow: "shadow-[0_0_20px_rgba(139,92,246,0.2)]"  },
  { key: "insight" as FilterKey,    label: "AI Insights",    emoji: "🤖", icon: Cpu,      color: "text-cyan-400",    border: "border-cyan-500/30",    bg: "bg-cyan-500/10",    glow: "shadow-[0_0_20px_rgba(6,182,212,0.2)]"   },
  { key: "motivation" as FilterKey, label: "Motivation",     emoji: "❤️", icon: Heart,    color: "text-rose-400",    border: "border-rose-500/30",    bg: "bg-rose-500/10",    glow: "shadow-[0_0_20px_rgba(244,63,94,0.2)]"   },
  { key: "reminder" as FilterKey,   label: "Reminders",      emoji: "⏰", icon: Clock,    color: "text-blue-400",    border: "border-blue-500/30",    bg: "bg-blue-500/10",    glow: "shadow-[0_0_20px_rgba(59,130,246,0.2)]"  },
  { key: "reward" as FilterKey,     label: "Rewards",        emoji: "🏆", icon: Trophy,   color: "text-amber-400",   border: "border-amber-500/30",   bg: "bg-amber-500/10",   glow: "shadow-[0_0_20px_rgba(245,158,11,0.2)]"  },
  { key: "checkin" as FilterKey,    label: "Mood Check-ins", emoji: "😊", icon: Brain,    color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10", glow: "shadow-[0_0_20px_rgba(16,185,129,0.2)]"  },
];

function getCfg(type: string) {
  return CATEGORIES.find((c) => c.key === type) ?? CATEGORIES[0];
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffH = (now.getTime() - d.getTime()) / 3600000;
    if (diffH < 1) return Math.round(diffH * 60) + "m ago";
    if (diffH < 24) return Math.round(diffH) + "h ago";
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch { return ""; }
}

// ── Skeleton ────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="h-24 rounded-2xl bg-white/[0.03] border border-white/5 animate-pulse flex gap-4 p-5">
      <div className="w-10 h-10 rounded-2xl bg-white/10 flex-shrink-0" />
      <div className="flex-1 space-y-2 pt-1">
        <div className="h-3 w-2/3 bg-white/10 rounded" />
        <div className="h-2 w-full bg-white/10 rounded" />
        <div className="h-2 w-1/2 bg-white/10 rounded" />
      </div>
    </div>
  );
}

// ── Empty State ─────────────────────────────────────────────────────────────
function EmptySection({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-5 rounded-2xl border border-dashed border-white/10 text-muted-foreground text-sm">
      <BellRing className="w-4 h-4 opacity-40" />
      <span>No {label.toLowerCase()} notifications yet. We'll alert you when something arrives.</span>
    </div>
  );
}

// ── Notification Card ────────────────────────────────────────────────────────
function NotifCard({ n, onRead, onDelete }: { n: Notification; onRead: () => void; onDelete: () => void }) {
  const cfg = getCfg(n.type);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 80, scale: 0.95, transition: { duration: 0.2 } }}
      whileHover={{ scale: 1.012, y: -1 }}
      onClick={() => !n.read && onRead()}
      className={cn(
        "group relative flex gap-4 p-5 rounded-2xl border border-white/5 border-l-[3px] cursor-pointer transition-shadow backdrop-blur-sm",
        cfg.border,
        n.read ? "bg-white/[0.02]" : cfg.bg + " " + cfg.glow
      )}
    >
      <div className={cn("flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center border", cfg.bg, cfg.border)}>
        <cfg.icon className={cn("w-4 h-4", cfg.color)} />
      </div>

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-start justify-between gap-3">
          <span className={cn("text-sm leading-snug", n.read ? "font-medium text-white/75" : "font-bold text-white")}>
            {n.title}
          </span>
          <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-0.5">{formatTime(n.createdAt)}</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{n.message}</p>
        <span className={cn("inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border", cfg.bg, cfg.border, cfg.color)}>
          {cfg.emoji} {cfg.label}
        </span>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition"
        title="Delete"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      {!n.read && (
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={cn("absolute top-4 right-4 w-2 h-2 rounded-full", cfg.color.replace("text-", "bg-"))}
        />
      )}
    </motion.div>
  );
}

// ── Category Section ─────────────────────────────────────────────────────────
function CategorySection({
  cat,
  notifications,
  markAsRead,
  deleteNotification,
}: {
  cat: typeof CATEGORIES[number];
  notifications: Notification[];
  markAsRead: (id: string | number) => void;
  deleteNotification: (id: string | number) => void;
}) {
  const list = notifications.filter((n) => n.type === cat.key);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Section Header */}
      <div className={cn("flex items-center gap-3 px-1")}>
        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center border text-lg", cat.bg, cat.border)}>
          {cat.emoji}
        </div>
        <div className="flex-1">
          <h3 className={cn("text-sm font-bold tracking-tight", cat.color)}>{cat.label}</h3>
          <p className="text-[10px] text-muted-foreground">{list.length} notification{list.length !== 1 ? "s" : ""}</p>
        </div>
        {list.filter((n) => !n.read).length > 0 && (
          <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold border", cat.bg, cat.border, cat.color)}>
            {list.filter((n) => !n.read).length} new
          </span>
        )}
      </div>

      {/* Cards or empty */}
      {list.length === 0 ? (
        <EmptySection label={cat.label} />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout">
            {list.map((n) => (
              <NotifCard
                key={n.id}
                n={n}
                onRead={() => markAsRead(n.id)}
                onDelete={() => deleteNotification(n.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.section>
  );
}

// ── AI Insight Highlight ──────────────────────────────────────────────────────
function AiInsightHighlight({ notification }: { notification: Notification | undefined }) {
  if (!notification) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="relative rounded-3xl p-6 overflow-hidden border border-cyan-500/20 bg-gradient-to-br from-cyan-950/60 via-violet-950/40 to-purple-950/60 backdrop-blur-xl shadow-[0_0_60px_rgba(6,182,212,0.12)]"
    >
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
      <div className="relative flex items-start gap-4">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
        >
          <Cpu className="w-5 h-5 text-cyan-400" />
        </motion.div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Latest AI Insight</span>
            <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
              <Zap className="w-3 h-3 text-cyan-400" />
            </motion.div>
          </div>
          <p className="text-white/90 text-sm font-medium leading-relaxed">"{notification.message}"</p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
function NotificationsPage() {
  const [view, setView] = useState<"sections" | "all">("sections");
  const [filter, setFilter] = useState<FilterKey>("all");
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification, refresh } = useNotifications();

  const aiInsight = notifications.find((n) => n.type === "insight");
  const filtered = filter === "all" ? notifications : notifications.filter((n) => n.type === filter);
  const SECTION_CATS = CATEGORIES.slice(1); // skip "all" — show dedicated sections

  return (
    <div className="min-h-screen p-4 sm:p-8 max-w-4xl mx-auto space-y-8 pb-24">

      {/* ── Header ── */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative glass-strong rounded-3xl p-8 overflow-hidden border border-white/10 shadow-elegant"
      >
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-cyan-500/8 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-violet-400">
              <motion.div animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
                <Sparkles className="w-3.5 h-3.5" />
              </motion.div>
              AI Wellness Hub
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Your Wellness Updates</h1>
            <p className="text-sm text-muted-foreground max-w-md">
              Personalized wellness insights and AI-powered notifications, curated just for you.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={refresh}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-muted-foreground hover:text-white transition"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            {unreadCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-semibold hover:bg-violet-500/20 transition-colors"
              >
                <CheckSquare className="w-4 h-4" />
                Mark all read
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-violet-500 text-white text-[10px] font-bold">{unreadCount}</span>
              </motion.button>
            )}
          </div>
        </div>
      </motion.header>

      {/* ── Latest AI Insight Highlight ── */}
      <AiInsightHighlight notification={aiInsight} />

      {/* ── View Toggle ── */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setView("sections")}
          className={cn("px-4 py-2 rounded-xl text-xs font-semibold border transition-all", view === "sections" ? "bg-violet-500/10 border-violet-500/30 text-violet-300" : "bg-white/[0.03] border-white/5 text-muted-foreground hover:text-white")}
        >
          By Category
        </button>
        <button
          onClick={() => setView("all")}
          className={cn("px-4 py-2 rounded-xl text-xs font-semibold border transition-all", view === "all" ? "bg-violet-500/10 border-violet-500/30 text-violet-300" : "bg-white/[0.03] border-white/5 text-muted-foreground hover:text-white")}
        >
          All ({notifications.length})
        </button>
      </div>

      {/* ── Loading Skeleton ── */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* ── By Category View ── */}
      {!loading && view === "sections" && (
        <div className="space-y-10">
          {SECTION_CATS.map((cat) => (
            <CategorySection
              key={cat.key}
              cat={cat}
              notifications={notifications}
              markAsRead={markAsRead}
              deleteNotification={deleteNotification}
            />
          ))}
        </div>
      )}

      {/* ── All / Filter View ── */}
      {!loading && view === "all" && (
        <div className="space-y-6">
          {/* Filter pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map((cat, i) => {
              const active = filter === cat.key;
              return (
                <motion.button
                  key={cat.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setFilter(cat.key)}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all",
                    active ? cat.bg + " " + cat.border + " " + cat.color + " " + cat.glow : "border-white/5 text-muted-foreground bg-white/[0.03] hover:bg-white/[0.07] hover:text-white"
                  )}
                >
                  <span>{cat.emoji}</span>
                  {cat.label}
                  {cat.key !== "all" && (
                    <span className={cn("ml-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold", active ? "bg-white/20 text-white" : "bg-white/5")}>
                      {notifications.filter((n) => n.type === cat.key).length}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Notification List */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                <BellRing className="w-8 h-8 text-violet-400 opacity-60" />
              </div>
              <p className="text-sm font-semibold text-white">No notifications here yet</p>
              <p className="text-xs text-muted-foreground max-w-xs">We'll notify you when something important comes up.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((n) => (
                  <NotifCard
                    key={n.id}
                    n={n}
                    onRead={() => markAsRead(n.id)}
                    onDelete={() => deleteNotification(n.id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
