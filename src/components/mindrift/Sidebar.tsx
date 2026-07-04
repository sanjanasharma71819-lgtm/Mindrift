import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Trophy,
  User,
  Brain,
  LogOut,
  Bell,
  Settings,
  Sparkles,
  Heart,
  CalendarDays,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDashboard } from "@/hooks/useDashboard";
import { useProfile } from "@/hooks/useProfile";
import { useNotifications } from "@/hooks/useNotifications";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { GestureOverlay } from "@/components/mindrift/GestureOverlay";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/mood", label: "Mood Tracker", icon: Heart },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/rewards", label: "Gamification", icon: Trophy },
  { to: "/notifications", label: "Notifications", icon: Bell, hasNotif: true },
  { to: "/profile", label: "Settings", icon: User },
] as const;

export function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { stats } = useDashboard();
  const { profile } = useProfile();
  const { unreadCount } = useNotifications();
  const [bellPulse, setBellPulse] = useState(false);

  const xpPct =
    stats.xp.nextLevel > 0
      ? Math.round((stats.xp.value / stats.xp.nextLevel) * 100)
      : 0;

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((w: string) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "Me";

  // Trigger pulse animation when new notifications arrive
  useEffect(() => {
    const handler = () => {
      setBellPulse(true);
      setTimeout(() => setBellPulse(false), 2000);
    };
    window.addEventListener("mindrift_new_notification", handler);
    return () => window.removeEventListener("mindrift_new_notification", handler);
  }, []);

  function handleSignOut() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return (
    <aside className="hidden md:flex md:w-64 shrink-0 flex-col glass-strong border-r border-border h-screen sticky top-0 p-5">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 mb-10">
        <div className="h-10 w-10 rounded-xl gradient-primary grid place-items-center shadow-glow">
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="font-bold text-lg leading-none">MINDRIFT</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
            Insight Engine
          </div>
        </div>
      </Link>

      <div className="flex-1 overflow-y-auto pr-1 -mr-1 custom-scrollbar space-y-6">
        {/* Nav */}
      <nav className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon, ...rest }) => {
          const active = pathname === to;
          const hasNotif = "hasNotif" in rest && rest.hasNotif;

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group",
                active
                  ? "gradient-primary text-white shadow-glow"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              {/* Icon with conditional bell animation */}
              <motion.div
                animate={
                  hasNotif && bellPulse
                    ? { rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.2, 1] }
                    : {}
                }
                transition={{ duration: 0.5 }}
                className="relative"
              >
                <Icon className="h-4 w-4 flex-shrink-0" />

                {/* Notification badge on bell icon */}
                {hasNotif && unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 min-w-[16px] h-4 rounded-full bg-violet-500 text-white text-[9px] font-bold flex items-center justify-center px-1 leading-none shadow-glow"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </motion.span>
                )}

                {/* Pulse ring for new notification */}
                {hasNotif && bellPulse && (
                  <motion.span
                    className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-violet-500/50"
                    animate={{ scale: [1, 2.5], opacity: [0.8, 0] }}
                    transition={{ duration: 1, repeat: 2 }}
                  />
                )}
              </motion.div>

              <span className="flex-1">{label}</span>

              {/* Sparkle on unread */}
              {hasNotif && unreadCount > 0 && !active && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-3 w-3 text-violet-400" />
                </motion.div>
              )}
            </Link>
          );
        })}
        </nav>

        {/* Futuristic Widgets */}
        <div className="space-y-3 pt-2">
          {/* Gesture Recognition */}
          <GestureOverlay />

          {/* Today Summary */}
          <div className="glass p-3 rounded-xl border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-xl pointer-events-none" />
             <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-2 relative z-10">Today's Summary</div>
             <div className="flex gap-2 relative z-10">
               <div className="flex-1 bg-white/5 rounded-lg p-2 text-center border border-white/5 transition-colors hover:bg-white/10">
                  <div className="text-[10px] text-muted-foreground mb-0.5">Stress</div>
                  <div className="text-xs font-bold text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">Low</div>
               </div>
               <div className="flex-1 bg-white/5 rounded-lg p-2 text-center border border-white/5 transition-colors hover:bg-white/10">
                  <div className="text-[10px] text-muted-foreground mb-0.5">Focus</div>
                  <div className="text-xs font-bold text-primary drop-shadow-[0_0_8px_rgba(108,99,255,0.5)]">85%</div>
               </div>
             </div>
          </div>

          {/* AI Learning Status */}
          <div className="glass-strong p-3 rounded-xl border border-primary/20 shadow-glow relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-primary/10 to-accent/10 opacity-50 pointer-events-none transition-opacity group-hover:opacity-80" />
             <div className="relative z-10 flex items-center justify-between">
                <div>
                   <div className="text-[10px] uppercase text-accent font-bold mb-0.5 flex items-center gap-1 drop-shadow-[0_0_5px_rgba(0,212,255,0.8)]">
                      <Sparkles className="w-3 h-3 animate-pulse" /> AI Learning
                   </div>
                   <div className="text-[9px] text-muted-foreground">Adapting to your mood</div>
                </div>
                <div className="h-6 w-6 rounded-full border border-accent/50 flex items-center justify-center animate-pulse-glow">
                   <Brain className="w-3 h-3 text-accent" />
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* XP bar */}
      <div className="mt-auto glass rounded-xl p-4 space-y-3">
        <div>
          <div className="text-xs text-muted-foreground mb-1.5">
            Level {stats.xp.level} · {stats.xp.value.toLocaleString()} XP
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full gradient-accent transition-all duration-700"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>

        {/* User info row */}
        <div className="flex items-center gap-2.5 pt-1">
          <div className="h-8 w-8 rounded-lg gradient-primary grid place-items-center text-white text-xs font-bold shadow-glow shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium truncate">
              {profile?.name ?? "—"}
            </div>
            <div className="text-[10px] text-muted-foreground truncate">
              {profile?.email ?? ""}
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
