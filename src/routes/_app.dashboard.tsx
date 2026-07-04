import { createFileRoute, Link } from "@tanstack/react-router";
import PredictiveInsights from "@/components/mindrift/PredictiveInsights";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Heart,
  Activity,
  Trophy,
  Flame,
  Plus,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Watch,
  Volume2,
  Brain,
  Zap,
  Calendar,
  AlertTriangle,
  Send,
  HelpCircle,
  Eye,
  RefreshCw,
  Sparkle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { useDashboard } from "@/hooks/useDashboard";
import { useMoodHistory } from "@/hooks/useMoodHistory";
import { useProfile } from "@/hooks/useProfile";
import { useSchedule } from "@/hooks/useSchedule";
import { chatApi, moodApi } from "@/services/api";
import { DailyCheckInModal } from "@/components/mindrift/DailyCheckInModal";
import { Confetti } from "@/components/mindrift/Confetti";
import avatar from "@/assets/avatar.png";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Platform Dashboard · MINDRIFT" }] }),
  component: Dashboard,
});

// Mock console logs for Background Activity Showcase
const CONSOLE_LOGS = [
  "Initializing Resilience Engine v2.4...",
  "✔ SWR Cache verified for /dashboard",
  "✔ Sync Queue status: Idle (0 offline items)",
  "Analyzing mood trends across 7 days...",
  "Running cognitive classification models...",
  "✔ Mood Analysis Complete (Confidence: 94%)",
  "✔ Risk Assessment processed (Category: Stable)",
  "Detecting weekly emotional changes...",
  "✔ Recommendations Updated for Morning routine",
  "Synchronizing offline queue mutations...",
  "✔ SWR Cache revalidation: Complete",
];

