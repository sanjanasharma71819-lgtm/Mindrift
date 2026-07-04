import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Calendar, Edit3, Settings, Bell, Shield, Heart, Clock, Brain, Trophy, Sparkles } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useDashboard } from "@/hooks/useDashboard";
import { useState } from "react";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: "Profile · MINDRIFT" }] }),
  component: Profile,
});

// Notification preference types
const NOTIFICATION_PREFS = [
  { key: "motivation", label: "Motivation Messages", icon: Heart, color: "text-rose-400", description: "Daily affirmations and encouragement" },
  { key: "checkin", label: "Mood Check-ins", icon: Brain, color: "text-emerald-400", description: "Prompts to log how you're feeling" },
  { key: "insight", label: "AI Insights", icon: Sparkles, color: "text-violet-400", description: "Personalised wellness analysis" },
  { key: "reward", label: "Reward Notifications", icon: Trophy, color: "text-amber-400", description: "When you earn streaks and badges" },
  { key: "water", label: "Water Reminders", icon: Clock, color: "text-blue-400", description: "Hydration reminders throughout the day" },
  { key: "exercise", label: "Exercise Reminders", icon: Clock, color: "text-cyan-400", description: "Movement and walk alerts" },
  { key: "meditation", label: "Meditation Reminders", icon: Clock, color: "text-purple-400", description: "Breathwork and mindfulness prompts" },
  { key: "sleep", label: "Sleep Reminders", icon: Clock, color: "text-indigo-400", description: "Wind-down and bedtime alerts" },
];

// Toggle Switch component
function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${enabled ? "bg-violet-500" : "bg-white/10"}`}
      aria-pressed={enabled}
    >
      <motion.span
        layout
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md block"
      />
    </button>
  );
}

function Profile() {
  const { profile, loading: profileLoading } = useProfile();
  const { stats, loading: statsLoading } = useDashboard();
  const [notifOpen, setNotifOpen] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NOTIFICATION_PREFS.map((p) => [p.key, true]))
  );

  const avatarInitials = profile?.avatar ?? (profile?.name ?? "U").slice(0, 2).toUpperCase();

  const togglePref = (key: string) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-6 sm:p-10 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-8 relative overflow-hidden shadow-elegant"
      >
        <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 sm:gap-8">
          <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl gradient-primary grid place-items-center text-3xl sm:text-4xl font-bold text-white shadow-glow shrink-0">
            {profileLoading ? "…" : avatarInitials}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold truncate">
              {profileLoading ? "Loading…" : profile?.name ?? "—"}
            </h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
              <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {profile?.email ?? "—"}</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Joined {profile?.joined ?? "—"}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-3 max-w-xl">{profile?.bio ?? ""}</p>
          </div>
          <button className="shrink-0 glass px-4 py-2 rounded-xl text-sm flex items-center gap-2 hover:bg-white/10">
            <Edit3 className="h-4 w-4" /> <span className="hidden sm:inline">Edit profile</span>
          </button>
        </div>
      </motion.div>

      <section className="grid sm:grid-cols-4 gap-4 mt-6">
        {[
          { l: "Level", v: statsLoading ? "…" : stats.xp.level },
          { l: "XP", v: statsLoading ? "…" : stats.xp.value.toLocaleString() },
          { l: "Streak", v: statsLoading ? "…" : `${stats.streak.value}d` },
          { l: "Best Streak", v: statsLoading ? "…" : `${stats.streak.best}d` },
        ].map((c, i) => (
          <motion.div
            key={c.l}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="glass rounded-2xl p-5"
          >
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{c.l}</div>
            <div className="text-2xl font-bold mt-2 text-gradient">{c.v}</div>
          </motion.div>
        ))}
      </section>

      <section className="grid lg:grid-cols-2 gap-4 mt-6">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Edit profile</h3>
          <div className="mt-5 space-y-4">
            {[
              { label: "Full name", value: profile?.name ?? "", textarea: false },
              { label: "Email", value: profile?.email ?? "", textarea: false },
              { label: "Short bio", value: profile?.bio ?? "", textarea: true },
            ].map((f) => (
              <div key={f.label}>
                <label className="text-xs text-muted-foreground">{f.label}</label>
                {f.textarea ? (
                  <textarea
                    rows={3}
                    defaultValue={f.value}
                    className="w-full mt-1.5 glass rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-accent/40"
                  />
                ) : (
                  <input
                    defaultValue={f.value}
                    className="w-full mt-1.5 glass rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-accent/40"
                  />
                )}
              </div>
            ))}
            <button className="gradient-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-glow">
              Save changes
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass rounded-2xl p-6">
          <h3 className="font-semibold">Settings</h3>
          <div className="mt-6 space-y-2">
            {/* Notification preferences — expandable */}
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="w-full flex items-center justify-between glass rounded-xl px-4 py-3 text-sm hover:bg-white/10"
            >
              <span className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-accent" />
                Notification preferences
              </span>
              <motion.span
                animate={{ rotate: notifOpen ? 90 : 0 }}
                className="text-muted-foreground text-sm"
              >
                →
              </motion.span>
            </button>

            {/* Expanded preferences panel */}
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  key="notif-prefs"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="glass rounded-2xl p-5 mt-1 space-y-1 border border-white/5">
                    <p className="text-xs text-muted-foreground mb-4">
                      Choose which notifications you want to receive from MINDRIFT.
                    </p>
                    {NOTIFICATION_PREFS.map((pref) => (
                      <div
                        key={pref.key}
                        className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                            <pref.icon className={`w-3.5 h-3.5 ${pref.color}`} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{pref.label}</p>
                            <p className="text-[10px] text-muted-foreground">{pref.description}</p>
                          </div>
                        </div>
                        <Toggle enabled={prefs[pref.key]} onToggle={() => togglePref(pref.key)} />
                      </div>
                    ))}
                    <p className="text-[10px] text-muted-foreground pt-2 text-center">
                      These preferences will sync with your backend settings in a future update.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {[
              { icon: Shield, label: "Privacy & data" },
              { icon: Settings, label: "Account settings" },
            ].map((row) => (
              <button key={row.label} className="w-full flex items-center justify-between glass rounded-xl px-4 py-3 text-sm hover:bg-white/10">
                <span className="flex items-center gap-2.5"><row.icon className="h-4 w-4 text-accent" /> {row.label}</span>
                <span className="text-muted-foreground">→</span>
              </button>
            ))}
          </div>
          <div className="mt-6 pt-5 border-t border-border">
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.href = "/login";
              }}
              className="text-sm text-red-400 hover:text-red-300 transition"
            >
              Sign out of account
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
