import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus, Calendar, Activity, Brain } from "lucide-react";
import { useMoodHistory } from "@/hooks/useMoodHistory";
import { DailyCheckInModal } from "@/components/mindrift/DailyCheckInModal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/mood")({
  head: () => ({ meta: [{ title: "Mood Tracker · MINDRIFT" }] }),
  component: MoodTracker,
});

function MoodTracker() {
  const [checkInOpen, setCheckInOpen] = useState(false);
  const { weekly, loading, error } = useMoodHistory();

  // Helper to interpret mood scores
  const getMoodDetails = (score: number) => {
    if (score >= 9) return { emoji: "😄", label: "Great", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    if (score >= 7) return { emoji: "🙂", label: "Good", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" };
    if (score >= 5) return { emoji: "😐", label: "Okay", color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" };
    if (score >= 3) return { emoji: "😕", label: "Off", color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" };
    return { emoji: "😣", label: "Rough", color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
  };

  return (
    <div className="min-h-screen p-4 sm:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative glass-strong rounded-3xl p-8 overflow-hidden border border-white/10 shadow-elegant"
      >
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-rose-400">
              <Heart className="w-3.5 h-3.5" />
              Mood Tracker
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">How are you feeling?</h1>
            <p className="text-sm text-muted-foreground max-w-md">
              Log your daily emotions, stress levels, and productivity to build self-awareness over time.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setCheckInOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl gradient-primary text-white text-sm font-bold shadow-glow"
          >
            <Plus className="w-4 h-4" />
            Log Mood Now
          </motion.button>
        </div>
      </motion.header>

      {/* History Grid */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-muted-foreground" /> Recent Check-ins
        </h2>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 rounded-2xl bg-white/[0.03] border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : weekly.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-dashed border-white/10">
            <div className="text-4xl mb-3 opacity-50">🌱</div>
            <h3 className="text-lg font-semibold text-white">No entries yet</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
              Start logging your mood to uncover insights about your mental wellness journey.
            </p>
            <button
              onClick={() => setCheckInOpen(true)}
              className="mt-6 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-semibold transition"
            >
              Take first step
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {weekly.slice().reverse().map((entry, idx) => {
              const details = getMoodDetails(entry.mood);
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx}
                  className={cn("glass rounded-2xl p-5 border border-white/5 relative overflow-hidden transition-all hover:bg-white/[0.03]", details.bg)}
                >
                  <div className={cn("absolute inset-y-0 left-0 w-1", details.bg.replace("bg-", "bg-").replace("/10", ""))} />
                  
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {entry.day}
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-2xl">{details.emoji}</span>
                        <span className={cn("font-bold text-lg", details.color)}>{details.label}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold flex items-center justify-end gap-1">
                        <Activity className="w-3 h-3" /> Score
                      </div>
                      <div className="text-xl font-bold text-white">{entry.mood}/10</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/5">
                    <div>
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold flex items-center gap-1">
                        <Brain className="w-3 h-3" /> Stress
                      </div>
                      <div className="text-sm font-semibold text-white mt-0.5">{entry.stress}/10</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold flex items-center gap-1">
                        <Activity className="w-3 h-3" /> Productivity
                      </div>
                      <div className="text-sm font-semibold text-white mt-0.5">{entry.productivity}/10</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <DailyCheckInModal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        onSaved={() => {
          setCheckInOpen(false);
          // Wait briefly, then location reload is the easiest way to reflect newly posted data if the hook doesn't auto-refresh on its own.
          setTimeout(() => window.location.reload(), 500);
        }}
      />
    </div>
  );
}
