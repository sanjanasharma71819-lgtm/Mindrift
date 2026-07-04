import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { moodApi } from "@/services/api";

const moods = [
  { emoji: "😄", label: "Great" },
  { emoji: "🙂", label: "Good" },
  { emoji: "😐", label: "Okay" },
  { emoji: "😕", label: "Off" },
  { emoji: "😣", label: "Rough" },
];

export function DailyCheckInModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<string | null>(null);
  const [energy, setEnergy] = useState(5);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setStep(0);
    setMood(null);
    setEnergy(5);
    setNote("");
    setError("");
    onClose();
  }

  async function handleSave() {
    if (!mood) return;
    setSaving(true);
    setError("");
    try {
      await moodApi.log(mood, energy, note);
      onSaved?.();
      reset();
    } catch (err: any) {
      setError(err.message || "Failed to save check-in. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm grid place-items-center p-4"
          onClick={reset}
        >
          <motion.div
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-3xl p-6 w-full max-w-md relative shadow-elegant"
          >
            <button onClick={reset} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/5">
              <X className="h-4 w-4" />
            </button>

            {step === 0 && (
              <>
                <h3 className="text-xl font-bold">How are you feeling?</h3>
                <p className="text-sm text-muted-foreground mt-1">Take a breath. There's no wrong answer.</p>
                <div className="grid grid-cols-5 gap-2 mt-6">
                  {moods.map((m) => (
                    <button
                      key={m.label}
                      onClick={() => setMood(m.label)}
                      className={`glass rounded-2xl p-3 flex flex-col items-center gap-1 transition ${
                        mood === m.label ? "ring-2 ring-accent shadow-glow" : "hover:bg-white/5"
                      }`}
                    >
                      <span className="text-2xl">{m.emoji}</span>
                      <span className="text-[10px] text-muted-foreground">{m.label}</span>
                    </button>
                  ))}
                </div>
                <button
                  disabled={!mood}
                  onClick={() => setStep(1)}
                  className="w-full mt-6 gradient-primary text-white py-3 rounded-xl text-sm font-medium disabled:opacity-40 shadow-glow"
                >
                  Continue
                </button>
              </>
            )}

            {step === 1 && (
              <>
                <h3 className="text-xl font-bold">Energy level</h3>
                <p className="text-sm text-muted-foreground mt-1">Where's your tank at right now?</p>
                <div className="mt-8">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={energy}
                    onChange={(e) => setEnergy(Number(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                  <div className="text-center mt-3 text-3xl font-bold text-gradient">{energy}/10</div>
                </div>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Anything on your mind? (optional)"
                  className="w-full mt-5 bg-white/5 border border-border rounded-xl p-3 text-sm outline-none focus:border-accent/50 placeholder:text-muted-foreground"
                />
                {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full mt-5 gradient-primary text-white py-3 rounded-xl text-sm font-medium shadow-glow disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save check-in · +20 XP"}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
