import { Mic, MicOff, Send, Paperclip, Sparkles } from "lucide-react";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";

interface ChatInputProps {
  /** Called when the user submits a text message */
  onSend: (text: string) => void;
  /** Called when the user finishes a voice recording — receives base64-encoded audio */
  onSendAudio?: (base64Audio: string, mimeType: string) => void;
  /** When true the input is disabled (e.g. while AI is typing) */
  disabled?: boolean;
}

export function ChatInput({ onSend, onSendAudio, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopRecordingInternal(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue("");
  }

  // ── Voice recording ────────────────────────────────────────────────────────

  async function startRecording() {
    setMicError(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Pick the best supported format
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";

      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        blobToBase64(blob).then((b64) => {
          if (onSendAudio) onSendAudio(b64, blob.type);
        });
        // Stop all tracks to release mic indicator
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        chunksRef.current = [];
      };

      mr.start(250); // collect in 250 ms chunks
      setRecording(true);

      // Auto-stop after 10 seconds
      autoStopTimerRef.current = setTimeout(() => {
        stopRecordingInternal(true);
      }, 10_000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        setMicError("Microphone permission denied. Please allow mic access.");
      } else if (msg.toLowerCase().includes("found") || msg.toLowerCase().includes("device")) {
        setMicError("No microphone found on this device.");
      } else {
        setMicError("Could not start recording: " + msg);
      }
      console.error("[Voice] MediaRecorder error:", err);
    }
  }

  function stopRecordingInternal(commit: boolean) {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    if (commit && mr.state !== "inactive") {
      mr.stop(); // triggers onstop → sends audio
    } else {
      // cancelled — discard
      if (mr.state !== "inactive") mr.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      chunksRef.current = [];
    }
    mediaRecorderRef.current = null;
    setRecording(false);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // result is "data:<mime>;base64,<data>" — strip the prefix
        const b64 = result.split(",")[1] ?? result;
        resolve(b64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-2 relative">
      <form
        onSubmit={submit}
        className="relative flex items-end gap-2 p-2 glass-strong rounded-3xl border border-primary/20 shadow-[inset_0_0_20px_rgba(108,99,255,0.05)] transition-all hover:border-primary/40 focus-within:border-accent/50 focus-within:shadow-[inset_0_0_30px_rgba(0,212,255,0.1)]"
      >
        {/* Attach button — type="button" prevents form submit */}
        <button
          type="button"
          className="p-2.5 rounded-xl hover:bg-white/5 text-muted-foreground"
          aria-label="Attach"
          disabled={disabled}
          onClick={(e) => e.preventDefault()}
        >
          <Paperclip className="h-4 w-4" />
        </button>

        {recording ? (
          <div className="flex-1 flex items-center justify-center gap-1.5 h-10 px-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 bg-rose-400 rounded-full"
                animate={{ height: ["20%", "100%", "20%"] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
                style={{ height: "20%" }}
              />
            ))}
            <span className="text-xs text-rose-400 ml-3 font-medium animate-pulse">Listening...</span>
          </div>
        ) : (
          <textarea
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submit(e as unknown as FormEvent);
            }}
            placeholder="Tell MINDRIFT how you're feeling…"
            disabled={disabled}
            className="flex-1 bg-transparent resize-none outline-none text-sm px-3 py-3 max-h-32 placeholder:text-muted-foreground disabled:opacity-50"
          />
        )}

        {/* Mic button — type="button" is CRITICAL to prevent form submit */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (recording) {
              stopRecordingInternal(true);
            } else {
              startRecording();
            }
          }}
          disabled={disabled}
          className={`p-2.5 rounded-xl transition-colors ${
            recording
              ? "bg-rose-500/20 text-rose-400 animate-pulse hover:bg-rose-500/30"
              : "hover:bg-white/5 text-accent"
          }`}
          aria-label={recording ? "Stop recording" : "Start voice recording"}
          title={recording ? "Stop recording" : "Record voice message"}
        >
          {recording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        {/* Send button — type="submit" so Enter key works */}
        <button
          type="submit"
          disabled={disabled || (!value.trim() && !recording)}
          className="p-3 rounded-2xl gradient-primary text-white shadow-glow hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          aria-label="Send"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>

      {/* Mic error banner */}
      {micError && (
        <p className="text-[11px] text-rose-400 px-1 flex items-center gap-1">
          ⚠️ {micError}
          <button
            type="button"
            className="underline ml-1 text-rose-300 hover:text-white"
            onClick={(e) => { e.preventDefault(); setMicError(null); }}
          >
            dismiss
          </button>
        </p>
      )}

      {/* Recording progress hint */}
      {recording && (
        <p className="text-[11px] text-rose-400/80 px-1 animate-pulse">
          🎙 Recording… auto-stops in 10 s. Click the mic button again to send now.
        </p>
      )}
    </div>
  );
}

export function ChatSuggestions({ onPick }: { onPick: (s: string) => void }) {
  const items = [
    "I'm feeling overwhelmed today",
    "Help me unpack a difficult emotion",
    "Suggest a 5-minute reset",
    "Review my week with me",
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <button
          key={s}
          type="button"
          onClick={(e) => { e.preventDefault(); onPick(s); }}
          className="glass-strong px-4 py-2 rounded-full text-xs text-muted-foreground hover:text-white hover:border-accent/60 hover:shadow-[0_0_15px_rgba(0,212,255,0.3)] transition-all flex items-center gap-2 group"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent group-hover:animate-pulse" />
          {s}
        </button>
      ))}
    </div>
  );
}