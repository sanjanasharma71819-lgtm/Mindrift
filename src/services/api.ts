const API_BASE = import.meta.env.VITE_API_URL || "http://10.11.17.200:5000/api";

// ── MINDRIFT Resilience Engine ──────────────────────────────────────────────
// Invisible Feature: Autonomous SWR Caching & Offline Sync Queue

type Listener = (data: any) => void;
class ResilienceEvents {
  private listeners: Record<string, Listener[]> = {};
  on(event: string, cb: Listener) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
    return () => {
      this.listeners[event] = this.listeners[event].filter((l) => l !== cb);
    };
  }
  emit(event: string, data: any) {
    this.listeners[event]?.forEach((cb) => cb(data));
  }
}
export const apiEvents = new ResilienceEvents();

// 1. SWR Cache Engine
export async function cachingRequest<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const cacheKey = `mindrift_cache_${path}`;
  const store = safeLocalStorage();
  const cached = store.getItem(cacheKey);

  // Background revalidation
  const revalidate = async () => {
    try {
      const freshData = await request<T>(path, options);
      const freshStr = JSON.stringify(freshData);
      if (cached !== freshStr) {
        store.setItem(cacheKey, freshStr);
        apiEvents.emit(`cache_update:${path}`, freshData);
      }
      return freshData;
    } catch (err: any) {
      // If offline, silently fail the background update. UI stays on cache.
      if (!cached) throw err;
      return JSON.parse(cached); // fallback to cache entirely
    }
  };

  if (cached) {
    // If we have cache, return it immediately, but revalidate silently in background
    revalidate();
    return JSON.parse(cached);
  }

  // If no cache, block and wait for the network
  return revalidate();
}

// 2. Offline Action Queue
const QUEUE_KEY = "mindrift_offline_queue";
type QueuedAction = { id: number; path: string; options: any; timestamp: number };

function safeLocalStorage() {
  if (typeof window === "undefined") return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  return localStorage;
}

async function processOfflineQueue() {
  if (typeof window === "undefined") return;
  if (!navigator.onLine) return;
  const store = safeLocalStorage();
  const queue: QueuedAction[] = JSON.parse(store.getItem(QUEUE_KEY) || "[]");
  if (queue.length === 0) return;

  const remaining = [];
  for (const action of queue) {
    try {
      await request(action.path, action.options);
      console.log(`[Resilience] Successfully synced offline action: ${action.path}`);
      // Re-trigger GET requests to refresh data now that mutation is synced
      if (action.path.includes("/mood")) {
        cachingRequest("/dashboard");
        cachingRequest("/mood/history");
      }
    } catch (err: any) {
      if (err.message.includes("Cannot reach backend") || !navigator.onLine) {
        remaining.push(action); // still offline, keep in queue
      } else {
        // Real HTTP error (e.g. 400 Bad Request) - drop it so we don't loop forever
        console.error("[Resilience] Dropping invalid action from queue:", err);
      }
    }
  }
  store.setItem(QUEUE_KEY, JSON.stringify(remaining));
}

// Automatically process queue when network returns (browser-only)
if (typeof window !== "undefined") {
  window.addEventListener("online", processOfflineQueue);
  // Also try on app startup
  processOfflineQueue();
}

async function resilientPost<T = any>(path: string, body: any): Promise<T> {
  const options = { method: "POST", body: JSON.stringify(body) };
  try {
    return await request<T>(path, options);
  } catch (err: any) {
    const isOffline = typeof navigator !== "undefined" ? !navigator.onLine : false;
    if (err.message.includes("Cannot reach backend") || isOffline) {
      // 3. Intercept failure and save to offline queue
      const store = safeLocalStorage();
      const queue: QueuedAction[] = JSON.parse(store.getItem(QUEUE_KEY) || "[]");
      queue.push({ id: Date.now(), path, options, timestamp: Date.now() });
      store.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[Resilience] Saved action offline: ${path}`);
      // Return optimistic success
      return { success: true, offline: true } as any;
    }
    throw err;
  }
}

// ── Base Request ────────────────────────────────────────────────────────────

export async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (networkErr: any) {
    throw new Error(
      `Cannot reach backend at ${API_BASE}. Check that your friend's server is running and CORS is enabled. (${networkErr.message})`
    );
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Session expired. Please log in again.");
    }
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
    throw new Error(err.message || err.error || `HTTP ${res.status}`);
  }

  return res.json();
}



// ── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  signup: (name: string, email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  getProfile: () => cachingRequest<any>("/auth/profile"),
};

