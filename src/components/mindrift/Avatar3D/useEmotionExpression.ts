import { useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Emotion } from "@/lib/emotion";

// Emotion → glow color (RGB 0-1)
const EMOTION_COLORS: Record<Emotion, THREE.Color> = {
  neutral: new THREE.Color(0.55, 0.36, 0.96),
  happy: new THREE.Color(0.98, 0.8, 0.08),
  excited: new THREE.Color(0.98, 0.57, 0.24),
  calm: new THREE.Color(0.02, 0.71, 0.83),
  stressed: new THREE.Color(0.94, 0.27, 0.27),
  concerned: new THREE.Color(0.96, 0.62, 0.04),
  sad: new THREE.Color(0.39, 0.4, 0.95),
};

export const EMOTION_TRANSFORMS: Record<
  Emotion,
  {
    browLift: number;
    mouthScaleX: number;
    mouthY: number;
    browFurrow: number;
  }
> = {
  neutral: { browLift: 0, mouthScaleX: 1.0, mouthY: 0, browFurrow: 0 },
  happy: { browLift: 0.008, mouthScaleX: 1.25, mouthY: 0.01, browFurrow: -0.05 },
  excited: { browLift: 0.015, mouthScaleX: 1.4, mouthY: 0.015, browFurrow: -0.08 },
  calm: { browLift: 0, mouthScaleX: 1.05, mouthY: 0.003, browFurrow: 0 },
  stressed: { browLift: -0.005, mouthScaleX: 0.85, mouthY: -0.008, browFurrow: 0.18 },
  concerned: { browLift: 0.005, mouthScaleX: 0.9, mouthY: -0.005, browFurrow: 0.1 },
  sad: { browLift: -0.008, mouthScaleX: 0.8, mouthY: -0.012, browFurrow: 0.12 },
};

interface ExpressionRefs {
  eyeMatRef: RefObject<THREE.MeshStandardMaterial | null>;
  glowMatRef: RefObject<THREE.MeshStandardMaterial | null>;
  leftBrowRef: RefObject<THREE.Mesh | null>;
  rightBrowRef: RefObject<THREE.Mesh | null>;
  mouthRef: RefObject<THREE.Mesh | null>;
}

export function useEmotionExpression(refs: ExpressionRefs, emotion: Emotion, emergency: boolean) {
  const effectiveEmotion: Emotion = emergency ? "stressed" : emotion;
  const currentColor = useRef(new THREE.Color());

  useFrame((_, delta) => {
    const target = EMOTION_COLORS[effectiveEmotion];
    const colorLerp = 1 - Math.pow(0.005, delta);
    const meshLerp = 1 - Math.pow(0.01, delta);

    // Smoothly interpolate glow / eye color
    if (refs.glowMatRef.current) {
      currentColor.current.lerp(target, colorLerp);
      refs.glowMatRef.current.emissive.copy(currentColor.current);
      refs.glowMatRef.current.emissiveIntensity = emergency ? 3.0 : 1.8;
    }
    if (refs.eyeMatRef.current) {
      refs.eyeMatRef.current.emissive.lerp(target, colorLerp);
      refs.eyeMatRef.current.emissiveIntensity = 1.4;
    }

    const xf = EMOTION_TRANSFORMS[effectiveEmotion];

    if (refs.leftBrowRef.current) {
      refs.leftBrowRef.current.position.y = THREE.MathUtils.lerp(
        refs.leftBrowRef.current.position.y,
        0.18 + xf.browLift,
        meshLerp,
      );
      refs.leftBrowRef.current.rotation.z = THREE.MathUtils.lerp(
        refs.leftBrowRef.current.rotation.z,
        xf.browFurrow,
        meshLerp,
      );
    }
    if (refs.rightBrowRef.current) {
      refs.rightBrowRef.current.position.y = THREE.MathUtils.lerp(
        refs.rightBrowRef.current.position.y,
        0.18 + xf.browLift,
        meshLerp,
      );
      refs.rightBrowRef.current.rotation.z = THREE.MathUtils.lerp(
        refs.rightBrowRef.current.rotation.z,
        -xf.browFurrow,
        meshLerp,
      );
    }
    if (refs.mouthRef.current) {
      refs.mouthRef.current.scale.x = THREE.MathUtils.lerp(
        refs.mouthRef.current.scale.x,
        xf.mouthScaleX,
        meshLerp,
      );
      refs.mouthRef.current.position.y = THREE.MathUtils.lerp(
        refs.mouthRef.current.position.y,
        -0.14 + xf.mouthY,
        meshLerp,
      );
    }
  });
}
