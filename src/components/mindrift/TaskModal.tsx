import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScheduleTask, NewTask, Priority, Category, RepeatType } from "@/hooks/useSchedule";

const CATEGORIES: Category[] = ["Study", "Exercise", "Meditation", "Water", "Sleep", "Personal", "Work"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High"];
const REPEATS: RepeatType[] = ["None", "Daily", "Weekly"];
const CAT_ICONS: Record<string, string> = {
  Study: "📚", Exercise: "💪", Meditation: "🧘", Water: "💧",
  Sleep: "😴", Personal: "🌟", Work: "💼",
};

const DEFAULT: NewTask = {
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  time: "09:00",
  priority: "Medium",
  category: "Personal",
  completed: false,
  reminder: true,
  repeat: "None",
};

export function TaskModal({
  open,
  onClose,
  onSave,
  editTask,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (task: NewTask) => void;
  editTask?: ScheduleTask | null;
}) {
  const [form, setForm] = useState<NewTask>(DEFAULT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        editTask
          ? {
              title: editTask.title,
              description: editTask.description ?? "",
              date: editTask.date,
              time: editTask.time,
              priority: editTask.priority,
              category: editTask.category,
              completed: editTask.completed,
              reminder: editTask.reminder,
              repeat: editTask.repeat,
            }
          : DEFAULT
      );
    }
  }, [open, editTask]);

  const set = <K extends keyof NewTask>(key: K, val: NewTask[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto w-full max-w-md glass-strong rounded-3xl border border-white/10 shadow-elegant overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {editTask ? "Edit Task" : "Add New Task"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Schedule your wellness activity
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-white/10 text-muted-foreground hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {/* Title */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Task Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => set("title", e.target.value)}
                    placeholder="e.g., Morning Meditation"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-white/30 transition"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Optional note..."
                    rows={2}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-white/30 transition resize-none"
                  />
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                      Date
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => set("date", e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/30 transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                      Time
                    </label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) => set("time", e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/30 transition"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Category
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => set("category", cat)}
                        className={cn(
                          "flex flex-col items-center gap-1 p-2 rounded-xl border text-xs font-medium transition",
                          form.category === cat
                            ? "bg-white/15 border-white/20 text-white"
                            : "bg-white/[0.03] border-white/5 text-muted-foreground hover:bg-white/5"
                        )}
                      >
                        <span className="text-lg">{CAT_ICONS[cat]}</span>
                        <span className="leading-none">{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Priority
                  </label>
                  <div className="flex gap-2">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => set("priority", p)}
                        className={cn(
                          "flex-1 py-2 rounded-xl border text-xs font-bold transition",
                          form.priority === p
                            ? p === "High"
                              ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                              : p === "Medium"
                              ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                              : "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                            : "bg-white/[0.03] border-white/5 text-muted-foreground hover:bg-white/5"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Repeat */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    Repeat
                  </label>
                  <div className="flex gap-2">
                    {REPEATS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => set("repeat", r)}
                        className={cn(
                          "flex-1 py-2 rounded-xl border text-xs font-medium transition",
                          form.repeat === r
                            ? "bg-white/15 border-white/20 text-white"
                            : "bg-white/[0.03] border-white/5 text-muted-foreground hover:bg-white/5"
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reminder toggle */}
                <div className="flex items-center justify-between py-1">
                  <div>
                    <div className="text-sm font-medium text-white">Enable Reminder</div>
                    <div className="text-xs text-muted-foreground">Get notified at task time</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.reminder}
                    onClick={() => set("reminder", !form.reminder)}
                    className={cn(
                      "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-white/10 transition-colors",
                      form.reminder ? "bg-accent" : "bg-white/10"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200",
                        form.reminder ? "translate-x-4" : "translate-x-0"
                      )}
                    />
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={saving || !form.title.trim()}
                  className="w-full gradient-primary text-white font-bold py-3 rounded-xl shadow-glow hover:scale-[1.01] active:scale-[0.99] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? "Saving..." : editTask ? "Save Changes" : "Add Task"}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
