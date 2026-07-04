/**
 * AvatarScene3D (index.tsx)
 *
 * R3F Canvas wrapper.
 * Wrapped in ClientOnly → prevents SSR crash (Three.js needs WebGL / DOM).
 * Wrapped in AvatarErrorBoundary → a canvas crash never kills the whole page.
 */
import { Suspense, Component, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import type { Emotion } from "@/lib/emotion";
import AvatarMesh from "./AvatarMesh";
import ClientOnly from "../ClientOnly";

// ── Inline Error Boundary ──────────────────────────────────────────────────
class AvatarErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("[Avatar3D] Canvas error caught by boundary:", error.message);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// ── Props ──────────────────────────────────────────────────────────────────
interface Props {
  speaking: boolean;
  emergency: boolean;
  emotion: Emotion;
  width?: number;
  height?: number;
  interactive?: boolean;
}

// ── Fallback shown when WebGL is unavailable ───────────────────────────────
function CanvasFallback({ width = 220, height = 280 }: { width?: number; height?: number }) {
  return (
    <div
      style={{ width, height }}
      className="flex items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20"
    >
      <span className="text-4xl animate-pulse">🤖</span>
    </div>
  );
}

// ── Main export ────────────────────────────────────────────────────────────
export default function AvatarScene3D({
  speaking,
  emergency,
  emotion,
  width = 220,
  height = 280,
  interactive = false,
}: Props) {
  return (
    <ClientOnly fallback={<CanvasFallback width={width} height={height} />}>
      <AvatarErrorBoundary fallback={<CanvasFallback width={width} height={height} />}>
        <div style={{ width, height }} className="relative rounded-2xl overflow-hidden">
          <Canvas
            shadows
            camera={{ position: [0, 0.4, 2.2], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            style={{ background: "transparent" }}
          >
            {/* Lighting */}
            <ambientLight intensity={0.6} />
            <directionalLight
              position={[3, 5, 3]}
              intensity={1.2}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-2, 2, -1]} intensity={0.4} color="#8b5cf6" />
            <pointLight
              position={[0, 3, 1]}
              intensity={emergency ? 2.5 : 1.0}
              color={emergency ? "#ef4444" : "#7c3aed"}
              distance={6}
            />

            {/* Environment preset for reflections */}
            <Suspense fallback={null}>
              <Environment preset="city" />
            </Suspense>

            {/* Avatar mesh */}
            <Suspense fallback={null}>
              <AvatarMesh speaking={speaking} emergency={emergency} emotion={emotion} />
            </Suspense>

            {interactive && (
              <OrbitControls
                enablePan={false}
                enableZoom={false}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI / 1.8}
              />
            )}
          </Canvas>
        </div>
      </AvatarErrorBoundary>
    </ClientOnly>
  );
}
