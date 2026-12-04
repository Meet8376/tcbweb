"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer } from "@react-three/drei";
import type { ReactNode, RefObject } from "react";
import Mascot, { type Pointer } from "./Mascot";

function Stage({ children }: { children: ReactNode }) {
  const { viewport } = useThree();
  const wide = viewport.aspect > 1.05;
  const s = wide ? Math.min(0.9, viewport.height / 6.1, viewport.width / 9.5) : Math.min(0.78, viewport.width / 4.3);
  const x = wide ? Math.min(viewport.width * 0.22, 2.75) : 0;
  const y = wide ? -0.18 : -viewport.height / 2 + 0.35 + 2.45 * s;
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
      camera={{ position: [0, 0.15, 9.4], fov: 35 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.78} />
      <directionalLight position={[2.5, 5, 6.5]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-4, 2, 4]} intensity={0.85} color="#e6f7f6" />
      <pointLight position={[-3.5, 1.5, -2.5]} color="#10C4CF" intensity={22} distance={14} />
      <pointLight position={[3.8, -0.5, -2.5]} color="#2ba89d" intensity={22} distance={14} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.6} position={[0, 4, 5]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#10C4CF" position={[-6, 1, -1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#071d30" position={[6, 0, -1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
      </Environment>

      <Stage>
        <Float speed={1.1} rotationIntensity={0.05} floatIntensity={0.16} floatingRange={[-0.025, 0.025]}>
          <Mascot pointer={pointer} onPoke={onPoke} showBack={showBack} />
        </Float>
        <ContactShadows position={[0, -2.52, 0]} opacity={0.5} scale={4.6} blur={2.4} far={3} color="#000000" />
      </Stage>
    </Canvas>
  );
}
