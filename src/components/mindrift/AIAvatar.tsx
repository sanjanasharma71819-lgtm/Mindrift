/**
 * AIAvatar.tsx
 *
 * Shows a 3D AvatarScene3D when the avatar should be visible (stress/emergency/sad).
 * Falls back to a glowing hologram placeholder otherwise.
 *
 * Visibility rules:
 *   - highStressDetected === true
 *   - emergency === true
 *   - emotion is: stressed | sad | concerned
 *
 * Fix history:
 *   - Removed useTransform() call inside JSX (Rules of Hooks violation → blank page crash)
 *   - AvatarScene3D wrapped in ClientOnly + ErrorBoundary (SSR-safe)
 */
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { type Emotion, EMOTION_CONFIG } from "@/lib/emotion";
import AvatarScene3D from "./Avatar3D/index";

interface Props {
  speaking: boolean;
  emergency: boolean;
  emotion?: Emotion;
  highStressDetected?: boolean;
}

function shouldShowAvatar(
  emotion: Emotion,
  highStressDetected: boolean,
  emergency: boolean,
): boolean {
  return (
    highStressDetected ||
    emergency ||
    emotion === "stressed" ||
    emotion === "sad" ||
    emotion === "concerned"
  );
}

export default function AIAvatar({
  speaking,
  emergency,
  emotion = "neutral",
  highStressDetected = false,
}: Props) {
  const show3D = shouldShowAvatar(emotion, highStressDetected, emergency);
  const cfg = emergency ? EMOTION_CONFIG["stressed"] : EMOTION_CONFIG[emotion];

  // Parallax motion values — ALL hooks at top level, no conditions
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);
  // Pre-compute the shadow transform at top level (NEVER inside JSX)
  const shadowStyle = useTransform(
    [mouseXSpring, mouseYSpring] as const,
    ([mx, my]: number[]) => `${mx * 40}px ${my * 40}px 30px rgba(0,0,0,0.5)`,
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      className="relative flex justify-center items-center w-52 h-64 group"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1000 }}
    >
      {/* ── Ambient background glow ── */}
      <motion.div
        className="absolute inset-0 rounded-full blur-3xl opacity-60"
        animate={{
          backgroundColor: cfg.glow,
          scale: speaking
            ? [1, 1.25, 1]
            : emergency
              ? [1, 1.3, 1]
              : show3D
                ? [1, 1.15, 1]
                : [1, 1.05, 1],
        }}
        transition={{
          backgroundColor: { duration: 0.8 },
          scale: { duration: speaking ? 0.8 : 2.5, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      {/* ── Emergency ping rings ── */}
      <AnimatePresence>
        {emergency && (
          <motion.div
            key="emergency-ring"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.8, 0], scale: [0.9, 1.6] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="absolute w-48 h-48 rounded-full border-[3px] border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.6)]"
          />
        )}
      </AnimatePresence>

      {/* ── Speaking wave rings ── */}
      <AnimatePresence>
        {speaking && !emergency && (
          <>
            {[0, 1].map((i) => (
              <motion.div
                key={`ring-${i}`}
                initial={{ opacity: 0.6, scale: 0.85 }}
                animate={{ opacity: 0, scale: 1.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.4 }}
                className="absolute w-40 h-40 rounded-full border shadow-lg"
                style={{ borderColor: cfg.glow }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* ── 3D avatar OR hologram placeholder ── */}
      <AnimatePresence mode="wait">
        {show3D ? (
          <motion.div
            key="avatar-3d"
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="relative z-10"
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          >
            <AvatarScene3D
              speaking={speaking}
              emergency={emergency}
              emotion={emotion}
              width={220}
              height={280}
            />
          </motion.div>
        ) : (
          /* ── Hologram placeholder (shown in calm/neutral states) ── */
          <motion.div
            key="avatar-placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-44 h-44 rounded-full"
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          >
            {/* Glowing gradient circle */}
            <motion.div
              className="w-full h-full rounded-full flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${cfg.glow}, transparent 70%)`,
                boxShadow: `0 0 40px ${cfg.glow}, inset 0 0 30px rgba(0,0,0,0.4)`,
              }}
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-5xl select-none">{cfg.emoji}</span>
            </motion.div>

            {/* Hologram scanline */}
            <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none mix-blend-screen opacity-20">
              <motion.div
                className="w-full h-4 bg-white/40 blur-sm"
                animate={{ y: ["-100%", "500%"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
              />
            </div>

            {/* Parallax shadow — uses pre-computed motion value (no hook in JSX) */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ boxShadow: shadowStyle }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Emotion badge ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={emotion + (emergency ? "-emergency" : "")}
          initial={{ opacity: 0, scale: 0.5, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="absolute -bottom-1 right-4 z-20 bg-background/90 backdrop-blur-md border border-white/20 rounded-full px-3 py-1 text-xs flex items-center gap-1.5 shadow-xl"
        >
          <span className="text-sm">{emergency ? "😰" : cfg.emoji}</span>
          <span className="text-white font-bold tracking-wide uppercase text-[9px]">
            {emergency ? "Crisis Protocol" : cfg.label}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* ── Speaking sound bars ── */}
      <AnimatePresence>
        {speaking && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex gap-1 items-end h-5 z-30"
          >
            {[5, 12, 18, 9, 14, 7, 5].map((h, i) => (
              <motion.div
                key={i}
                className="w-1.5 rounded-full"
                style={{ backgroundColor: emergency ? "#ef4444" : cfg.glow, height: `${h}px` }}
                animate={{ scaleY: [1, 1.8, 1] }}
                transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.05, ease: "easeInOut" }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
