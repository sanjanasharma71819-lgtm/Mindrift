import { useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function useLipsync(jawRef: RefObject<THREE.Mesh | null>, speaking: boolean) {
  const lipsyncClock = useRef(0);
  const currentJawScale = useRef(1.0);

  useFrame((_, delta) => {
    lipsyncClock.current += delta;
    const t = lipsyncClock.current;

    if (!jawRef.current) return;

    if (speaking) {
      // Combine multiple frequencies for natural, organic jaw movement
      const fast = Math.sin(t * 18) * 0.4;
      const mid = Math.sin(t * 9 + 1.2) * 0.3;
      const slow = Math.sin(t * 4 + 0.5) * 0.2;
      const combined = fast + mid + slow;
      const targetScale = 1 - Math.max(0, combined) * 0.35;
      currentJawScale.current = THREE.MathUtils.lerp(currentJawScale.current, targetScale, 0.35);
    } else {
      // Lerp jaw back to closed
      currentJawScale.current = THREE.MathUtils.lerp(currentJawScale.current, 1.0, 0.15);
    }

    jawRef.current.scale.y = currentJawScale.current;
    // Slightly offset position so the jaw drops open naturally
    jawRef.current.position.y = -0.21 + (1 - currentJawScale.current) * 0.04;
  });
}
