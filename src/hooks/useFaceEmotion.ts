import { useEffect, useRef, useState, useCallback } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { request } from "@/services/api";

export type Emotion = "Happy" | "Sad" | "Neutral" | "Angry" | "Surprise";

interface FaceLandmarkerResult {
  faceLandmarks: Array<Array<{ x: number; y: number; z?: number }>>;
}

// Key landmark indices (478-point model)
const MOUTH_TOP = 13;
const MOUTH_BOTTOM = 14;
const MOUTH_LEFT = 61;
const MOUTH_RIGHT = 291;
const MOUTH_CENTER = 1; // approximate center between lips
const LEFT_EYE_TOP = 159;
const LEFT_EYE_BOTTOM = 145;
const RIGHT_EYE_TOP = 386;
const RIGHT_EYE_BOTTOM = 374;
const LEFT_BROW_INNER = 46;
const LEFT_BROW_OUTER = 105;
const RIGHT_BROW_INNER = 276;
const RIGHT_BROW_OUTER = 334;
const NOSE_TIP = 1;

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function classifyEmotion(landmarks: Array<{ x: number; y: number }>): Emotion {
  if (!landmarks || landmarks.length === 0) return "Neutral";

  const mouthTop = landmarks[MOUTH_TOP];
  const mouthBottom = landmarks[MOUTH_BOTTOM];
  const mouthLeft = landmarks[MOUTH_LEFT];
  const mouthRight = landmarks[MOUTH_RIGHT];
  const mouthCenter = landmarks[MOUTH_CENTER];

  const leftEyeTop = landmarks[LEFT_EYE_TOP];
  const leftEyeBottom = landmarks[LEFT_EYE_BOTTOM];
  const rightEyeTop = landmarks[RIGHT_EYE_TOP];
  const rightEyeBottom = landmarks[RIGHT_EYE_BOTTOM];

  const leftBrowInner = landmarks[LEFT_BROW_INNER];
  const leftBrowOuter = landmarks[LEFT_BROW_OUTER];
  const rightBrowInner = landmarks[RIGHT_BROW_INNER];
  const rightBrowOuter = landmarks[RIGHT_BROW_OUTER];

  const mouthWidth = dist(mouthLeft, mouthRight);
  const mouthHeight = dist(mouthTop, mouthBottom);
  const mouthCornerLeft = mouthLeft;
  const mouthCornerRight = mouthRight;

  const leftEyeHeight = dist(leftEyeTop, leftEyeBottom);
  const rightEyeHeight = dist(rightEyeTop, rightEyeBottom);
  const eyeAvgHeight = (leftEyeHeight + rightEyeHeight) / 2;

  const browAvgY =
    (leftBrowInner.y + leftBrowOuter.y + rightBrowInner.y + rightBrowOuter.y) / 4;

  const mouthCenterY = (mouthTop.y + mouthBottom.y) / 2;
  const mouthAspectRatio = mouthWidth > 0 ? mouthHeight / mouthWidth : 0;

  const mouthCornerRaise =
    ((mouthCornerLeft.y - mouthCenterY) + (mouthCornerRight.y - mouthCenterY)) / 2;

  const browRaise = mouthCenterY - browAvgY;

  // Heuristics
  if (mouthAspectRatio > 0.35 && browRaise > 0.08) {
    return "Surprise";
  }
  if (mouthAspectRatio > 0.15 && mouthCornerRaise < -0.015) {
    return "Happy";
  }
  if (mouthCornerRaise > 0.02 && mouthAspectRatio < 0.2) {
    return "Sad";
  }
  if (browRaise < 0.02 && mouthAspectRatio < 0.2 && eyeAvgHeight < 0.03) {
    return "Angry";
  }
  return "Neutral";
}

export function useFaceEmotion() {
  const [emotion, setEmotion] = useState<Emotion>("Neutral");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModelReady, setIsModelReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const animationFrameRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastSentEmotionRef = useRef<Emotion | null>(null);
  const lastSentTimeRef = useRef<number>(0);
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const postEmotion = useCallback(async (emotionValue: Emotion) => {
    try {
      await request("/emotion/detect", {
        method: "POST",
        body: JSON.stringify({ emotion: emotionValue, timestamp: new Date().toISOString() }),
      });
    } catch (err) {
      console.warn("Failed to send emotion to backend:", err);
    }
  }, []);

  useEffect(() => {
    if (sendTimerRef.current) {
      clearTimeout(sendTimerRef.current);
      sendTimerRef.current = null;
    }

    const now = Date.now();
    const timeSinceLastSend = now - lastSentTimeRef.current;

    if (emotion !== lastSentEmotionRef.current) {
      if (timeSinceLastSend >= 5000) {
        postEmotion(emotion);
        lastSentEmotionRef.current = emotion;
        lastSentTimeRef.current = now;
      } else {
        sendTimerRef.current = setTimeout(() => {
          postEmotion(emotion);
          lastSentEmotionRef.current = emotion;
          lastSentTimeRef.current = Date.now();
        }, 5000 - timeSinceLastSend);
      }
    }

    return () => {
      if (sendTimerRef.current) {
        clearTimeout(sendTimerRef.current);
      }
    };
  }, [emotion, postEmotion]);

  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = 0;
    }
    const stream = videoRef.current?.srcObject as MediaStream | null;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    }
  }, []);

  const initModel = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU",
        },
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
        numFaces: 1,
        runningMode: "VIDEO",
      });

      faceLandmarkerRef.current = faceLandmarker;
      setIsModelReady(true);
      setLoading(false);
    } catch (err: any) {
      console.error("Failed to load FaceLandmarker:", err);
      setError(err.message || "Failed to load face landmarker model");
      setLoading(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (!videoRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      const detect = async () => {
        if (
          !videoRef.current ||
          !faceLandmarkerRef.current ||
          videoRef.current.currentTime === lastVideoTimeRef.current
        ) {
          animationFrameRef.current = requestAnimationFrame(detect);
          return;
        }

        lastVideoTimeRef.current = videoRef.current.currentTime;

        const result = faceLandmarkerRef.current.detectForVideo(
          videoRef.current,
          performance.now()
        );

        const faceLandmarks = (result as unknown as FaceLandmarkerResult).faceLandmarks;
        if (faceLandmarks && faceLandmarks.length > 0) {
          const detected = classifyEmotion(faceLandmarks[0]);
          setEmotion(detected);
        } else {
          setEmotion("Neutral");
        }

        animationFrameRef.current = requestAnimationFrame(detect);
      };

      animationFrameRef.current = requestAnimationFrame(detect);
    } catch (err: any) {
      console.error("Camera error:", err);
      setError(err.message || "Camera access denied");
    }
  }, []);

  useEffect(() => {
    initModel();

    return () => {
      stopCamera();
      if (faceLandmarkerRef.current) {
        faceLandmarkerRef.current.close();
      }
    };
  }, [initModel, stopCamera]);

  return {
    emotion,
    loading,
    error,
    isModelReady,
    videoRef,
    canvasRef,
    startCamera,
    stopCamera,
  };
}
