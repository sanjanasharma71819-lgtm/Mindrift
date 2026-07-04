// Emotion type used across the avatar system
export type Emotion = "neutral" | "happy" | "calm" | "sad" | "stressed" | "excited" | "concerned";

/**
 * Detect the dominant emotion from an AI response text.
 * Called every time the AI sends a message.
 */
export function detectEmotion(text: string): Emotion {
  const t = text.toLowerCase();

  if (/great|amazing|fantastic|wonderful|excellent|proud|celebrat|congrat|awesome|love it/i.test(t)) return "excited";
  if (/happy|glad|joy|smile|laugh|yay|woo|cheer|delight/i.test(t)) return "happy";
  if (/calm|relax|breathe|peace|gentle|rest|sooth|meditat|mindful|tranquil/i.test(t)) return "calm";
  if (/stress|anxious|anxiety|overwhelm|panic|tension|pressure|burnout|exhaust/i.test(t)) return "stressed";
  if (/sad|sorry|unfortunate|difficult|tough|hard time|struggling|grief|loss|lonely/i.test(t)) return "concerned";
  if (/worry|concern|careful|check|notice|aware|sense|detect/i.test(t)) return "concerned";
  if (/depress|hopeless|empty|numb|dark|broken/i.test(t)) return "sad";

  return "neutral";
}

/** Per-emotion config: glow colour, CSS filter, status label, emoji */
export const EMOTION_CONFIG: Record<Emotion, {
  glow: string;
  filter: string;
  label: string;
  emoji: string;
  ring: string;
}> = {
  neutral:   { glow: "rgba(139,92,246,0.5)",  filter: "none",                          label: "Listening",   emoji: "🤍", ring: "ring-violet-400/40" },
  happy:     { glow: "rgba(250,204,21,0.6)",   filter: "sepia(0.2) saturate(1.4) hue-rotate(15deg)",  label: "Happy",       emoji: "😊", ring: "ring-yellow-400/60" },
  excited:   { glow: "rgba(251,146,60,0.6)",   filter: "saturate(1.5) brightness(1.1)", label: "Energised",   emoji: "🎉", ring: "ring-orange-400/60" },
  calm:      { glow: "rgba(6,182,212,0.5)",    filter: "hue-rotate(-10deg) saturate(0.9)", label: "Calm",     emoji: "😌", ring: "ring-cyan-400/50"   },
  stressed:  { glow: "rgba(239,68,68,0.6)",    filter: "saturate(1.3) hue-rotate(330deg)", label: "Concerned", emoji: "😰", ring: "ring-red-400/60"    },
  concerned: { glow: "rgba(245,158,11,0.5)",   filter: "sepia(0.3) saturate(1.2)",      label: "Empathetic",  emoji: "🫂", ring: "ring-amber-400/50"  },
  sad:       { glow: "rgba(99,102,241,0.5)",   filter: "saturate(0.6) brightness(0.9)", label: "Supportive",  emoji: "💙", ring: "ring-indigo-400/50" },
};
