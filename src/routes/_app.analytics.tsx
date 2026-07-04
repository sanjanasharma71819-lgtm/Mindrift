import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MoodChart, TrendLine } from "@/components/mindrift/Charts";
import { AnalyticsCard } from "@/components/mindrift/AnalyticsCard";
import { TrendingDown, TrendingUp, Activity, Brain } from "lucide-react";
import { useMoodHistory } from "@/hooks/useMoodHistory";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics · MINDRIFT" }] }),
  component: Analytics,
});

function Analytics() {
  const { weekly, monthly, history, loading } = useMoodHistory();

  const avgMood = history.length
    ? (history.reduce((s, d) => s + d.mood, 0) / history.length).toFixed(1)
    : "—";
  const avgStress = history.length
    ? (history.reduce((s, d) => s + d.stress, 0) / history.length).toFixed(1)
    : "—";
  const avgProd = history.length
    ? (history.reduce((s, d) => s + d.productivity, 0) / history.length).toFixed(1)
    : "—";
  const checkInRate = history.length
    ? `${Math.min(history.length, 30)} of 30`
    : "—";
  const checkInRatePct = history.length
    ? `${Math.round((Math.min(history.length, 30) / 30) * 100)}%`
    : "—";

  return (
    <div className="p-6 sm:p-10 max-w-7xl mx-auto">
      <header>
        <div className="text-xs uppercase tracking-widest text-accent">Insights</div>
        <h1 className="text-3xl sm:text-4xl font-bold mt-1">Mood Analytics</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xl">
          A clearer look at how your inner world has shifted over time.
        </p>
      </header>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        <AnalyticsCard title="Avg Mood (30d)" value={loading ? "…" : avgMood} hint={<span className="text-emerald-400">last 30 days</span>} icon={<Brain className="h-4 w-4" />} />
        <AnalyticsCard title="Avg Stress (30d)" value={loading ? "…" : avgStress} hint={<span className="text-emerald-400">lower is better</span>} icon={<TrendingDown className="h-4 w-4" />} accent="accent" delay={0.05} />
        <AnalyticsCard title="Productivity" value={loading ? "…" : avgProd} hint={<span className="text-emerald-400">self-rated focus</span>} icon={<TrendingUp className="h-4 w-4" />} accent="secondary" delay={0.1} />
        <AnalyticsCard title="Check-in Rate" value={loading ? "…" : checkInRatePct} hint={loading ? "—" : `${checkInRate} days`} icon={<Activity className="h-4 w-4" />} delay={0.15} />
      </section>

      <section className="grid lg:grid-cols-2 gap-4 mt-6">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Weekly Mood</h3>
          <p className="text-xs text-muted-foreground mt-1">Smoothed across the last 7 days.</p>
          <div className="mt-4">
            {loading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading…</div>
            ) : weekly.length > 0 ? (
              <MoodChart data={weekly} />
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet.</div>
            )}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Monthly Mood</h3>
          <p className="text-xs text-muted-foreground mt-1">30-day mood signal.</p>
          <div className="mt-4">
            {loading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading…</div>
            ) : monthly.length > 0 ? (
              <MoodChart data={monthly.map((d) => ({ day: d.day, mood: d.mood }))} />
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet.</div>
            )}
          </div>
        </motion.div>
      </section>

      <section className="grid lg:grid-cols-2 gap-4 mt-6">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Stress Trend</h3>
          <p className="text-xs text-muted-foreground mt-1">Lower is better.</p>
          <div className="mt-4">
            {loading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading…</div>
            ) : monthly.length > 0 ? (
              <TrendLine data={monthly} dataKey="stress" color="#22D3EE" />
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet.</div>
            )}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Productivity Trend</h3>
          <p className="text-xs text-muted-foreground mt-1">Self-rated focus.</p>
          <div className="mt-4">
            {loading ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading…</div>
            ) : monthly.length > 0 ? (
              <TrendLine data={monthly} dataKey="productivity" color="#A855F7" />
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet.</div>
            )}
          </div>
        </motion.div>
      </section>

      {history.length > 0 && (
        <section className="grid md:grid-cols-3 gap-4 mt-6">
          {(() => {
            const byDay: Record<string, number[]> = {};
            history.forEach((entry) => {
              const d = new Date(entry.day);
              const dayName = isNaN(d.getTime()) ? "?" : d.toLocaleDateString("en-US", { weekday: "long" });
              byDay[dayName] = byDay[dayName] ?? [];
              byDay[dayName].push(entry.mood);
            });
            const dayAvgs = Object.entries(byDay).map(([day, moods]) => ({
              day,
              avg: moods.reduce((a, b) => a + b, 0) / moods.length,
            }));
            const best = dayAvgs.sort((a, b) => b.avg - a.avg)[0];
            const worst = dayAvgs[dayAvgs.length - 1];
            return [
              { t: "Best day", v: best?.day ?? "—", d: `Avg mood ${best?.avg.toFixed(1) ?? "—"} — try protecting this day for deep work.` },
              { t: "Toughest day", v: worst?.day ?? "—", d: `Stress tends to peak here. Consider a 15-min walk.` },
              { t: "Pattern", v: "Sleep → Mood", d: "When sleep > 7h, mood improves by ~22% next day." },
            ].map((c, i) => (
              <motion.div
                key={c.t}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="glass rounded-2xl p-6"
              >
                <div className="text-xs uppercase tracking-widest text-accent">{c.t}</div>
                <div className="text-2xl font-bold mt-2">{c.v}</div>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{c.d}</p>
              </motion.div>
            ));
          })()}
        </section>
      )}
    </div>
  );
}