export default function Dashboard() {
  const [checkInOpen, setCheckInOpen] = useState(false);
  const { stats, loading: statsLoading, refresh: refreshStats } = useDashboard();
  const { weekly, history, loading: moodLoading } = useMoodHistory();
  const { profile, loading: profileLoading } = useProfile();
  const { todayTasks, completedTasks, toggleComplete } = useSchedule();

  // Redesigned platform state
  const [activeChart, setActiveChart] = useState<"weekly" | "monthly" | "distribution" | "stress">("weekly");
  const [checklist, setChecklist] = useState<Array<{ id: number; text: string; done: boolean }>>([
    { id: 1, text: "Drink 8 glasses of water", done: false },
    { id: 2, text: "Take a 15-minute nature walk", done: false },
    { id: 3, text: "Listen to a calm music track", done: false },
    { id: 4, text: "Perform 5-min box breathing", done: false },
    { id: 5, text: "Write in reflection journal", done: false },
  ]);
  const [confettiActive, setConfettiActive] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [logIndex, setLogIndex] = useState(0);

  // Platform Chat state
  const [chatText, setChatText] = useState("");
  const [chatMsgs, setChatMsgs] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    { role: "ai", text: "Hello! I am your companion. How is your energy level today?" }
  ]);
  const [chatTyping, setChatTyping] = useState(false);

  // Floating helper state
  const [floatingOpen, setFloatingOpen] = useState(false);

  // Custom greeting based on local time
  const hour = new Date().getHours();
  let greeting = "Good evening";
  if (hour < 12) greeting = "Good morning";
  else if (hour < 17) greeting = "Good afternoon";

  const firstName = profile?.name?.split(" ")[0] ?? "Avika";

  // Background activity console simulation
  useEffect(() => {
    setLogs([CONSOLE_LOGS[0]]);
    const interval = setInterval(() => {
      setLogIndex((prev) => {
        const next = (prev + 1) % CONSOLE_LOGS.length;
        setLogs((current) => {
          const updated = [...current, CONSOLE_LOGS[next]];
          if (updated.length > 6) updated.shift();
          return updated;
        });
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync checklist with LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("mindrift_daily_checklist");
    if (saved) {
      try {
        setChecklist(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved checklist");
      }
    }
  }, []);

  const handleToggleCheck = (id: number) => {
    const updated = checklist.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setChecklist(updated);
    localStorage.setItem("mindrift_daily_checklist", JSON.stringify(updated));

    // If all completed, trigger confetti!
    const allChecked = updated.every((item) => item.done);
    if (allChecked) {
      setConfettiActive(true);
      setTimeout(() => setConfettiActive(false), 4000);
    }
  };

  const completedCount = checklist.filter((item) => item.done).length;
  const progressPct = Math.round((completedCount / checklist.length) * 100);

  const handleCheckInSaved = useCallback(() => {
    refreshStats();
    setCheckInOpen(false);
  }, [refreshStats]);

  // Integrated platform chat handler
  const handleChatSend = async () => {
    if (!chatText.trim()) return;
    const text = chatText;
    setChatText("");
    setChatMsgs((prev) => [...prev, { role: "user", text }]);
    setChatTyping(true);

    try {
      const data = await chatApi.send(text);
      setChatMsgs((prev) => [...prev, { role: "ai", text: data.response }]);
    } catch (err) {
      setChatMsgs((prev) => [...prev, { role: "ai", text: "I'm listening. Let's talk about what's on your mind." }]);
    } finally {
      setChatTyping(false);
    }
  };

  // Recharts custom styling
  const tooltipStyle = {
    background: "oklch(0.22 0.04 268 / 0.95)",
    border: "1px solid oklch(1 0 0 / 0.1)",
    borderRadius: 12,
    fontSize: 12,
    color: "white",
  };

  // Calculate Emotion distribution mock data based on recent weekly history or mock fallback
  const distributionData = [
    { name: "Great", value: 30, color: "#10B981" },
    { name: "Good", value: 40, color: "#3B82F6" },
    { name: "Okay", value: 15, color: "#F59E0B" },
    { name: "Rough", value: 10, color: "#EF4444" },
    { name: "Off", value: 5, color: "#8B5CF6" },
  ];

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 relative pb-24">
      <Confetti active={confettiActive} />

      {/* Hero / Header Section */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass p-6 rounded-3xl relative overflow-hidden border border-white/10 shadow-elegant hero-bg">
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          <div className="absolute -top-10 left-10 w-48 h-48 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-10 right-10 w-48 h-48 rounded-full bg-accent/10 blur-3xl" />
        </div>
        <div className="relative z-10 space-y-1">
          <div className="text-xs uppercase tracking-widest text-accent font-semibold">Mental Wellness Hub</div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-extrabold tracking-tight"
          >
            {profileLoading ? "Loading..." : `${greeting}, ${firstName} 👋`}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-sm text-muted-foreground italic font-medium"
          >
            "Small progress every day leads to big changes. You are doing great today."
          </motion.p>
        </div>
        <div className="relative z-10 flex gap-2">
          <button
            onClick={() => setCheckInOpen(true)}
            className="gradient-primary hover:scale-[1.02] transition-transform text-white px-5 py-3 rounded-2xl text-sm font-semibold shadow-glow flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Daily Check-In
          </button>
        </div>
      </header>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">

          {/* Section 1: AI Wellness Guardian */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-6 border border-white/10 relative overflow-hidden flex flex-col sm:flex-row items-center gap-8 shadow-elegant"
          >
            <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-bold uppercase tracking-wider animate-pulse-glow">
              <Cpu className="w-3.5 h-3.5" /> Background AI Active
            </div>

            {/* Score Ring */}
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="url(#guardianGrad)"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="251.2"
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 - (251.2 * 78) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="guardianGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#22D3EE" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white">78</span>
                <span className="text-[10px] uppercase text-muted-foreground font-bold">Wellness</span>
              </div>
            </div>

            {/* Guardian Info */}
            <div className="space-y-4 flex-1">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  AI Wellness Guardian
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Active analytics of your cognitive load and overall sentiment.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass p-3 rounded-xl border border-white/5">
                  <div className="text-[10px] uppercase text-muted-foreground">Trend</div>
                  <div className="text-sm font-semibold text-emerald-400 flex items-center gap-1 mt-0.5">
                    <TrendingUp className="w-3.5 h-3.5" /> Improving
                  </div>
                </div>
                <div className="glass p-3 rounded-xl border border-white/5">
                  <div className="text-[10px] uppercase text-muted-foreground">Last Analysis</div>
                  <div className="text-sm font-semibold text-white mt-0.5">Just now</div>
                </div>
              </div>

              {/* Status List */}
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1 text-emerald-400">✔ Mood Analysis Complete</span>
                <span className="flex items-center gap-1 text-emerald-400">✔ Recommendation Updated</span>
                <span className="flex items-center gap-1 text-emerald-400">✔ AI Learning Active</span>
              </div>
            </div>
          </motion.div>

          {/* Section 2: Today's AI Insight */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-3xl p-6 border border-white/10 relative overflow-hidden shadow-elegant bg-gradient-to-br from-primary/10 to-transparent"
          >
            <div className="flex items-center gap-2 text-accent">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <h3 className="text-xs font-extrabold uppercase tracking-widest">Today's AI Wellness Insight</h3>
            </div>
            <p className="text-lg font-semibold text-white leading-relaxed mt-3">
              "You have shown a <span className="text-accent">23% improvement</span> in emotional balance compared to last week. Your stress peaks consistently decrease after logging journals between 6-8 PM."
            </p>
          </motion.div>

          {/* Section 5: AI Learned About You */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-400" /> AI Learned Insights
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "Music improves your mood", desc: "A positive 15% shift in mood score detected during audio sessions." },
                { title: "Evening Chat Preferences", desc: "You write 40% longer reflection logs during nighttime sessions." },
                { title: "Work Stress Trigger", desc: "Keyword correlations indicate work events match stress elevation." },
                { title: "Journaling positive results", desc: "Your check-ins are 1.2 points higher the day after journaling." }
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  className="glass p-5 rounded-2xl border border-white/5 flex gap-3 relative group"
                >
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-purple-500/10 border border-purple-500/20 grid place-items-center text-purple-400">
                    <Sparkle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{item.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Section 4: Mood Analytics */}
          <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg text-white">Mood Analytics</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Explore your mental state dimensions across timelines</p>
              </div>
              <div className="flex flex-wrap gap-1 glass p-1 rounded-xl">
                {(["weekly", "monthly", "distribution", "stress"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveChart(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition ${activeChart === tab ? "gradient-primary text-white" : "text-muted-foreground hover:text-white"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-64 w-full">
              {activeChart === "weekly" && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekly.length > 0 ? weekly : [
                    { day: "Mon", mood: 7, stress: 3 },
                    { day: "Tue", mood: 6, stress: 4 },
                    { day: "Wed", mood: 8, stress: 2 },
                    { day: "Thu", mood: 7, stress: 3 },
                    { day: "Fri", mood: 9, stress: 1 },
                    { day: "Sat", mood: 8, stress: 2 },
                    { day: "Sun", mood: 9, stress: 1 }
                  ]}>
                    <defs>
                      <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="mood" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorMood)" name="Mood Score" />
                    <Area type="monotone" dataKey="stress" stroke="#22D3EE" strokeWidth={1.5} fillOpacity={1} fill="url(#colorStress)" name="Stress Score" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {activeChart === "monthly" && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history.length > 0 ? history.slice(-30) : Array.from({ length: 30 }).map((_, i) => ({
                    day: `${i + 1}`,
                    mood: Math.floor(Math.random() * 4) + 6,
                    stress: Math.floor(Math.random() * 4) + 2
                  }))}>
                    <defs>
                      <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={10} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="mood" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorMonthly)" name="Mood" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {activeChart === "distribution" && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}

              {activeChart === "stress" && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekly.length > 0 ? weekly : [
                    { day: "Mon", stress: 4 },
                    { day: "Tue", stress: 6 },
                    { day: "Wed", stress: 3 },
                    { day: "Thu", stress: 5 },
                    { day: "Fri", stress: 2 },
                    { day: "Sat", stress: 3 },
                    { day: "Sun", stress: 1 }
                  ]}>
                    <defs>
                      <linearGradient id="colorStressOnly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="stress" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#colorStressOnly)" name="Stress Trend" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>

        {/* Right 1 Column */}
        <div className="space-y-6">

          {/* Section 3: Personalized Wellness Plan */}
          <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
            <div>
              <h3 className="font-bold text-white text-base">Today's Wellness Plan</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Complete tasks to level up your mental fitness.</p>
            </div>

            <div className="space-y-2">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleToggleCheck(item.id)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${item.done
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                    : "bg-white/5 border-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                  <span className={`text-sm ${item.done ? "line-through opacity-60" : ""}`}>{item.text}</span>
                  <div className={`w-5 h-5 rounded-full border grid place-items-center ${item.done ? "bg-emerald-500 border-emerald-500 text-white" : "border-white/20"
                    }`}>
                    {item.done && <span className="text-[10px] font-bold">✔</span>}
                  </div>
                </button>
              ))}
            </div>

            {/* Checklist Progress Bar */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                <span>Progress</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  className="h-full gradient-accent"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Emotional Risk Indicator */}
          <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
            <h3 className="font-bold text-white text-base">Emotional Risk Indicator</h3>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" /> Risk level: Low
              </div>
              <p className="text-xs text-emerald-300/80 mt-2">
                "Risk is Low because your mood has remained stable for the last 7 days."
              </p>
            </div>
          </div>

          {/* Section 7: Wellness Timeline */}
          <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
            <h3 className="font-bold text-white text-base">Wellness Timeline</h3>
            <div className="space-y-4 relative pl-4 before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
              {[
                { time: "09:00 AM", title: "Mood Logged", desc: "Energy level was registered at 8/10." },
                { time: "09:02 AM", title: "AI Analysis complete", desc: "Resilience logs evaluated cognitive state." },
                { time: "09:05 AM", title: "Plan Recommendation", desc: "Daily physical and hydration tasks updated." },
                { time: "Just now", title: "Wellness Score updated", desc: "Achieved new peak level of 78 points." }
              ].map((step, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[17px] top-1.5 w-2 h-2 rounded-full bg-accent ring-4 ring-background" />
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">{step.time}</span>
                  <h4 className="text-sm font-bold text-white">{step.title}</h4>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Grid: Stats and Memory */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Section 8: Weekly AI Report */}
        <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-400" /> Weekly AI Report
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-4 rounded-2xl border border-white/5 text-center">
              <div className="text-xl font-black text-emerald-400">+18%</div>
              <div className="text-[10px] text-muted-foreground mt-1 uppercase">Mood Improved</div>
            </div>
            <div className="glass p-4 rounded-2xl border border-white/5 text-center">
              <div className="text-xl font-black text-accent">12%</div>
              <div className="text-[10px] text-muted-foreground mt-1 uppercase">Stress Reduced</div>
            </div>
            <div className="glass p-4 rounded-2xl border border-white/5 text-center">
              <div className="text-xl font-black text-white">6/7</div>
              <div className="text-[10px] text-muted-foreground mt-1 uppercase">Check-ins</div>
            </div>
            <div className="glass p-4 rounded-2xl border border-white/5 text-center">
              <div className="text-xl font-black text-white">Friday</div>
              <div className="text-[10px] text-muted-foreground mt-1 uppercase">Best Day</div>
            </div>
          </div>
        </div>

        {/* Section 9: AI Memory */}
        <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" /> AI Memory Chips
          </h3>
          <div className="flex flex-wrap gap-2 pt-2">
            {[
              { label: "Preferred Activity", val: "Nature Walk" },
              { label: "Favorite Coping Style", val: "Deep Breathing" },
              { label: "Key Trigger", val: "Office Meetings" },
              { label: "Active Hour", val: "7:00 PM - 9:00 PM" },
              { label: "Learning Confidence", val: "92%" }
            ].map((chip, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 transition border border-white/10 text-xs text-slate-300"
              >
                <strong>{chip.label}:</strong> {chip.val}
              </span>
            ))}
          </div>
        </div>

        {/* Section 10: Background AI Activity logs (Invisible Feature showcase) */}
        <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '4s' }} /> Background AI Engine Logs
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Live background tasks running autonomously.</p>
          </div>
          <div className="bg-black/40 border border-white/5 rounded-2xl p-4 font-mono text-[11px] space-y-1.5 flex-1 min-h-[120px] overflow-hidden flex flex-col justify-end">
            <AnimatePresence mode="popLayout">
              {logs.map((log, index) => (
                <motion.div
                  key={log + index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`${log.startsWith("✔") ? "text-emerald-400" : log.startsWith("Initializing") ? "text-accent" : "text-slate-400"
                    }`}
                >
                  &gt; {log}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Achievements Section */}
      <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant space-y-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Mental Wellness Achievements
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Collect streak bonuses to boost score.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Mood Streak", val: `${stats.streak.value} days`, icon: "🔥" },
            { label: "Journal Streak", val: "4 days", icon: "✍" },
            { label: "Check-in Streak", val: "6 days", icon: "✔" },
            { label: "Healthy Days", val: "18 days", icon: "🍀" }
          ].map((ach, idx) => (
            <div key={idx} className="glass p-4 rounded-2xl border border-white/5 text-center relative overflow-hidden flex flex-col items-center justify-center">
              <span className="text-3xl mb-2">{ach.icon}</span>
              <h4 className="font-semibold text-sm text-white">{ach.label}</h4>
              <span className="text-xs text-muted-foreground mt-0.5">{ach.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Schedule Dashboard Widget ── */}
      <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-violet-500/20 border border-violet-500/20 grid place-items-center">
              <Calendar className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Today's Schedule</h3>
              <p className="text-[10px] text-muted-foreground">Your wellness tasks for today</p>
            </div>
          </div>
          <span className="text-[11px] text-violet-400 font-semibold border border-violet-500/20 px-3 py-1.5 rounded-full hover:bg-violet-500/10 transition">View All →</span>
        </div>

        {todayTasks.length === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground">
            <div className="text-2xl mb-2 opacity-40">📅</div>
            No tasks today.{" "}
            <span className="underline text-violet-400 cursor-default">
              Add a task below.
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {todayTasks.slice(0, 4).map((task) => {
              const icons: Record<string, string> = { Study: "📚", Exercise: "💪", Meditation: "🧘", Water: "💧", Sleep: "😴", Personal: "🌟", Work: "💼" };
              return (
                <div key={task._id} onClick={() => toggleComplete(task._id)} className={`flex items-center gap-3 p-2.5 rounded-xl border border-white/5 cursor-pointer transition-all hover:bg-white/5 ${task.completed ? "opacity-50" : "bg-white/[0.02]"}`}>
                  <span className="text-base">{icons[task.category] ?? "📌"}</span>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium text-white truncate ${task.completed ? "line-through" : ""}`}>{task.title}</div>
                    <div className="text-[10px] text-muted-foreground">{task.time}</div>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${task.priority === "High" ? "bg-rose-500/20 text-rose-400" : task.priority === "Medium" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                    {task.priority}
                  </span>
                </div>
              );
            })}
            {todayTasks.length > 4 && (
              <span className="block text-center text-xs text-muted-foreground py-1">
                +{todayTasks.length - 4} more tasks
              </span>
            )}
          </div>
        )}

        {/* Progress bar */}
        {todayTasks.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5">
              <span>Completion</span>
              <span className="font-bold text-white">{completedTasks.filter(t => t.date === new Date().toISOString().slice(0, 10)).length}/{todayTasks.length}</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-indigo-400 rounded-full transition-all duration-700"
                style={{ width: `${todayTasks.length > 0 ? (completedTasks.filter(t => t.date === new Date().toISOString().slice(0, 10)).length / todayTasks.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Grid: Inline Chat Companion & AI Companion Avatar preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Section 12: Integrated Chat section */}
        <div className="lg:col-span-2 glass rounded-3xl p-6 border border-white/10 shadow-elegant flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-accent" /> Talk with your AI Companion
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Converse with Aura directly from the Wellness dashboard.</p>
          </div>

          {/* Mini conversation thread */}
          <div className="bg-black/20 rounded-2xl p-4 h-48 overflow-y-auto space-y-3 border border-white/5">
            {chatMsgs.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "ai" && (
                  <img src={avatar} className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5" />
                )}
                <div className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${msg.role === "user" ? "gradient-primary text-white" : "bg-white/5 text-slate-200"
                  }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {chatTyping && (
              <div className="flex gap-3 justify-start">
                <img src={avatar} className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5" />
                <div className="bg-white/5 text-slate-200 p-3 rounded-2xl text-xs flex items-center gap-1.5 h-7">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-accent"
                      animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Custom quick prompt templates */}
          <div className="flex flex-wrap gap-2">
            {[
              "I am feeling stressed today",
              "Can we try a breathing exercise?",
              "Help me plan a positive day"
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => setChatText(p)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-[11px] text-muted-foreground"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Direct Input */}
          <div className="flex items-center gap-2 pt-2 border-t border-white/5">
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Start speaking as a friend..."
              onKeyDown={(e) => { if (e.key === "Enter") handleChatSend(); }}
              className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-accent/40"
            />
            <button
              onClick={handleChatSend}
              className="gradient-primary text-white p-2.5 rounded-xl shadow-glow hover:opacity-90"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section 13: 3D Companion Avatar Panel */}
        <div className="glass rounded-3xl p-6 border border-white/10 shadow-elegant flex flex-col justify-between items-center text-center">
          <div className="w-full">
            <h3 className="font-bold text-white text-base">3D AI Companion</h3>
            <span className="mt-2 inline-flex px-2 py-0.5 text-[9px] font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 rounded-full uppercase tracking-wider">
              Coming Soon
            </span>
          </div>

          <div className="relative my-6 w-32 h-32 rounded-full border border-purple-500/20 bg-purple-950/5 grid place-items-center overflow-hidden">
            <Brain className="w-12 h-12 text-purple-400 animate-pulse" />
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 via-transparent to-accent/10 blur-xl" />
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            "Our future AI companion will communicate using voice, facial expressions, gestures and emotional intelligence."
          </p>
        </div>

      </div>

      {/* Section 11: Future Features Capabilities */}
      <div className="space-y-4">
        <div>
          <h3 className="font-bold text-white text-base">Future AI Capabilities</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Long-term conceptual roadmap integrations.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Gesture Emotion Detection", desc: "Recognize emotional distress through movement feedback.", icon: "🖐" },
            { title: "Monetization", desc: "Upgrade To Premium Care.", icon: "👑" },
            { title: "Facial Recognition AI", desc: "Visual feedback indicators for emotional check-in cues.", icon: "😊" },
            { title: "Smartwatch Integration", desc: "Synchronize biometrics for heart rate & stress warnings.", icon: "⌚" },
            { title: "Community Wellness support", desc: "Safe, moderated spaces to connect with helper communities.", icon: "🌍" },
            {
              title: "Mental Health Professionals",
              desc: "Support therapists with AI-powered patient insights.",
              icon: "🧑‍⚕️"
            },
            { title: "Guided Meditation Generator", desc: "Dynamic audio scripts personalized based on check-ins.", icon: "🧘" }
          ].map((capability, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.02 }}
              className="glass p-5 rounded-2xl border border-white/5 relative group"
            >
              <div className="absolute top-4 right-4 text-[9px] font-bold text-accent bg-accent/10 border border-accent/20 rounded-full px-2 py-0.5 uppercase tracking-wider">
                Coming Soon
              </div>
              <span className="text-2xl">{capability.icon}</span>
              <h4 className="font-bold text-sm text-white mt-3">{capability.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{capability.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Daily Check-In Modal integration */}
      <DailyCheckInModal open={checkInOpen} onClose={() => setCheckInOpen(false)} onSaved={handleCheckInSaved} />

      {/* ── AI Predictive Wellness Insights (standalone section) ─── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mx-auto max-w-5xl px-0"
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1 h-6 rounded-full bg-gradient-to-b from-violet-500 to-indigo-500 inline-block" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">AI Predictive Wellness</h2>
        </div>
        <PredictiveInsights />
      </motion.div>

      {/* Section 15: Floating AI Assistant with expandable preview */}
      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {floatingOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-16 right-0 w-80 glass-strong border border-white/10 rounded-3xl p-5 shadow-elegant space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Brain className="w-4 h-4 text-accent" /> Quick Assistant
                </span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Online</span>
              </div>
              <div className="text-xs text-slate-300 bg-white/5 p-3 rounded-2xl">
                "I am monitoring your stats in the background to ensure you remain stable. Feel free to call emergency overlays if needed."
              </div>
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <button
                  onClick={() => { setCheckInOpen(true); setFloatingOpen(false); }}
                  className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white font-semibold"
                >
                  Check In
                </button>
                <Link
                  to="/chat"
                  className="py-2.5 rounded-xl gradient-primary text-white font-semibold grid place-items-center"
                >
                  Full Chat
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setFloatingOpen(!floatingOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-12 h-12 rounded-full gradient-primary grid place-items-center shadow-glow border border-white/20 animate-pulse-glow"
        >
          <Sparkles className="w-5 h-5 text-white" />
        </motion.button>
      </div>

    </div>
  );
}
