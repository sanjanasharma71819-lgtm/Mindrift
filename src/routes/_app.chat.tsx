import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { ChatBubble, TypingBubble } from "@/components/mindrift/ChatBubble";
import { ChatInput, ChatSuggestions } from "@/components/mindrift/ChatInput";
import { FaceEmotionDetector } from "@/components/mindrift/FaceEmotionDetector";
import { Brain, Sparkles, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { chatApi, avatarApi } from "@/services/api";
import { useProfile } from "@/hooks/useProfile";
import { detectEmotion, type Emotion } from "@/lib/emotion";
import CrisisOverlay from "@/components/mindrift/CrisisOverlay";
import { useCompanion } from "@/context/CompanionContext";

export const Route = createFileRoute("/_app/chat")({
  head: () => ({ meta: [{ title: "AI Chat · MINDRIFT" }] }),
  component: ChatPage,
});

type Msg = {
  id: number;
  role: "user" | "ai";
  text: string;
  time: string;
  highStressDetected?: boolean;
  detectedLanguage?: string;
};

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function normaliseHistory(raw: unknown[]): Msg[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown, i: number) => {
    if (!item) return [];
    const it = item as Record<string, any>;
    if (it.message && it.aiResponse) {
      const timeStr = it.createdAt
        ? new Date(it.createdAt as string).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        : "";
      return [
        { id: Number(`${i}1`), role: "user" as const, text: (it.message as string) ?? "", time: timeStr },
        { id: Number(`${i}2`), role: "ai" as const, text: (it.aiResponse as string) ?? "", time: timeStr, detectedLanguage: it.language ?? it.detectedLanguage },
      ];
    }
    return {
      id: (it.id ?? it._id ?? i) as number,
      role: (it.role === "user" || it.sender === "user" || it.type === "user" || it.isUser === true) ? "user" as const : "ai" as const,
      text: (it.text ?? it.content ?? it.response ?? it.reply ?? JSON.stringify(item)) as string,
      time: (it.time ?? (it.createdAt
        ? new Date(it.createdAt as string).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
        : "")) as string,
      detectedLanguage: it.language ?? it.detectedLanguage ?? it.detected_language,
    };
  });
}

// ── Safe speech synthesis helpers ──────────────────────────────────────────
function cancelSpeech() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function speakText(text: string, onEnd: () => void): void {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd();
    return;
  }
  cancelSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1.05;
  utterance.onend = onEnd;
  utterance.onerror = onEnd; // always reset speaking state on error too
  window.speechSynthesis.speak(utterance);
}

// ──────────────────────────────────────────────────────────────────────────

