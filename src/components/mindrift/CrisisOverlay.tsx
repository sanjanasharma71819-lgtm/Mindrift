/**
 * CrisisOverlay.tsx
 *
 * Full-screen emergency intervention modal.
 * - Blurs/dims the chat background
 * - Animates the 3D avatar onto the screen as a supportive companion
 * - Keeps ChatInput visible so the user can keep talking
 */
import { Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatInput } from "./ChatInput";
import { type Emotion } from "@/lib/emotion";
import { Heart, X, Phone } from "lucide-react";
import AvatarScene3D from "./Avatar3D/index";
import { useEffect, useState } from "react";

function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    setDisplayedText("");
    if (!text) return;

    let i = 0;
    let interval: ReturnType<typeof setInterval>;

    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
        if (i >= text.length) {
          clearInterval(interval);
        }
      }, 30);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [text, delay]);

  return <span>{displayedText}</span>;
}

interface Props {
  active: boolean;
  onClose: () => void;
  speaking: boolean;
  emotion: Emotion;
  lastAiMsg: string;
  onSend: (msg: string) => void;
}

export default function CrisisOverlay({
  active,
  onClose,
  speaking,
  emotion,
  lastAiMsg,
  onSend,
}: Props) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* ── Blurred dark backdrop ── */}
          <motion.div
            initial={{ backdropFilter: "blur(0px)", backgroundColor: "rgba(0,0,0,0)" }}
            animate={{ backdropFilter: "blur(28px)", backgroundColor: "rgba(0,0,0,0.72)" }}
            exit={{ backdropFilter: "blur(0px)", backgroundColor: "rgba(0,0,0,0)" }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
          />

          {/* ── Pulsing red vignette overlay ── */}
          <motion.div
            animate={{ opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 30%, rgba(239, 68, 68, 0.4) 100%)",
            }}
          />

          {/* ── Top banner ── */}
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 24 }}
            className="absolute top-0 left-0 right-0 bg-red-900/30 border-b border-red-500/50 backdrop-blur-md p-4 flex items-center justify-between z-10 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
          >
            <div className="flex items-center gap-3 text-red-100">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Heart className="w-5 h-5 text-red-500 fill-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
              </motion.div>
              <span className="font-extrabold tracking-widest text-sm uppercase text-red-400">
                Emergency Crisis Mode
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="tel:988"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/70 text-xs font-medium transition-colors"
              >
                <Phone className="w-3 h-3" />
                Helpline
              </a>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-full bg-violet-500/20 hover:bg-violet-500/40 transition-colors text-xs text-white flex items-center gap-2"
              >
                <X className="w-3 h-3" />
                Close View
              </button>
            </div>
          </motion.div>

          {/* ── Main content — avatar + message + input ── */}
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-10 w-full max-w-4xl px-6 mt-16">
            {/* 3D Avatar (slides up from bottom) */}
            <motion.div
              initial={{ scale: 0.4, y: 120, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.4, y: 120, opacity: 0 }}
              transition={{ type: "spring", stiffness: 110, damping: 18, delay: 0.15 }}
              className="flex-shrink-0"
            >
              {/* Glow ring behind avatar */}
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full blur-[40px] bg-red-500/50 -m-8"
                />
                <Suspense
                  fallback={
                    <div className="w-[260px] h-[340px] flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
                    </div>
                  }
                >
                  <AvatarScene3D
                    speaking={speaking}
                    emergency={false}
                    emotion={emotion}
                    width={260}
                    height={340}
                    interactive={false}
                  />
                </Suspense>
              </div>
            </motion.div>

            {/* Message + Input */}
            <div className="flex flex-col items-center lg:items-start gap-6 max-w-lg w-full">
              {/* AI compassionate message */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.45 }}
                className="space-y-3"
              >
                <p
                  className="text-2xl sm:text-3xl font-medium text-white leading-relaxed text-center lg:text-left h-24 overflow-hidden"
                  style={{ textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}
                >
                  "
                  <TypewriterText
                    text={lastAiMsg || "I'm here for you. Please take a deep breath."}
                    delay={500}
                  />
                  "
                </p>
                <p className="text-sm text-violet-200/70 text-center lg:text-left">
                  — Aura, your MINDRIFT companion
                </p>
              </motion.div>

              {/* Breathing guide */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 w-full"
              >
                <motion.div
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-4 h-4 rounded-full bg-blue-400 flex-shrink-0"
                />
                <div>
                  <p className="text-white text-sm font-medium">Breathing guide</p>
                  <p className="text-white/50 text-xs">
                    Follow the pulse — breathe in as it grows, out as it shrinks
                  </p>
                </div>
              </motion.div>

              {/* Chat input */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.7 }}
                className="w-full"
              >
                <ChatInput onSend={onSend} />
                <p className="text-center lg:text-left text-xs text-violet-300/50 mt-3">
                  You are in a safe space. I am listening as a friend.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
