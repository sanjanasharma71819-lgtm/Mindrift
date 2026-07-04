import { useEffect, useState } from "react";
import { gamificationApi } from "@/services/api";

export interface Badge {
  id: string | number;
  name: string;
  desc: string;
  icon: string;
  earned: boolean;
}

const DEFAULT_BADGES: Badge[] = [
  { id: "first_log", name: "First Step", desc: "Logged your first mood", icon: "🌱", earned: false },
  { id: "streak_3", name: "3-Day Streak", desc: "Maintained a 3-day streak", icon: "🔥", earned: false },
  { id: "streak_7", name: "7-Day Streak", desc: "Maintained a 7-day streak", icon: "⭐", earned: false },
  { id: "insight_master", name: "Insight Master", desc: "Viewed 10 AI insights", icon: "🧠", earned: false },
  { id: "night_owl", name: "Night Owl", desc: "Logged a mood after 10 PM", icon: "🦉", earned: false },
  { id: "zen_master", name: "Zen Master", desc: "Completed 5 breathing exercises", icon: "🧘", earned: false },
  { id: "weekend_warrior", name: "Weekend Warrior", desc: "Checked in on a weekend", icon: "🎉", earned: false },
  { id: "perfect_week", name: "Perfect Week", desc: "Logged 7 consecutive days", icon: "🏆", earned: false },
];

export function useGamification() {
  const [badges, setBadges] = useState<Badge[]>(DEFAULT_BADGES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBadges = () => {
    setLoading(true);
    gamificationApi
      .getBadges()
      .then((data) => {
        const raw = Array.isArray(data) ? data : (data?.badges && Array.isArray(data.badges)) ? data.badges : [];
        const earnedIds = new Set(raw.map((b: any) => String(b.id || b._id || b.name)));
        
        // Merge backend data with default badges
        const merged = DEFAULT_BADGES.map((b) => ({
          ...b,
          earned: earnedIds.has(String(b.id)) || earnedIds.has(String(b.name)),
        }));
        setBadges(merged);
      })
      .catch((e) => {
        console.error("Failed to load badges", e);
        setError(e.message);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBadges();
  }, []);

  return { badges, badgesLoading: loading, error, refreshBadges: fetchBadges };
}
