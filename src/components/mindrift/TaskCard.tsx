import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, Trash2, Edit3, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScheduleTask } from "@/hooks/useSchedule";

const CATEGORY_ICONS: Record<string, string> = {
  Study: "📚",
  Exercise: "💪",
  Meditation: "🧘",
  Water: "💧",
  Sleep: "😴",
  Personal: "🌟",
  Work: "💼",
};

const PRIORITY_COLORS: Record<string, string> = {
  High: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  Medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Low: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

export function TaskCard({
  task,
  onComplete,
  onDelete,
  onEdit,
}: {
  task: ScheduleTask;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: ScheduleTask) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "group relative flex items-start gap-3 glass rounded-2xl p-4 border border-white/5 transition-all",
        task.completed && "opacity-60"
      )}
    >
      {/* Priority left bar */}
      <div
        className={cn(
          "absolute left-0 top-3 bottom-3 w-0.5 rounded-r",
          task.priority === "High"
            ? "bg-rose-400"
            : task.priority === "Medium"
            ? "bg-amber-400"
            : "bg-emerald-400"
        )}
      />

      {/* Complete toggle */}
      <button
        onClick={() => onComplete(task._id)}
        className={cn(
          "mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center",
          task.completed
            ? "bg-emerald-500 border-emerald-500"
            : "border-white/20 hover:border-emerald-400"
        )}
      >
        <AnimatePresence>
          {task.completed && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Check className="w-3 h-3 text-white" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base">{CATEGORY_ICONS[task.category] ?? "📌"}</span>
            <span
              className={cn(
                "font-semibold text-sm text-white truncate transition-all",
                task.completed && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {task.reminder && (
              <span className="text-[10px] text-violet-400">
                <Bell className="w-3 h-3 inline" />
              </span>
            )}
            <span
              className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded-full border",
                PRIORITY_COLORS[task.priority]
              )}
            >
              {task.priority}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-1.5">
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="w-3 h-3" />
            {task.time}
          </span>
          {task.description && (
            <span className="text-[11px] text-muted-foreground truncate">{task.description}</span>
          )}
        </div>
      </div>

      {/* Action buttons (hover reveal) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={() => onEdit(task)}
          className="p-1 rounded-lg text-muted-foreground hover:text-white hover:bg-white/10 transition"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onDelete(task._id)}
          className="p-1 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
