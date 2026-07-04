import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Trophy, Flame, Zap } from "lucide-react";
import { BadgeCard, RewardCard } from "@/components/mindrift/Cards";
import { useDashboard } from "@/hooks/useDashboard";
import { useMoodHistory } from "@/hooks/useMoodHistory";
import { useGamification } from "@/hooks/useGamification";

export const Route = createFileRoute("/_app/rewards")({
  head: () => ({ meta: [{ title: "Rewards · MINDRIFT" }] }),
  component: Rewards,
});

function Rewards() {
  const { stats, loading: statsLoading } = useDashboard();
  const { history, loading: moodLoading } = useMoodHistory();
  const { badges, badgesLoading } = useGamification();

  const loading = statsLoading || moodLoading || badgesLoading;
  const xpPct = stats.xp.nextLevel > 0 ? (stats.xp.value / stats.xp.nextLevel) * 100 : 0;


  const achievements = [
    { title: "Reflections logged", value: history.length, total: 100 },
    { title: "XP earned", value: stats.xp.value, total: stats.xp.nextLevel },
    { title: "Streak days", value: stats.streak.value, total: stats.streak.best || 30 },
  ];

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto">
      <header>
        <div className="text-xs uppercase tracking-widest text-accent">Growth</div>
        <h1 className="text-3xl sm:text-4xl font-bold mt-1">Rewards &amp; Streaks</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xl">
          Showing up matters. Here's what you've earned for taking care of yourself.
        </p>
      </header>

      <section className="grid lg:grid-cols-3 gap-4 mt-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-strong rounded-2xl p-6 relative overflow-hidden shadow-elegant"
        >
          <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <Trophy className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Current Level</div>
              <div className="text-2xl font-bold">
                {loading ? "Loading…" : `Level ${stats.xp.level} · Inner Explorer`}
              </div>
            </div>
          </div>
          <div className="relative mt-6">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{stats.xp.value.toLocaleString()} XP</span>
              <span>{stats.xp.nextLevel.toLocaleString()} XP</span>
            </div>
            <div className="mt-2 h-3 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpPct}%` }}
                transition={{ duration: 1.2 }}
                className="h-full gradient-accent shadow-glow"
              />
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              {stats.xp.nextLevel - stats.xp.value} XP to <strong className="text-foreground">Level {stats.xp.level + 1}</strong>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6"
        >
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-accent" />
            <h3 className="font-semibold">Current Streak</h3>
          </div>
          <div className="text-5xl font-bold text-gradient mt-4">
            {loading ? "…" : stats.streak.value}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            consecutive days · best {loading ? "…" : stats.streak.best}
          </div>
          <div className="flex gap-1 mt-5">
            {Array.from({ length: Math.max(1, Math.min(14, stats.streak.value)) }).map((_, i) => (
              <div key={i} className="flex-1 h-8 rounded gradient-primary shadow-glow opacity-90" />
            ))}
            {Array.from({ length: Math.max(0, 14 - stats.streak.value) }).map((_, i) => (
              <div key={`empty-${i}`} className="flex-1 h-8 rounded bg-white/10" />
            ))}
          </div>
        </motion.div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold flex items-center gap-2"><Zap className="h-4 w-4 text-accent" /> Active Goals</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {achievements.map((a, i) => (
            <RewardCard key={a.title} title={a.title} value={a.value} total={a.total} delay={i * 0.05} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Achievement Badges</h2>
        <p className="text-sm text-muted-foreground mt-1">Earn badges for milestones along your journey.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-5">
          {badges.map((b, i) => (
            <BadgeCard key={b.id} {...b} delay={i * 0.04} />
          ))}
          {badges.length === 0 && !badgesLoading && (
            <div className="col-span-full py-10 text-center text-muted-foreground text-sm glass rounded-2xl border border-dashed border-white/10">
              <div className="text-2xl mb-2 opacity-50">🏆</div>
              No badges unlocked yet.<br/>Keep logging your moods and completing goals to earn them!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
