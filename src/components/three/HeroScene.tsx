"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import type { ReactNode, RefObject } from "react";
import Mascot, { type Pointer } from "./Mascot";

function Stage({ children }: { children: ReactNode }) {
  const { viewport } = useThree();
  const wide = viewport.aspect > 1.05;
  const s = wide ? Math.min(1, viewport.height / 5.4, viewport.width / 9) : Math.min(0.85, viewport.width / 4.4);
  const x = wide ? Math.min(viewport.width * 0.28, 3.5) : 0;
  const y = wide ? -0.05 : -viewport.height / 2 + 0.35 + 2.13 * s;
  return (
    <group position={[x, y, 0]} scale={s}>
      {children}
    </group>
  );
}

/** Holographic telemetry pedestal beneath the mascot's chunky sneakers. */
function HologramPedestal() {
  return (
    <group position={[0, -2.2, 0.08]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 0.96, 64]} />
        <meshBasicMaterial color="#13cdce" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[1.2, 1.23, 64]} />
        <meshBasicMaterial color="#13cdce" transparent opacity={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[0.9, 48]} />
        <meshBasicMaterial color="#071d30" transparent opacity={0.58} />
      </mesh>
    </group>
  );
}

function GlassBits() {
  const glass = (color: string) => (
    <meshPhysicalMaterial
      color={color}
      transparent
      opacity={0.45}
      roughness={0.12}
      metalness={0.15}
      clearcoat={1}
      iridescence={0.35}
      iridescenceIOR={1.35}
      envMapIntensity={2.2}
    />
  );
  const { viewport } = useThree();
  const wide = viewport.aspect > 1.05;
  return (
    <group>
      <Float speed={1.3} rotationIntensity={1.4} floatIntensity={1.6}>
        <mesh position={wide ? [-6.0, -2.3, -3.5] : [-1.8, 2.2, -3]} scale={wide ? 1 : 0.7}>
          <torusKnotGeometry args={[0.42, 0.15, 160, 24]} />
          {glass("#13cdce")}
        </mesh>
      </Float>
      <Float speed={1.7} rotationIntensity={2} floatIntensity={1.2}>
        <mesh position={wide ? [-0.4, -2.2, -2.5] : [1.9, 1.2, -3]} scale={wide ? 1 : 0.7}>
          <icosahedronGeometry args={[0.5, 0]} />
          {glass("#3f8cb2")}
        </mesh>
      </Float>
      <Float speed={1.1} rotationIntensity={1} floatIntensity={2}>
        <mesh position={wide ? [6.4, 2.4, -4] : [2.0, -0.4, -4]} rotation={[0.6, 0.2, 0]}>
          <torusGeometry args={[0.55, 0.17, 32, 80]} />
          {glass("#d6f3f5")}
        </mesh>
      </Float>
      <Float speed={2} rotationIntensity={1.6} floatIntensity={1}>
        <mesh position={wide ? [1.6, 2.2, -5] : [-1.6, -0.2, -5]}>
          <octahedronGeometry args={[0.38]} />
          {glass("#13cdce")}
        </mesh>
      </Float>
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
      camera={{ position: [0, 0.15, 8], fov: 36 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[2.5, 5, 6.5]} intensity={2.45} color="#ffffff" />
      <directionalLight position={[-4, 2, 4]} intensity={0.95} color="#e2f7f8" />
      <directionalLight position={[0, 3, -6]} intensity={1.1} color="#2ab3a6" />
      <pointLight position={[-4, 1.5, 3]} color="#13cdce" intensity={30} distance={14} />
      <pointLight position={[5, -1, 2]} color="#0e4a6d" intensity={42} distance={14} />
      <pointLight position={[0, 4, -3]} color="#13cdce" intensity={20} distance={12} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2} position={[0, 4, 5]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#13cdce" position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#071d30" position={[6, 0, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={2.5} color="#13cdce" position={[0, -3, -4]} scale={3} />
      </Environment>

      <GlassBits />

      <Stage>
        <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.28} floatingRange={[-0.04, 0.04]}>
          <Mascot pointer={pointer} onPoke={onPoke} showBack={showBack} />
        </Float>
        <HologramPedestal />
        <ContactShadows position={[0, -2.22, 0]} opacity={0.55} scale={5} blur={2.6} far={3} color="#000000" />
        <Sparkles count={40} scale={[4, 4, 2]} size={2.5} speed={0.35} color="#13cdce" opacity={0.55} />
      </Stage>
      <Sparkles count={60} scale={[16, 8, 6]} position={[0, 0, -3]} size={1.6} speed={0.2} color="#94a3b8" opacity={0.35} />
    </Canvas>
  );
}
