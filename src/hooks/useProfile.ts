import { useEffect, useState } from "react";
import { authApi, apiEvents } from "@/services/api";

export type UserProfile = {
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  joined?: string;
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    const unsubscribe = apiEvents.on("cache_update:/auth/profile", (data) => {
      setProfile({
        name: data.name ?? data.username ?? "User",
        email: data.email ?? "",
        avatar: data.avatar ?? (data.name ?? "U").slice(0, 2).toUpperCase(),
        bio: data.bio ?? "",
        joined: data.joined ?? data.createdAt ?? "",
      });
    });

    authApi
      .getProfile()
      .then((data) => {
        // Normalise whatever shape the backend returns
        setProfile({
          name: data.name ?? data.username ?? "User",
          email: data.email ?? "",
          avatar: data.avatar ?? (data.name ?? "U").slice(0, 2).toUpperCase(),
          bio: data.bio ?? "",
          joined: data.joined ?? data.createdAt ?? "",
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    return unsubscribe;
  }, []);

  return { profile, loading, error };
}
