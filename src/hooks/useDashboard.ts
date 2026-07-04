import { useEffect, useState } from "react";
import { dashboardApi, apiEvents } from "@/services/api";

export type DashboardStats = {
  mood: { value: string; emoji: string; delta: string };
  stress: { value: number; label: string; delta: string };
  xp: { value: number; level: number; nextLevel: number };
  streak: { value: number; best: number };
};

// Sensible defaults shown while loading
const DEFAULT: DashboardStats = {
  mood: { value: "—", emoji: "😌", delta: "—" },
  stress: { value: 0, label: "—", delta: "—" },
  xp: { value: 0, level: 1, nextLevel: 1000 },
  streak: { value: 0, best: 0 },
};

function normalise(data: any): DashboardStats {
  return {
    mood: {
      value: data.mood?.value ?? data.currentMood ?? "—",
      emoji: data.mood?.emoji ?? "😌",
      delta: data.mood?.delta ?? data.moodDelta ?? "—",
    },
    stress: {
      value: data.stress?.value ?? data.stressScore ?? 0,
      label: data.stress?.label ?? (data.stressScore < 40 ? "Low" : data.stressScore < 70 ? "Medium" : "High"),
      delta: data.stress?.delta ?? data.stressDelta ?? "—",
    },
    xp: {
      value: data.xp?.value ?? data.xp ?? 0,
      level: data.xp?.level ?? data.level ?? 1,
      nextLevel: data.xp?.nextLevel ?? data.nextLevelXp ?? 1000,
    },
    streak: {
      value: data.streak?.value ?? data.streak ?? 0,
      best: data.streak?.best ?? data.bestStreak ?? 0,
    },
  };
}

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setLoading(true);
    dashboardApi
      .get()
      .then((data) => setStats(normalise(data)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { setLoading(false); return; }

    const unsubscribe = apiEvents.on("cache_update:/dashboard", (data) => {
      setStats(normalise(data));
    });

    refresh();
    return unsubscribe;
  }, []);

  return { stats, loading, error, refresh };
}
