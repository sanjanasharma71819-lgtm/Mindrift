import { useState, useCallback } from "react";
import { Hand, Camera, CameraOff, X, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGestureDetection, type DetectedGesture } from "@/hooks/useGestureDetection";
import { useCompanion } from "@/context/CompanionContext";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

export function GestureOverlay() {
  const [isMinimized, setIsMinimized] = useState(false);
  const { setSpeaking } = useCompanion();
  const navigate = useNavigate();

  const handleGesture = useCallback((gesture: DetectedGesture) => {
    switch (gesture) {
      case "Open_Palm":
        setSpeaking(false);
        toast.info("AI speaking stopped via gesture", { icon: "✋" });
        break;
      case "ILoveYou":
        toast.success("Wave detected. Opening chat...", { icon: "👋" });
        navigate({ to: "/chat" });
        break;
      case "Victory":
        toast.success("Peace sign! Starting breathing exercise...", { icon: "✌️" });
        navigate({ to: "/chat" });
        break;
      case "Thumb_Up":
        toast.success("Positive feedback registered!", { icon: "👍" });
        break;
      case "Thumb_Down":
        toast.error("Negative feedback registered", { icon: "👎" });
        break;
      default:
        break;
    }
  }, [setSpeaking, navigate]);

  const {
    videoRef,
    isActive,
    isModelLoading,
    error,
    currentGesture,
    toggleCamera
  } = useGestureDetection({
    onGesture: handleGesture,
    cooldownMs: 2500 // Don't trigger same gesture more than once every 2.5s
  });

  return (
    <div className="glass-strong p-3 rounded-xl border border-primary/20 shadow-glow relative overflow-hidden group w-full flex flex-col gap-2">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-primary/10 to-accent/10 opacity-50 pointer-events-none transition-opacity group-hover:opacity-80" />
      
      {/* Header / Toggle */}
      <div className="relative z-10 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase text-accent font-bold mb-0.5 flex items-center gap-1 drop-shadow-[0_0_5px_rgba(0,212,255,0.8)]">
            <Hand className="w-3 h-3 animate-pulse" /> Gesture Control
          </div>
          <div className="text-[9px] text-muted-foreground">
            {isActive ? "Camera active" : "Camera off"}
          </div>
        </div>
        <button
          onClick={toggleCamera}
          className={`h-6 w-6 rounded-full border flex items-center justify-center transition-all ${
            isActive 
              ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-400" 
              : "border-accent/50 bg-white/5 text-muted-foreground hover:bg-white/10"
          }`}
          title={isActive ? "Disable gesture recognition" : "Enable gesture recognition"}
        >
          {isActive ? <Camera className="w-3 h-3" /> : <CameraOff className="w-3 h-3" />}
        </button>
      </div>

      {/* Video Preview */}
      <AnimatePresence>
        {isActive && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative aspect-video bg-black/40 rounded-lg overflow-hidden border border-white/5 mt-1"
          >
            <video
              ref={videoRef}
              className="w-full h-full object-cover mirror"
              style={{ transform: "scaleX(-1)" }} // Mirror effect for user facing camera
              playsInline
              muted
            />
            {isModelLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
                <span className="text-[9px] text-muted-foreground">Loading AI Model...</span>
              </div>
            )}
            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-rose-500/20 p-2 text-center">
                <span className="text-[9px] text-rose-200">{error}</span>
              </div>
            )}

            {/* Gesture Badge overlay on video */}
            <AnimatePresence>
              {currentGesture && currentGesture.name !== "None" && currentGesture.score > 0.6 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-1.5"
                >
                  <span className="text-[10px]">
                    {currentGesture.name === "ILoveYou" ? "👋" :
                     currentGesture.name === "Victory" ? "✌️" :
                     currentGesture.name === "Open_Palm" ? "✋" :
                     currentGesture.name === "Thumb_Up" ? "👍" :
                     currentGesture.name === "Thumb_Down" ? "👎" : "✋"}
                  </span>
                  <span className="text-[9px] font-medium text-white shadow-sm">
                    {Math.round(currentGesture.score * 100)}%
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
