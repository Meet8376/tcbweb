"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import type { ReactNode, RefObject } from "react";
import Mascot, { type Pointer } from "./Mascot";

function Stage({ children }: { children: ReactNode }) {
  const { viewport } = useThree();
  const wide = viewport.aspect > 1.05;
  const s = wide ? Math.min(0.92, viewport.height / 5.4, viewport.width / 8.8) : Math.min(0.84, viewport.width / 4.2);
  const x = wide ? Math.min(viewport.width * 0.23, 2.85) : 0;
  const y = wide ? -0.45 : -viewport.height / 2 + 0.35 + 1.95 * s;
  return (
    <group position={[x, y, 0]} scale={s}>
      {children}
    </group>
  );
}

export default function HeroScene({
  pointer,
  onPoke,
  showBack,
}: {
  pointer: RefObject<Pointer>;
  onPoke: () => void;
  showBack?: boolean;
}) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.05, 9.4], fov: 35 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      {/* Clean neutral studio lighting so white hoodie stays snow-white & black jeans stay rich black */}
      <ambientLight intensity={1.15} color="#ffffff" />
      <directionalLight position={[2.2, 4.5, 6.5]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-4, 2, 4]} intensity={0.75} color="#eef6f8" />
      <pointLight position={[-3.2, 2.0, -3.5]} color="#4cd4cd" intensity={4.5} distance={12} />

      <Stage>
        <Float speed={1.1} rotationIntensity={0.04} floatIntensity={0.14} floatingRange={[-0.02, 0.02]}>
          <Mascot pointer={pointer} onPoke={onPoke} showBack={showBack} />
        </Float>
        <ContactShadows position={[0, -1.9, 0]} opacity={0.48} scale={4.6} blur={2.4} far={3} color="#000000" />
      </Stage>
    </Canvas>
  );
}