// ── Dashboard ────────────────────────────────────────────────────────────────
export const dashboardApi = {
  get: () => cachingRequest<any>("/dashboard"),
};

// ── Mood ─────────────────────────────────────────────────────────────────────
export const moodApi = {
  log: (mood: string, energy: number, note: string) =>
    resilientPost<any>("/mood", { mood, energy, note }),

  getHistory: () => cachingRequest<any[]>("/mood/history"),
};

// ── AI Chat ───────────────────────────────────────────────────────────────────
export const chatApi = {
  send: async (message: string, language?: string) => {
    // We don't use resilientPost for AI Chat because we actually need the response text
    // Optimistic UI for chat doesn't work since the AI has to reply.
    const body: any = { message };
    if (language) body.language = language;

    const data = await request<any>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(body),
    });
    const text: string =
      data.response ?? data.reply ?? data.message ?? data.answer ?? data.text ?? JSON.stringify(data);
    return {
      response: text,
      highStressDetected: data.highStressDetected ?? data.high_stress ?? false,
      avatarMode: data.avatarMode ?? false,
      emergency: data.emergency ?? false,
      riskLevel: data.riskLevel,
      riskScore: data.riskScore,
      reason: data.reason,
      language: data.language ?? data.detectedLanguage ?? data.detected_language,
    };
  },

  sendVoice: (audioBlob: Blob) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const formData = new FormData();
    formData.append("audio", audioBlob, "voice.webm");
    return fetch(`${API_BASE}/ai/voice`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then((r) => r.json());
  },

  /**
   * Send base64-encoded audio to the backend's /ai/chat endpoint.
   * The backend (Sarvam integration) transcribes audio, runs AI, and optionally
   * returns base64 TTS audio in `response.audio`.
   */
  sendVoiceBase64: async (base64Audio: string, mimeType: string, language?: string) => {
    const body: Record<string, unknown> = { audio: base64Audio, mimeType };
    if (language) body.language = language;

    const data = await request<any>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(body),
    });

    const text: string =
      data.response ?? data.reply ?? data.message ?? data.answer ?? data.text ?? JSON.stringify(data);

    return {
      response: text,
      emotion: (data.emotion ?? data.detectedEmotion ?? "neutral") as string,
      suggestion: (data.suggestion ?? "") as string,
      audio: (data.audio ?? null) as string | null, // base64 TTS audio if present
      highStressDetected: data.highStressDetected ?? data.high_stress ?? false,
      avatarMode: data.avatarMode ?? false,
      language: data.language ?? data.detectedLanguage ?? data.detected_language,
      transcribedText: (data.transcribedText ?? data.transcript ?? "") as string,
    };
  },

  // Use raw request (not cachingRequest) so we ALWAYS get fresh history from the server
  // cachingRequest returns stale cache immediately and never reflects new messages
  getHistory: () => request<any[]>("/chat/history").catch(() => []),

  getVoiceHistory: () => cachingRequest<any[]>("/chat/voice-history"),
};

// ── Avatar (Aura) ─────────────────────────────────────────────────────────────
export const avatarApi = {
  send: (message: string) =>
    request<{ response: string }>("/avatar/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  getHistory: () => cachingRequest<any[]>("/avatar/history"),
};

// ── Notifications ────────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll: () => request<any[]>("/notifications").catch(() => []),
  getUnreadCount: () => request<{ count: number }>("/notifications/unread").catch(() => ({ count: 0 })),
  markAsRead: (id: string | number) => request<any>(`/notifications/${id}/read`, { method: "PUT" }).catch(() => ({ success: false })),
  markAllAsRead: () => request<any>("/notifications/read-all", { method: "PUT" }).catch(() => ({ success: false })),
  delete: (id: string | number) => request<any>(`/notifications/${id}`, { method: "DELETE" }).catch(() => ({ success: false })),
};

// ── Predictive Wellness ──────────────────────────────────────────────────────
export const predictiveInsightsApi = {
  get: () => cachingRequest<any>("/wellness/predictive-insights"),
};

export const gamificationApi = {
  getStats: () => cachingRequest<any>("/gamification/stats"),
  getBadges: () => cachingRequest<any[]>("/gamification/badges"),
};

// Generic low-level helpers (kept for any ad-hoc usage)
export const api = {
  get: (path: string) => request(path),
  post: (path: string, body: any) =>
    request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path: string, body: any) =>
    request(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path: string) => request(path, { method: "DELETE" }),
};