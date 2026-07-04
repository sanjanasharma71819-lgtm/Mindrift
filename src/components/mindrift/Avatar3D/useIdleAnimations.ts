import { useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface IdleRefs {
  headRef: RefObject<THREE.Mesh | null>;
  chestRef: RefObject<THREE.Mesh | null>;
  leftEyelidRef: RefObject<THREE.Mesh | null>;
  rightEyelidRef: RefObject<THREE.Mesh | null>;
  leftEyeRef: RefObject<THREE.Mesh | null>;
  rightEyeRef: RefObject<THREE.Mesh | null>;
  leftArmRef: RefObject<THREE.Mesh | null>;
  rightArmRef: RefObject<THREE.Mesh | null>;
  jawRef: RefObject<THREE.Mesh | null>;
}

export function useIdleAnimations(refs: IdleRefs, speaking: boolean) {
  const clock = useRef(0);
  const nextBlink = useRef(Math.random() * 3 + 2);
  const blinkState = useRef<"open" | "closing" | "closed" | "opening">("open");
  const blinkTimer = useRef(0);
  const eyeTargetX = useRef(0);
  const eyeTargetY = useRef(0);
  const eyeChangeTimer = useRef(0);

  useFrame((_, delta) => {
    clock.current += delta;
    const t = clock.current;

    // ── Breathing (chest scale) ──
    if (refs.chestRef.current) {
      const breathe = 1 + Math.sin(t * 1.2) * 0.025;
      refs.chestRef.current.scale.set(breathe, breathe, breathe);
    }

    // ── Head bob (subtle Y position + X/Y rotation) ──
    if (refs.headRef.current) {
      refs.headRef.current.position.y =
        1.42 + Math.sin(t * 1.2) * 0.012 + (speaking ? Math.sin(t * 5) * 0.018 : 0);
      refs.headRef.current.rotation.x =
        Math.sin(t * 0.8) * 0.04 + (speaking ? Math.sin(t * 4.5) * 0.06 : 0);
      refs.headRef.current.rotation.y =
        Math.sin(t * 0.5) * 0.06 + (speaking ? Math.sin(t * 3.2) * 0.04 : 0);
      refs.headRef.current.rotation.z = Math.sin(t * 0.6) * 0.02;
    }

    // ── Arm idle swing + speaking gestures ──
    if (refs.leftArmRef.current) {
      refs.leftArmRef.current.rotation.z =
        0.3 + Math.sin(t * 1.1) * 0.08 + (speaking ? Math.sin(t * 2.8) * 0.15 : 0);
      refs.leftArmRef.current.rotation.x = speaking ? Math.sin(t * 3.1) * 0.12 : 0;
    }
    if (refs.rightArmRef.current) {
      refs.rightArmRef.current.rotation.z =
        -0.3 +
        Math.sin(t * 1.1 + Math.PI) * 0.08 +
        (speaking ? Math.sin(t * 2.8 + Math.PI) * 0.15 : 0);
      refs.rightArmRef.current.rotation.x = speaking ? Math.sin(t * 3.1 + Math.PI) * 0.12 : 0;
    }

    // ── Blink state machine ──
    nextBlink.current -= delta;
    if (nextBlink.current <= 0 && blinkState.current === "open") {
      blinkState.current = "closing";
      blinkTimer.current = 0;
      nextBlink.current = Math.random() * 4 + 2.5;
    }

    blinkTimer.current += delta;

    const setEyelidScale = (scaleY: number) => {
      [refs.leftEyelidRef.current, refs.rightEyelidRef.current].forEach((lid) => {
        if (lid) lid.scale.y = Math.max(0.05, scaleY);
      });
    };

    if (blinkState.current === "closing") {
      const progress = Math.min(blinkTimer.current / 0.06, 1);
      setEyelidScale(1 - progress);
      if (progress >= 1) {
        blinkState.current = "closed";
        blinkTimer.current = 0;
      }
    } else if (blinkState.current === "closed") {
      if (blinkTimer.current > 0.05) {
        blinkState.current = "opening";
        blinkTimer.current = 0;
      }
    } else if (blinkState.current === "opening") {
      const progress = Math.min(blinkTimer.current / 0.08, 1);
      setEyelidScale(progress);
      if (progress >= 1) blinkState.current = "open";
    }

    // ── Eye movement (slow natural saccades) ──
    eyeChangeTimer.current -= delta;
    if (eyeChangeTimer.current <= 0) {
      eyeTargetX.current = (Math.random() - 0.5) * 0.025;
      eyeTargetY.current = (Math.random() - 0.5) * 0.018;
      eyeChangeTimer.current = Math.random() * 2 + 1.5;
    }

    const lerpFactor = 1 - Math.pow(0.02, delta);

    // Left iris
    if (refs.leftEyeRef.current) {
      refs.leftEyeRef.current.position.x = THREE.MathUtils.lerp(
        refs.leftEyeRef.current.position.x,
        eyeTargetX.current,
        lerpFactor,
      );
      refs.leftEyeRef.current.position.y = THREE.MathUtils.lerp(
        refs.leftEyeRef.current.position.y,
        eyeTargetY.current,
        lerpFactor,
      );
    }
    // Right iris
    if (refs.rightEyeRef.current) {
      refs.rightEyeRef.current.position.x = THREE.MathUtils.lerp(
        refs.rightEyeRef.current.position.x,
        eyeTargetX.current,
        lerpFactor,
      );
      refs.rightEyeRef.current.position.y = THREE.MathUtils.lerp(
        refs.rightEyeRef.current.position.y,
        eyeTargetY.current,
        lerpFactor,
      );
    }
  });
}
