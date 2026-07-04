/**
 * AvatarMesh.tsx
 * Procedural humanoid avatar built from Three.js primitives.
 * No external model file needed.
 */
import { useRef } from "react";
import * as THREE from "three";
import type { Emotion } from "@/lib/emotion";
import { useIdleAnimations } from "./useIdleAnimations";
import { useLipsync } from "./useLipsync";
import { useEmotionExpression } from "./useEmotionExpression";

interface Props {
  speaking: boolean;
  emergency: boolean;
  emotion: Emotion;
}

const SKIN = "#e8c9a0";
const HAIR = "#2d1a0e";
const BROW = "#5c3010";
const CLOTH = "#3b2d5f";
const LIP = "#b57060";

export default function AvatarMesh({ speaking, emergency, emotion }: Props) {
  // ── Mesh refs ──────────────────────────────────────────────
  const headRef = useRef<THREE.Mesh>(null);
  const chestRef = useRef<THREE.Mesh>(null);
  const leftEyelidRef = useRef<THREE.Mesh>(null);
  const rightEyelidRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const jawRef = useRef<THREE.Mesh>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  // ── Material refs ───────────────────────────────────────────
  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const glowMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // ── Animation hooks ─────────────────────────────────────────
  useIdleAnimations(
    {
      headRef,
      chestRef,
      leftEyelidRef,
      rightEyelidRef,
      leftEyeRef,
      rightEyeRef,
      leftArmRef,
      rightArmRef,
      jawRef,
    },
    speaking,
  );
  useLipsync(jawRef, speaking);
  useEmotionExpression(
    { eyeMatRef, glowMatRef, leftBrowRef, rightBrowRef, mouthRef },
    emotion,
    emergency,
  );

  return (
    <group position={[0, -0.82, 0]}>
      {/* ═══ TORSO ═══ */}
      <mesh ref={chestRef} position={[0, 0.82, 0]} castShadow>
        <capsuleGeometry args={[0.27, 0.55, 8, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} metalness={0.04} />
      </mesh>

      {/* ═══ NECK ═══ */}
      <mesh position={[0, 1.27, 0]}>
        <cylinderGeometry args={[0.095, 0.115, 0.18, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} metalness={0.04} />
      </mesh>

      {/* ═══ HEAD ═══ */}
      <mesh ref={headRef} position={[0, 1.42, 0]} castShadow>
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshStandardMaterial color={SKIN} roughness={0.5} metalness={0.04} />

        {/* ── HAIR CAP ── */}
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.275, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={HAIR} roughness={0.85} metalness={0.08} />
        </mesh>

        {/* ── LEFT EAR ── */}
        <mesh position={[-0.275, 0, 0]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.6} />
        </mesh>
        {/* ── RIGHT EAR ── */}
        <mesh position={[0.275, 0, 0]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshStandardMaterial color={SKIN} roughness={0.6} />
        </mesh>

        {/* ── LEFT EYE SOCKET ── */}
        <mesh position={[-0.09, 0.06, 0.245]}>
          <sphereGeometry args={[0.062, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.15} />

          {/* Left iris — ref for eye-tracking */}
          <mesh ref={leftEyeRef} position={[0, 0, 0.058]} rotation={[0, 0, 0]}>
            <circleGeometry args={[0.036, 20]} />
            <meshStandardMaterial
              ref={eyeMatRef}
              color="#0a0520"
              emissive="#7c3aed"
              emissiveIntensity={1.4}
              roughness={0.05}
            />
          </mesh>

          {/* Left eyelid — slides down to blink */}
          <mesh ref={leftEyelidRef} position={[0, 0.035, 0.06]}>
            <boxGeometry args={[0.126, 0.062, 0.008]} />
            <meshStandardMaterial color={SKIN} roughness={0.5} />
          </mesh>
        </mesh>

        {/* ── RIGHT EYE SOCKET ── */}
        <mesh position={[0.09, 0.06, 0.245]}>
          <sphereGeometry args={[0.062, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.15} />

          {/* Right iris — ref for eye-tracking */}
          <mesh ref={rightEyeRef} position={[0, 0, 0.058]}>
            <circleGeometry args={[0.036, 20]} />
            <meshStandardMaterial
              color="#0a0520"
              emissive="#7c3aed"
              emissiveIntensity={1.4}
              roughness={0.05}
            />
          </mesh>

          {/* Right eyelid */}
          <mesh ref={rightEyelidRef} position={[0, 0.035, 0.06]}>
            <boxGeometry args={[0.126, 0.062, 0.008]} />
            <meshStandardMaterial color={SKIN} roughness={0.5} />
          </mesh>
        </mesh>

        {/* ── NOSE ── */}
        <mesh position={[0, -0.03, 0.265]} rotation={[0.3, 0, 0]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial color="#d4a87a" roughness={0.7} />
        </mesh>

        {/* ── LEFT BROW ── */}
        <mesh ref={leftBrowRef} position={[-0.095, 0.18, 0.248]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.09, 0.018, 0.01]} />
          <meshStandardMaterial color={BROW} roughness={0.85} />
        </mesh>
        {/* ── RIGHT BROW ── */}
        <mesh ref={rightBrowRef} position={[0.095, 0.18, 0.248]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.09, 0.018, 0.01]} />
          <meshStandardMaterial color={BROW} roughness={0.85} />
        </mesh>

        {/* ── UPPER LIP / MOUTH ── */}
        <mesh ref={mouthRef} position={[0, -0.14, 0.258]}>
          <boxGeometry args={[0.1, 0.02, 0.01]} />
          <meshStandardMaterial color={LIP} roughness={0.45} />
        </mesh>

        {/* ── JAW (lipsync driven) ── */}
        <mesh ref={jawRef} position={[0, -0.21, 0.248]}>
          <boxGeometry args={[0.085, 0.018, 0.01]} />
          <meshStandardMaterial color={LIP} roughness={0.45} />
        </mesh>
      </mesh>

      {/* ═══ LEFT ARM ═══ */}
      <mesh ref={leftArmRef} position={[-0.4, 0.86, 0]} rotation={[0, 0, 0.32]}>
        <capsuleGeometry args={[0.085, 0.44, 6, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} metalness={0.04} />
        {/* Hand */}
        <mesh position={[0, -0.27, 0]}>
          <sphereGeometry args={[0.088, 12, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
      </mesh>

      {/* ═══ RIGHT ARM ═══ */}
      <mesh ref={rightArmRef} position={[0.4, 0.86, 0]} rotation={[0, 0, -0.32]}>
        <capsuleGeometry args={[0.085, 0.44, 6, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.55} metalness={0.04} />
        {/* Hand */}
        <mesh position={[0, -0.27, 0]}>
          <sphereGeometry args={[0.088, 12, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.55} />
        </mesh>
      </mesh>

      {/* ═══ HIPS ═══ */}
      <mesh position={[0, 0.46, 0]}>
        <capsuleGeometry args={[0.21, 0.08, 6, 12]} />
        <meshStandardMaterial color={CLOTH} roughness={0.72} />
      </mesh>

      {/* ═══ LEFT LEG ═══ */}
      <mesh position={[-0.14, 0.12, 0]}>
        <capsuleGeometry args={[0.095, 0.42, 6, 12]} />
        <meshStandardMaterial color={CLOTH} roughness={0.72} />
      </mesh>

      {/* ═══ RIGHT LEG ═══ */}
      <mesh position={[0.14, 0.12, 0]}>
        <capsuleGeometry args={[0.095, 0.42, 6, 12]} />
        <meshStandardMaterial color={CLOTH} roughness={0.72} />
      </mesh>

      {/* ═══ EMOTION GLOW ORB (floats above head) ═══ */}
      <mesh position={[0, 2.02, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          ref={glowMatRef}
          color="#000000"
          emissive="#7c3aed"
          emissiveIntensity={1.8}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* ═══ GROUND SHADOW ═══ */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 32]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.22} roughness={1} />
      </mesh>
    </group>
  );
}
