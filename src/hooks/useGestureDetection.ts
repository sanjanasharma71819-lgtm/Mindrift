import { useState, useEffect, useRef, useCallback } from "react";
import { FilesetResolver, GestureRecognizer, type GestureRecognizerResult } from "@mediapipe/tasks-vision";

export type DetectedGesture = "None" | "Closed_Fist" | "Open_Palm" | "Pointing_Up" | "Thumb_Down" | "Thumb_Up" | "Victory" | "ILoveYou";

interface UseGestureDetectionProps {
  onGesture?: (gesture: DetectedGesture) => void;
  cooldownMs?: number;
}

export function useGestureDetection({ onGesture, cooldownMs = 2000 }: UseGestureDetectionProps = {}) {
  const [isActive, setIsActive] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentGesture, setCurrentGesture] = useState<{ name: DetectedGesture; score: number } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const lastGestureTimeRef = useRef<number>(0);
  const lastGestureNameRef = useRef<DetectedGesture>("None");

  // Load Model
  const initModel = async () => {
    if (recognizerRef.current) return true;
    setIsModelLoading(true);
    setError(null);
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      const recognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
      });
      recognizerRef.current = recognizer;
      return true;
    } catch (err: any) {
      console.error("Failed to load gesture model:", err);
      setError("Failed to load AI gesture model.");
      return false;
    } finally {
      setIsModelLoading(false);
    }
  };

  const processVideo = useCallback(() => {
    if (!videoRef.current || !recognizerRef.current || !isActive) return;
    const video = videoRef.current;

    if (video.readyState >= 2) {
      const nowInMs = Date.now();
      const results = recognizerRef.current.recognizeForVideo(video, nowInMs);

      if (results.gestures.length > 0 && results.gestures[0].length > 0) {
        const gesture = results.gestures[0][0];
        const gestureName = gesture.categoryName as DetectedGesture;
        
        setCurrentGesture({ name: gestureName, score: gesture.score });

        // Cooldown logic to prevent spamming
        if (gestureName !== "None" && gesture.score > 0.6) {
           if (gestureName !== lastGestureNameRef.current || (nowInMs - lastGestureTimeRef.current) > cooldownMs) {
             lastGestureTimeRef.current = nowInMs;
             lastGestureNameRef.current = gestureName;
             if (onGesture) {
               onGesture(gestureName);
             }
           }
        }
      } else {
        setCurrentGesture(null);
        lastGestureNameRef.current = "None";
      }
    }
    
    animationFrameIdRef.current = requestAnimationFrame(processVideo);
  }, [isActive, onGesture, cooldownMs]);

  const startCamera = async () => {
    setError(null);
    try {
      const success = await initModel();
      if (!success) return;

      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
      streamRef.current = stream;
      // Don't assign to videoRef here because the video element may not be rendered yet.
      setIsActive(true);
    } catch (err: any) {
      console.error("Camera error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Camera access denied. Please allow permissions.");
      } else {
        setError("Could not access camera.");
      }
      setIsActive(false);
    }
  };

  const stopCamera = () => {
    setIsActive(false);
    setCurrentGesture(null);
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const toggleCamera = () => {
    if (isActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  useEffect(() => {
    if (isActive) {
      // Start processing loop once camera is active
      animationFrameIdRef.current = requestAnimationFrame(processVideo);
    }
    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isActive, processVideo]);

  // Assign stream to video element when both are ready
  useEffect(() => {
    if (isActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {
        // ignore play errors; may be caused by autoplay restrictions which we already muted
      });
    }
  }, [isActive, videoRef.current, streamRef.current]);
  return {
    videoRef,
    isActive,
    isModelLoading,
    error,
    currentGesture,
    toggleCamera
  };
}
