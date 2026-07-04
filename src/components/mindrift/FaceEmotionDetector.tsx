import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useFaceEmotion } from "@/hooks/useFaceEmotion";

const EMOTION_STYLES: Record<
  string,
  { emoji: string; color: string; bg: string; border: string; label: string }
> = {
  Happy: {
    emoji: "😊",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    label: "Happy",
  },
  Sad: {
    emoji: "😢",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    label: "Sad",
  },
  Neutral: {
    emoji: "😐",
    color: "text-muted-foreground",
    bg: "bg-white/5",
    border: "border-white/10",
    label: "Neutral",
  },
  Angry: {
    emoji: "😠",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    label: "Angry",
  },
  Surprise: {
    emoji: "😲",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    label: "Surprise",
  },
};

export function FaceEmotionDetector() {
  const { emotion, loading, error, isModelReady, videoRef, canvasRef, startCamera, stopCamera } =
    useFaceEmotion();
  const [cameraStarted, setCameraStarted] = useState(false);
  const style = EMOTION_STYLES[emotion] || EMOTION_STYLES.Neutral;

  const handleStart = async () => {
    await startCamera();
    setCameraStarted(true);
  };

  const handleStop = async () => {
    stopCamera();
    setCameraStarted(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="glass-strong rounded-3xl p-6 border border-white/10 shadow-elegant space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="text-xl">📷</span> Face Emotion Detection
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Allow camera access to detect your current emotion.
          </p>
        </div>
        <div
          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            isModelReady
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-white/5 border-white/10 text-muted-foreground"
          }`}
        >
          {isModelReady ? "Model Ready" : "Loading Model"}
        </div>
      </div>

      {/* Webcam Preview */}
      <div className="relative aspect-video bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {!cameraStarted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-sm">
            <span className="text-4xl opacity-80">🤖</span>
            <p className="text-sm text-muted-foreground text-center max-w-[200px]">
              Your webcam feed is private and only processed locally.
            </p>
            <button
              onClick={handleStart}
              disabled={loading || !isModelReady}
              className="gradient-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-glow hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Loading AI Model..." : "Start Camera"}
            </button>
          </div>
        )}

        {cameraStarted && (
          <div className="absolute top-3 right-3">
            <button
              onClick={handleStop}
              className="glass px-3 py-1.5 rounded-lg text-xs font-semibold text-white hover:bg-white/10 transition border border-white/10"
            >
              Stop Camera
            </button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
          ⚠️ {error}
        </div>
      )}

      {/* Detected Emotion */}
      <motion.div
        key={emotion}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`p-4 rounded-2xl border flex items-center gap-4 ${style.bg} ${style.border}`}
      >
        <span className="text-4xl">{style.emoji}</span>
        <div>
          <div className={`text-xs uppercase tracking-widest font-bold ${style.color}`}>
            Detected Emotion
          </div>
          <div className={`text-2xl font-black text-white mt-0.5`}>{emotion}</div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-[10px] uppercase text-muted-foreground font-semibold">
            Confidence
          </div>
          <div className="text-sm font-bold text-white">Live</div>
        </div>
      </motion.div>
    </div>
  );
}
