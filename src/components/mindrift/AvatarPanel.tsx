/**
 * AvatarPanel.tsx
 *
 * Sidebar panel wrapping the AIAvatar (now 3D when stress/emergency/sad).
 * When emergency mode activates, the panel slides in smoothly and a
 * backdrop blur is applied to the chat area behind it.
 */
import { motion, AnimatePresence } from "framer-motion";
import AIAvatar from "./AIAvatar";
import { type Emotion, EMOTION_CONFIG } from "@/lib/emotion";

interface Props {
  speaking: boolean;
  emergency: boolean;
  emotion?: Emotion;
  lastMessage?: string;
  highStressDetected?: boolean;
}

export default function AvatarPanel({
  speaking,
  emergency,
  emotion = "neutral",
  lastMessage,
  highStressDetected = false,
}: Props) {
  const cfg = emergency ? EMOTION_CONFIG["stressed"] : EMOTION_CONFIG[emotion];

  return (
    <motion.div
      animate={{
        backgroundColor: emergency ? "rgba(127, 0, 0, 0.06)" : "rgba(0,0,0,0)",
        boxShadow: emergency
          ? "0 0 40px 0 rgba(239,68,68,0.12), inset 0 0 0 1px rgba(239,68,68,0.25)"
          : "none",
      }}
      transition={{ duration: 0.6 }}
      className="glass rounded-3xl p-5 flex flex-col items-center gap-5 h-full transition-colors duration-500"
    >
      {/* ── Avatar (3D when stress/emergency/sad, hologram otherwise) ── */}
      <motion.div
        animate={emergency ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={emergency ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
      >
        <AIAvatar
          speaking={speaking}
          emergency={emergency}
          emotion={emotion}
          highStressDetected={highStressDetected}
        />
      </motion.div>

      {/* Name + status */}
      <div className="text-center w-full">
        <h3 className="font-semibold text-base">Aura</h3>
        <p className="text-xs text-muted-foreground mt-0.5">MINDRIFT Companion</p>

        {/* Live status badge */}
        <motion.div
          animate={{
            backgroundColor: emergency ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.05)",
          }}
          className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs ${
            emergency ? "border-red-500/50 text-red-200" : "border-white/10"
          }`}
        >
          <motion.span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: emergency ? "#ef4444" : cfg.glow }}
            animate={{ opacity: speaking ? [1, 0.3, 1] : emergency ? [1, 0, 1] : 1 }}
            transition={{ duration: emergency ? 0.8 : 0.6, repeat: Infinity }}
          />
          <span
            className={emergency ? "font-bold tracking-wider uppercase" : "text-muted-foreground"}
          >
            {speaking ? "Speaking…" : emergency ? "High Alert" : cfg.label}
          </span>
        </motion.div>
      </div>

      {/* Emergency Actions */}
      <AnimatePresence>
        {emergency && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full space-y-2 overflow-hidden"
          >
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-center">
              <div className="text-red-400 font-bold text-xs uppercase tracking-widest mb-1">
                Emergency Resources
              </div>
              <p className="text-[10px] text-red-200/80 mb-2">
                Please reach out if you need immediate help.
              </p>
              <button className="w-full bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-lg transition-colors">
                Call Helpline (988)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      <div className="w-full h-px bg-border" />

      {/* Mood indicators */}
      <div className="w-full space-y-2">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
          Current mood read
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {(["happy", "calm", "concerned", "stressed"] as Emotion[]).map((e) => {
            const c = EMOTION_CONFIG[e];
            const active = emotion === e || (emergency && e === "stressed");
            return (
              <motion.div
                key={e}
                animate={{ opacity: active ? 1 : 0.35, scale: active ? 1.05 : 1 }}
                transition={{ duration: 0.4 }}
                className={`glass rounded-xl p-2 flex flex-col items-center gap-1 text-center ${
                  active ? `ring-1 ${c.ring}` : ""
                }`}
              >
                <span className="text-lg">{c.emoji}</span>
                <span className="text-[9px] text-muted-foreground leading-tight">{c.label}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Last AI message preview */}
      <AnimatePresence mode="wait">
        {lastMessage && (
          <motion.div
            key={lastMessage.slice(0, 20)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full glass rounded-2xl p-3"
          >
            <div className="text-[10px] uppercase tracking-widest text-accent mb-1.5">
              Last response
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
              {lastMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
