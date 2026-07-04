import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Clock, CheckCircle2 } from "lucide-react";
import type { ScheduleTask } from "@/hooks/useSchedule";

const CATEGORY_ICONS: Record<string, string> = {
  Study: "📚", Exercise: "💪", Meditation: "🧘", Water: "💧",
  Sleep: "😴", Personal: "🌟", Work: "💼",
};

export function ReminderPopup({
  task,
  onDismiss,
  onSnooze,
  onComplete,
}: {
  task: ScheduleTask | null;
  onDismiss: () => void;
  onSnooze: (minutes: number) => void;
  onComplete: () => void;
}) {
  return (
    <AnimatePresence>
      {task && (
        <motion.div
          initial={{ opacity: 0, y: -80, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -80, scale: 0.9 }}
          transition={{ type: "spring", damping: 20, stiffness: 260 }}
          className="fixed top-5 right-5 z-[200] w-80 glass-strong rounded-2xl border border-white/10 shadow-elegant overflow-hidden"
        >
          {/* Shimmer accent bar */}
          <div className="h-0.5 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />

          <div className="p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, -15, 15, -10, 10, 0] }}
                  transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 2 }}
                  className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-500/30 grid place-items-center"
                >
                  <Bell className="w-4 h-4 text-violet-400" />
                </motion.div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-violet-400">
                    🔔 Reminder
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">{task.title}</div>
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Icon + description */}
            <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 mb-4">
              <span className="text-xl">{CATEGORY_ICONS[task.category] ?? "📌"}</span>
              <div>
                <div className="text-xs font-semibold text-white">{task.category}</div>
                {task.description && (
                  <div className="text-[11px] text-muted-foreground">{task.description}</div>
                )}
              </div>
              <div className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                {task.time}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={onDismiss}
                className="col-span-1 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 text-muted-foreground hover:bg-white/10 hover:text-white transition"
              >
                Dismiss
              </button>
              <button
                onClick={() => onSnooze(10)}
                className="col-span-1 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 transition"
              >
                Snooze 10m
              </button>
              <button
                onClick={onComplete}
                className="col-span-1 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20 transition flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Done
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
