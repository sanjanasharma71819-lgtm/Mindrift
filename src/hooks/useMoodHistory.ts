import { useEffect, useState } from "react";
import { moodApi, apiEvents } from "@/services/api";

export type MoodEntry = {
  day: string;
  mood: number;
  stress: number;
  productivity: number;
};

function normaliseEntry(entry: any, index: number): MoodEntry {
  // Backends may return different field names – handle gracefully
  let moodVal = entry.mood ?? entry.moodScore;
  if (typeof moodVal === "string") {
    const parsed = Number(moodVal);
    if (!isNaN(parsed)) {
      moodVal = parsed;
    } else {
      const lower = moodVal.toLowerCase();
      if (lower === "great" || lower === "happy" || lower === "excited") moodVal = 9;
      else if (lower === "good" || lower === "calm") moodVal = 7;
      else if (lower === "okay" || lower === "neutral" || lower === "ok") moodVal = 5;
      else if (lower === "off" || lower === "concerned" || lower === "sad") moodVal = 3;
      else if (lower === "rough" || lower === "stressed") moodVal = 1;
      else moodVal = 5;
    }
  } else if (typeof moodVal !== "number" || isNaN(moodVal)) {
    moodVal = 5;
  }

  let stressVal = entry.stress ?? entry.stressScore;
  if (typeof stressVal === "string") {
    const parsed = Number(stressVal);
    if (!isNaN(parsed)) {
      stressVal = parsed;
    } else {
      const lower = stressVal.toLowerCase();
      if (lower === "high" || lower === "stressed") stressVal = 9;
      else if (lower === "medium" || lower === "concerned") stressVal = 6;
      else if (lower === "low" || lower === "calm" || lower === "happy") stressVal = 3;
      else stressVal = 5;
    }
  } else if (typeof stressVal !== "number" || isNaN(stressVal)) {
    stressVal = 5;
  }

  let prodVal = entry.productivity ?? entry.productivityScore;
  if (typeof prodVal === "string") {
    const parsed = Number(prodVal);
    prodVal = !isNaN(parsed) ? parsed : 5;
  } else if (typeof prodVal !== "number" || isNaN(prodVal)) {
    prodVal = 5;
  }

  // Format day display
  let dayStr = entry.day ?? entry.date;
  if (!dayStr && entry.createdAt) {
    dayStr = new Date(entry.createdAt).toLocaleDateString([], { weekday: "short" });
  }
  if (!dayStr) {
    dayStr = `${index + 1}`;
  }

  return {
    day: dayStr,
    mood: moodVal,
    stress: stressVal,
    productivity: prodVal,
  };
}

export function useMoodHistory() {
  const [history, setHistory] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    const extractArray = (data: any): any[] => {
      if (Array.isArray(data)) return data;
      if (data && typeof data === "object") {
        return (
          data.history ??
          data.data ??
          data.moods ??
          data.moodHistory ??
          data.logs ??
          data.entries ??
          []
        );
      }
      return [];
    };

    const unsubscribe = apiEvents.on("cache_update:/mood/history", (data) => {
      const arr = extractArray(data);
      setHistory(arr.map(normaliseEntry));
    });

    moodApi
      .getHistory()
      .then((data) => {
        const arr = extractArray(data);
        setHistory(arr.map(normaliseEntry));
      })
      .catch((e) => {
        console.warn("Mood API failed, using fallback data", e);
        setError(e.message);
        // Fallback realistic 7-day data
        setHistory([
          { day: "Mon", mood: 7, stress: 4, productivity: 6 },
          { day: "Tue", mood: 6, stress: 5, productivity: 5 },
          { day: "Wed", mood: 8, stress: 3, productivity: 8 },
          { day: "Thu", mood: 7, stress: 4, productivity: 7 },
          { day: "Fri", mood: 9, stress: 2, productivity: 9 },
          { day: "Sat", mood: 10, stress: 1, productivity: 6 },
          { day: "Sun", mood: 9, stress: 2, productivity: 5 },
        ]);
      })
      .finally(() => setLoading(false));

    return unsubscribe;
  }, []);

  // Last 7 entries for the weekly chart
  const weekly = history.slice(-7);

  // All entries for the monthly chart
  const monthly = history.slice(-30);

  return { history, weekly, monthly, loading, error };
}
