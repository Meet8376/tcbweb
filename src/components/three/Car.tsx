"use client";

/**
 * "TCB-01": an open-wheel TCB motorsport racer in official Deep Navy (#071D30),
 * TCB Cyan (#13CDCE) and Crisp White livery, driven by our spiky-teal-haired mascot
 * wearing a matching cyan-crested racing helmet. Forward is +z.
 */

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export type Speedometer = { speed: number };

function makeLiveryDecal() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.translate(128, 128);
  g.scale(1.8, 1.8);
  g.translate(-50, -50);

  g.fillStyle = "#10C4CF";
  g.beginPath();
  g.moveTo(20, 10);
  g.lineTo(59, 10);
  g.lineTo(36, 82);
  g.lineTo(20, 82);
  g.quadraticCurveTo(12, 82, 12, 74);
  g.lineTo(12, 18);
  g.quadraticCurveTo(12, 10, 20, 10);
  g.closePath();
  g.fill();

  g.fillStyle = "#F4F8FA";
  g.font = "900 42px monospace";
  g.fillText("{", 22, 58);

  g.fillStyle = "#0b243c";
  g.beginPath();
  g.moveTo(65, 18);
  g.lineTo(80, 18);
  g.quadraticCurveTo(88, 18, 88, 26);
  g.lineTo(88, 82);
  g.quadraticCurveTo(88, 90, 80, 90);
  g.lineTo(42, 90);
  g.closePath();
  g.fill();

  g.fillStyle = "#F4F8FA";
  g.fillText("}", 56, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Car({ race }: { race: RefObject<Speedometer> }) {
  const wheels = useRef<(THREE.Group | null)[]>([]);

  const m = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({ color: "#071d30", metalness: 0.45, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
      accent: new THREE.MeshPhysicalMaterial({ color: "#13cdce", metalness: 0.25, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      stripe: new THREE.MeshStandardMaterial({ color: "#f4f7fa", metalness: 0.15, roughness: 0.4 }),
      nose: new THREE.MeshStandardMaterial({ color: "#13cdce", emissive: "#13cdce", emissiveIntensity: 0.35, roughness: 0.3 }),
      hub: new THREE.MeshStandardMaterial({ color: "#13cdce", metalness: 0.7, roughness: 0.25 }),
      under: new THREE.MeshStandardMaterial({ color: "#09121d", roughness: 0.7 }),
      carbon: new THREE.MeshStandardMaterial({ color: "#0c1017", metalness: 0.4, roughness: 0.5 }),
      tire: new THREE.MeshStandardMaterial({ color: "#111216", roughness: 0.9 }),
      visor: new THREE.MeshPhysicalMaterial({ color: "#0f293b", metalness: 0.85, roughness: 0.1, clearcoat: 1 }),
      rainLight: new THREE.MeshStandardMaterial({ color: "#13cdce", emissive: "#13cdce", emissiveIntensity: 1.8, toneMapped: false }),
      helmet: new THREE.MeshPhysicalMaterial({ color: "#f4f7fa", roughness: 0.25, clearcoat: 0.9 }),
      crest: new THREE.MeshPhysicalMaterial({ color: "#25b6ac", roughness: 0.35, clearcoat: 0.5 }),
      decal: new THREE.MeshBasicMaterial({ map: makeLiveryDecal(), transparent: true }),
    }),
    [],
  );

  useFrame((_, dt) => {
    const sp = race.current?.speed ?? 0;
    for (const w of wheels.current) if (w) w.rotation.x += sp * dt * 0.05;
  });

  const wheel = (i: number, x: number, z: number, r: number, w: number) => (
    <group key={i} position={[x, r, z]} ref={(el) => { wheels.current[i] = el; }}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.tire}>
        <cylinderGeometry args={[r, r, w, 28]} />
      </mesh>
      <mesh position={[Math.sign(x) * (w / 2 + 0.005), 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.hub}>
        <cylinderGeometry args={[r * 0.45, r * 0.45, 0.01, 20]} />
      </mesh>
      <mesh position={[Math.sign(x) * (w / 2 + 0.01), 0, 0]} material={m.carbon}>
        <boxGeometry args={[0.02, r * 1.4, 0.08]} />
      </mesh>
    </group>
  );

  return (
    <group>
      {/* floor */}
      <mesh position={[0, 0.18, 0]} material={m.carbon}>
        <boxGeometry args={[1.45, 0.07, 3.5]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} material={m.under}>
        <boxGeometry args={[1.2, 0.02, 3.0]} />
      </mesh>

      {/* monocoque */}
      <RoundedBox args={[0.66, 0.36, 2.6]} radius={0.12} position={[0, 0.42, 0.05]} material={m.body} />
      {/* nose */}
      <group position={[0, 0.34, 1.95]} scale={[1, 0.55, 1]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh rotation={[0, Math.PI / 4, 0]} material={m.body}>
            <cylinderGeometry args={[0.07, 0.36, 1.5, 4]} />
          </mesh>
        </group>
      </group>
      {/* nose tip */}
      <mesh position={[0, 0.3, 2.62]} material={m.nose}>
        <boxGeometry args={[0.16, 0.08, 0.2]} />
      </mesh>
      {/* crisp white + cyan racing stripes + {/} badge on nose */}
      <mesh position={[0, 0.605, 0.4]} material={m.stripe}>
        <boxGeometry args={[0.09, 0.01, 1.65]} />
      </mesh>
      <mesh position={[0, 0.525, 1.55]} rotation={[-Math.PI / 2 + 0.16, 0, 0]} material={m.decal}>
        <planeGeometry args={[0.34, 0.34]} />
      </mesh>

      {/* cyan sidepods */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.48, 0.32, 1.35]} radius={0.12} position={[s * 0.55, 0.38, -0.15]} material={m.accent} />
      ))}
      {/* engine cover + airbox */}
      <RoundedBox args={[0.42, 0.42, 1.2]} radius={0.15} position={[0, 0.62, -0.65]} material={m.body} />
      <mesh position={[0, 0.9, -0.12]} material={m.carbon}>
        <boxGeometry args={[0.24, 0.26, 0.32]} />
      </mesh>

      {/* Mascot driver in the cockpit: white helmet with spiky teal aero crest */}
      <group position={[0, 0.74, 0.38]}>
        <mesh material={m.helmet}>
          <sphereGeometry args={[0.2, 24, 24]} />
        </mesh>
        {[-0.08, 0, 0.08].map((ox, idx) => (
          <mesh key={idx} position={[ox, 0.19, -0.02 - Math.abs(ox) * 0.2]} rotation={[-0.25, 0, -ox * 2]} material={m.crest}>
            <coneGeometry args={[0.055, 0.16, 12]} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.17]} material={m.visor}>
          <boxGeometry args={[0.26, 0.075, 0.06]} />
        </mesh>
      </group>

      {/* halo */}
      <mesh position={[0, 0.98, 0.42]} rotation={[Math.PI / 2, 0, 0]} material={m.carbon}>
        <torusGeometry args={[0.27, 0.03, 8, 24, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.9, 0.7]} rotation={[0.5, 0, 0]} material={m.carbon}>
        <boxGeometry args={[0.05, 0.25, 0.05]} />
      </mesh>

      {/* front wing */}
      <mesh position={[0, 0.13, 2.55]} material={m.accent}>
        <boxGeometry args={[1.95, 0.05, 0.42]} />
      </mesh>
      <mesh position={[0, 0.19, 2.45]} material={m.stripe}>
        <boxGeometry args={[1.8, 0.02, 0.08]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.98, 0.2, 2.5]} material={m.carbon}>
          <boxGeometry args={[0.04, 0.2, 0.5]} />
        </mesh>
      ))}

      {/* rear wing */}
      <mesh position={[0, 1.02, -1.6]} material={m.accent}>
        <boxGeometry args={[1.45, 0.07, 0.4]} />
      </mesh>
      <mesh position={[0, 1.08, -1.72]} material={m.stripe}>
        <boxGeometry args={[1.4, 0.03, 0.06]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.73, 0.82, -1.6]} material={m.carbon}>
          <boxGeometry args={[0.04, 0.55, 0.52]} />
        </mesh>
      ))}
      <mesh position={[0, 0.72, -1.45]} material={m.carbon}>
        <boxGeometry args={[0.06, 0.55, 0.1]} />
      </mesh>
      {/* cyan telemetry light */}
      <mesh position={[0, 0.42, -1.82]} material={m.rainLight}>
        <boxGeometry args={[0.18, 0.08, 0.04]} />
      </mesh>

      {/* wheels */}
      {wheel(0, -0.84, 1.45, 0.34, 0.32)}
      {wheel(1, 0.84, 1.45, 0.34, 0.32)}
      {wheel(2, -0.84, -1.15, 0.38, 0.42)}
      {wheel(3, 0.84, -1.15, 0.38, 0.42)}

      <pointLight position={[0, 1.6, 0]} color="#bfeff2" intensity={3.4} distance={6} />
    </group>
  );
}
