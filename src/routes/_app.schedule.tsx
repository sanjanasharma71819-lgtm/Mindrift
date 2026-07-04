import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Plus, CheckCircle2, Circle } from "lucide-react";
import { useSchedule } from "@/hooks/useSchedule";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/schedule")({
  head: () => ({ meta: [{ title: "Schedule · MINDRIFT" }] }),
  component: SchedulePage,
});

function SchedulePage() {
  const { todayTasks, upcomingTasks, toggleComplete, addTask } = useSchedule();
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    await addTask({
      title: newTaskTitle.trim(),
      date: new Date().toISOString().slice(0, 10),
      time: "12:00",
      priority: "Medium",
      category: "Personal",
      completed: false,
      reminder: false,
      repeat: "None",
    });
    setNewTaskTitle("");
  };

  const icons: Record<string, string> = { 
    Study: "📚", Exercise: "💪", Meditation: "🧘", Water: "💧", Sleep: "😴", Personal: "🌟", Work: "💼" 
  };

  return (
    <div className="min-h-screen p-4 sm:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative glass-strong rounded-3xl p-8 overflow-hidden border border-white/10 shadow-elegant"
      >
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-violet-400">
              <CalendarDays className="w-3.5 h-3.5" />
              Schedule & Tasks
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Your Daily Wellness</h1>
            <p className="text-sm text-muted-foreground max-w-md">
              Manage your self-care routines, goals, and daily tasks in one place.
            </p>
          </div>
        </div>
      </motion.header>

      {/* Add Task Form */}
      <motion.form 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleAddTask} 
        className="glass rounded-2xl p-4 flex gap-3 border border-white/5 shadow-sm"
      >
        <input 
          type="text" 
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="What would you like to achieve today?"
          className="flex-1 bg-transparent border-none text-white placeholder-muted-foreground outline-none px-2"
        />
        <button 
          type="submit"
          disabled={!newTaskTitle.trim()}
          className="gradient-primary text-white p-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
        </button>
      </motion.form>

      {/* Task List */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-white">
            Today
          </h2>
          
          {todayTasks.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center border border-dashed border-white/10">
              <div className="text-3xl mb-3 opacity-50">🌱</div>
              <h3 className="text-lg font-semibold text-white">You're all caught up!</h3>
              <p className="text-sm text-muted-foreground mt-1">Enjoy your day or add a new task above.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={task._id}
                  onClick={() => toggleComplete(task._id)}
                  className={cn(
                    "glass rounded-2xl p-4 border transition-all cursor-pointer flex items-center gap-4 hover:bg-white/5",
                    task.completed ? "border-white/5 opacity-50" : "border-violet-500/20 bg-white/[0.02]"
                  )}
                >
                  <div className="text-violet-400">
                    {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                  </div>
                  <span className="text-2xl">{icons[task.category] ?? "📌"}</span>
                  <div className="flex-1 min-w-0">
                    <div className={cn("text-base font-medium text-white truncate transition-all", task.completed && "line-through")}>
                      {task.title}
                    </div>
                    <div className="text-xs text-muted-foreground flex gap-3">
                      <span>{task.time}</span>
                      <span className="capitalize">{task.category}</span>
                    </div>
                  </div>
                  <span className={cn(
                    "text-xs font-bold px-2 py-1 rounded-full",
                    task.priority === "High" ? "bg-rose-500/20 text-rose-400" : 
                    task.priority === "Medium" ? "bg-amber-500/20 text-amber-400" : 
                    "bg-emerald-500/20 text-emerald-400"
                  )}>
                    {task.priority}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