function ChatPage() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const {
    speaking,
    setSpeaking,
    emergency: highStress,
    setEmergency: setHighStress,
    emotion,
    setEmotion,
    lastMessage: lastAiMsg,
    setLastMessage: setLastAiMsg,
  } = useCompanion();
  const [historyLoading, setHistoryLoading] = useState(true);
  const [noToken, setNoToken] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const speakingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Audio element for TTS playback from backend
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Multi-Language AI Chat Support state
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("mindrift_chat_language") || "English";
    }
    return "English";
  });
  const [autoDetect, setAutoDetect] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("mindrift_chat_auto_detect");
      return stored !== null ? stored === "true" : true;
    }
    return true;
  });
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("mindrift_chat_language", lang);
    }
    setLangMenuOpen(false);
  };

  const handleAutoDetectToggle = (val: boolean) => {
    setAutoDetect(val);
    if (typeof window !== "undefined") {
      localStorage.setItem("mindrift_chat_auto_detect", String(val));
    }
  };

  const { profile } = useProfile();
  const userInitials = profile?.name
    ? profile.name
        .split(" ")
        .map((w: string) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "Me";

  // Cancel all speech when component unmounts (page navigation, crash recovery)
  useEffect(() => {
    return () => {
      cancelSpeech();
      if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
    };
  }, []);

  // Load chat history from backend on mount
  useEffect(() => {
    let cancelled = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setNoToken(true);
      setHistoryLoading(false);
      return;
    }

    (async () => {
      try {
        const data = await chatApi.getHistory();

        if (cancelled) return; // component unmounted — bail

        // Normalise whatever shape the backend returns
        let arr: unknown[] = [];
        if (Array.isArray(data)) {
          arr = data;
        } else if (data && typeof data === "object") {
          const wrapper = data as Record<string, unknown>;
          arr = (wrapper.chats ??
            wrapper.history ??
            wrapper.messages ??
            wrapper.chat ??
            wrapper.data ??
            []) as unknown[];
        }
        if (!Array.isArray(arr)) arr = [];

        const normalised = normaliseHistory(arr);

        // Only update if we actually received messages — never blank the chat
        if (normalised.length > 0) {
          setMsgs((prev) => {
            // De-duplicate: skip any messages whose text+role combo already exists
            const existingKeys = new Set(prev.map((m) => `${m.role}::${m.text}`));
            const fresh = normalised.filter((m) => !existingKeys.has(`${m.role}::${m.text}`));
            // Prepend history before any in-session messages
            return [...normalised, ...prev.filter((m) => !normalised.find((h) => h.text === m.text && h.role === m.role))];
          });
        }
      } catch (err) {
        // If anything goes wrong, do nothing — existing state is preserved
        console.warn("[Chat History] Failed to load history, falling back to empty chat:", err);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    })();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  // Restore avatar state from backend on mount — gives Aura memory & continuity
  const lastSyncedEmotion = useRef<string | null>(null);
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;
    avatarApi
      .getHistory()
      .then((history) => {
        if (Array.isArray(history) && history.length > 0) {
          const last = history[history.length - 1];
          const prev = (last as { emotion?: unknown }).emotion as Emotion | undefined;
          if (
            prev &&
            ["neutral", "happy", "calm", "sad", "stressed", "excited", "concerned"].includes(prev)
          ) {
            setEmotion(prev);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Sync avatar emotion to backend whenever it changes — keeps Aura's friend-feel alive
  useEffect(() => {
    if (lastSyncedEmotion.current === emotion) return;
    lastSyncedEmotion.current = emotion;
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const moodMap: Record<Emotion, string> = {
      neutral: "neutral",
      happy: "happy",
      excited: "excited",
      calm: "calm",
      stressed: "stressed",
      concerned: "concerned",
      sad: "sad",
    };

    avatarApi.send(`Avatar state update: I am feeling ${moodMap[emotion]}`).catch(() => {});
  }, [emotion]);

  const stopSpeaking = useCallback(() => {
    cancelSpeech();
    // Also stop any backend TTS audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setSpeaking(false);
    if (speakingTimeoutRef.current) {
      clearTimeout(speakingTimeoutRef.current);
      speakingTimeoutRef.current = null;
    }
  }, []);

  // ── Sarvam voice: play base64 TTS returned by backend ────────────────────
  function playBase64Audio(base64: string, mimeType = "audio/mpeg") {
    try {
      // Stop any prior audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      const byteStr = atob(base64);
      const bytes = new Uint8Array(byteStr.length);
      for (let i = 0; i < byteStr.length; i++) bytes[i] = byteStr.charCodeAt(i);
      const blob = new Blob([bytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      setSpeaking(true);
      audio.play().catch((err) => {
        console.warn("[Voice] Audio play failed, falling back to TTS:", err);
        setSpeaking(false);
      });
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
        audioRef.current = null;
      };
    } catch (err) {
      console.error("[Voice] playBase64Audio error:", err);
      setSpeaking(false);
    }
  }

  // ── Send voice (Sarvam) ────────────────────────────────────────────────────
  async function sendAudio(base64Audio: string, mimeType: string) {
    if (noToken) {
      window.location.href = "/login";
      return;
    }

    stopSpeaking();

    // Show a placeholder user bubble while we wait
    const voiceMsgId = Date.now();
    setMsgs((prev) => [
      ...prev,
      { id: voiceMsgId, role: "user", text: "🎙 Voice message sent…", time: nowTime() },
    ]);
    setTyping(true);

    try {
      const langParam = autoDetect ? "auto" : selectedLanguage;
      const data = await chatApi.sendVoiceBase64(base64Audio, mimeType, langParam);

      // Replace the placeholder with the transcribed text (if available)
      if (data.transcribedText) {
        setMsgs((prev) =>
          prev.map((m) =>
            m.id === voiceMsgId
              ? { ...m, text: `🎙 "${data.transcribedText}"` }
              : m
          )
        );
      }

      const aiMessage: Msg = {
        id: Date.now() + 1,
        role: "ai",
        text: data.response,
        time: nowTime(),
        highStressDetected: data.highStressDetected,
        detectedLanguage: data.language,
      };

      setMsgs((prev) => [...prev, aiMessage]);

      if (data.avatarMode) setHighStress(true);

      // Detect emotion from voice response
      const rawEmotion = (data.emotion ?? "").toLowerCase();
      const mappedEmotion: Emotion =
        rawEmotion === "stress" || rawEmotion === "stressed"
          ? "stressed"
          : rawEmotion === "anxious" || rawEmotion === "anxiety"
          ? "stressed"
          : rawEmotion === "happy" || rawEmotion === "joy"
          ? "happy"
          : rawEmotion === "sad" || rawEmotion === "sadness"
          ? "sad"
          : rawEmotion === "calm"
          ? "calm"
          : rawEmotion === "excited"
          ? "excited"
          : data.highStressDetected
          ? "stressed"
          : detectEmotion(data.response);

      setEmotion(mappedEmotion);
      setLastAiMsg(data.response);

      // 1. Play backend TTS audio if provided, else fall back to browser TTS
      if (data.audio) {
        playBase64Audio(data.audio, "audio/mpeg");
      } else {
        setSpeaking(true);
        if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = setTimeout(
          () => setSpeaking(false),
          Math.min(aiMessage.text.length * 65, 30_000)
        );
        speakText(aiMessage.text, () => {
          setSpeaking(false);
          if (speakingTimeoutRef.current) {
            clearTimeout(speakingTimeoutRef.current);
            speakingTimeoutRef.current = null;
          }
        });
      }
    } catch (error: unknown) {
      stopSpeaking();
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      console.error("[MINDRIFT Voice Error]", errMsg);

      let displayMsg = `⚠️ Voice message failed: ${errMsg}`;
      if (errMsg.includes("429") || errMsg.toLowerCase().includes("quota")) {
        displayMsg = "⏳ AI is busy (rate limit). Please try again in a moment.";
      } else if (errMsg.includes("Cannot reach backend")) {
        displayMsg = "🔌 Cannot connect to the server. Check your backend URL.";
      }

      // Fallback: try sending as text if we have a transcription, else show error
      setMsgs((prev) => [
        ...prev,
        { id: Date.now() + 2, role: "ai", text: displayMsg, time: nowTime() },
      ]);
    } finally {
      setTyping(false);
    }
  }

  async function send(text: string) {
    if (!text.trim()) return;

    if (noToken) {
      window.location.href = "/login";
      return;
    }

    // Stop any ongoing speech before sending new message
    stopSpeaking();

    setMsgs((prev) => [...prev, { id: Date.now(), role: "user", text, time: nowTime() }]);
    setTyping(true);

    try {
      const langParam = autoDetect ? "auto" : selectedLanguage;
      const data = await chatApi.send(text, langParam);

      const aiMessage: Msg = {
        id: Date.now() + 1,
        role: "ai",
        text: data.response,
        time: nowTime(),
        highStressDetected: data.highStressDetected,
        detectedLanguage: data.language,
      };

      setMsgs((prev) => [...prev, aiMessage]);

      if (data.avatarMode) {
        setHighStress(true);
      }

      // Detect emotion from AI response and update avatar
      const detectedEmotion = data.highStressDetected ? "stressed" : detectEmotion(data.response);
      setEmotion(detectedEmotion);
      setLastAiMsg(data.response);

      // ── Text-to-speech ──
      setSpeaking(true);

      // Fallback timeout: in case onend never fires (browser bug)
      if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
      speakingTimeoutRef.current = setTimeout(
        () => {
          setSpeaking(false);
        },
        Math.min(aiMessage.text.length * 65, 30000),
      ); // max 30s

      speakText(aiMessage.text, () => {
        setSpeaking(false);
        if (speakingTimeoutRef.current) {
          clearTimeout(speakingTimeoutRef.current);
          speakingTimeoutRef.current = null;
        }
      });
    } catch (error: unknown) {
      // Always stop speaking on error
      stopSpeaking();

      const errMsg: string = error instanceof Error ? error.message : "Unknown error";
      console.error("[MINDRIFT Chat Error]", errMsg);

      let displayMsg = `⚠️ ${errMsg}`;
      if (
        errMsg.includes("429") ||
        errMsg.toLowerCase().includes("quota") ||
        errMsg.toLowerCase().includes("rate limit")
      ) {
        displayMsg =
          "⏳ The AI is a bit busy right now (rate limit reached). Please wait a few seconds and try again!";
      } else if (errMsg.includes("Cannot reach backend")) {
        displayMsg =
          "🔌 Cannot connect to the server. Make sure your backend is running at the configured URL.";
      } else if (errMsg.toLowerCase().includes("session expired")) {
        displayMsg = "🔐 Your session has expired. Redirecting to login...";
        setTimeout(() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }, 2000);
      }

      setMsgs((prev) => [
        ...prev,
        { id: Date.now() + 2, role: "ai", text: displayMsg, time: nowTime() },
      ]);
    } finally {
      setTyping(false);
    }
  }

  function clearSession() {
    stopSpeaking();
    setMsgs([]);
    setHighStress(false);
    setEmotion("neutral");
    setLastAiMsg("");
  }

  return (
    <div className="h-screen flex flex-col">
      <CrisisOverlay
        active={highStress}
        onClose={() => setHighStress(false)}
        speaking={speaking}
        emotion={emotion}
        lastAiMsg={lastAiMsg}
        onSend={send}
      />

      {noToken && (
        <div className="bg-yellow-500/20 border-b border-yellow-500/40 p-3 text-center text-sm text-yellow-300">
          ⚠️ You are not logged in.{" "}
          <a href="/login" className="underline font-semibold">
            Sign in
          </a>{" "}
          to use the AI chat.
        </div>
      )}

      <header className="border-b border-border px-6 py-4 flex items-center justify-between glass-strong">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl gradient-primary grid place-items-center shadow-glow">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-semibold flex items-center gap-2">
              MINDRIFT
              <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                online
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Empathetic companion · Remembers you
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="glass px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 hover:bg-white/10 transition-colors"
            >
              <span>🌐</span>
              <span className="hidden sm:inline">
                {autoDetect ? "Auto Detect" : selectedLanguage}
              </span>
            </button>
            <AnimatePresence>
              {langMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-52 rounded-2xl glass-strong border border-white/10 p-3 shadow-elegant z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-[11px] font-semibold text-white">Auto Detect Language</span>
                      <button
                        role="switch"
                        aria-checked={autoDetect}
                        onClick={() => handleAutoDetectToggle(!autoDetect)}
                        className={cn(
                          "relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full border border-white/10 transition-colors duration-200 ease-in-out focus:outline-none",
                          autoDetect ? "bg-accent" : "bg-white/5"
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white transition duration-200 ease-in-out",
                            autoDetect ? "translate-x-3.5" : "translate-x-0"
                          )}
                        />
                      </button>
                    </div>

                    {!autoDetect && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-1 overflow-hidden"
                      >
                        <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider mb-1 px-1">
                          Select Language
                        </p>
                        {["English", "Hindi", "Hinglish", "Español", "Français"].map((lang) => (
                          <button
                            key={lang}
                            onClick={() => handleLanguageChange(lang)}
                            className={cn(
                              "w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors",
                              selectedLanguage === lang
                                ? "bg-white/15 text-white font-medium shadow-sm"
                                : "text-muted-foreground hover:bg-white/5 hover:text-white"
                            )}
                          >
                            {lang}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <button className="glass px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 hover:bg-white/10 transition-colors">
            <History className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden sm:inline">History</span>
          </button>
          <button
            onClick={clearSession}
            className="glass px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 hover:bg-white/10 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            New session
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 relative">
        {/* Messages - Center Panel */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5">
            {historyLoading ? (
              <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                Loading chat history…
              </div>
            ) : msgs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm gap-3">
                <Brain className="h-10 w-10 opacity-20" />
                <p>Start a conversation with MINDRIFT</p>
              </div>
            ) : (
              msgs.map((m) => (
                <ChatBubble
                  key={m.id}
                  role={m.role}
                  text={m.text}
                  time={m.time}
                  userInitials={userInitials}
                  detectedLanguage={m.detectedLanguage}
                />
              ))
            )}
            {typing && <TypingBubble />}
          </div>
        </div>

        {/* Emotion Detector - Right Panel */}
        <div className="hidden lg:block w-[320px] border-l border-border p-4 glass-strong overflow-y-auto">
          <FaceEmotionDetector />
        </div>
      </div>

      <div className="border-t border-border p-4 sm:p-5">
        <div className="max-w-3xl mx-auto space-y-3">
          <ChatSuggestions onPick={send} />
          <ChatInput
            onSend={send}
            onSendAudio={sendAudio}
            disabled={typing}
          />
          <p className="text-[10px] text-muted-foreground text-center">
            MINDRIFT learns from your reflections to respond better. Private & encrypted.
          </p>
        </div>
      </div>
    </div>
  );
}
