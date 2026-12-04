"use client";

/**
 * Byte: the TCB mascot. An original, GitHub-inspired vinyl-toy doll built
 * from primitives (no external model files): cat-eared hoodie, commit-graph
 * chest print, club years on the back. Head and eyes follow the cursor; click
 * to make Byte jump, spin and wave.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const C = {
  fur: "#1d2129",
  face: "#ffe3d3",
  blush: "#ff8fb1",
  hoodie: "#0b5b7e",
  hoodieDark: "#02364f",
  earInner: "#ff9fc4",
  string: "#13cdce",
  shoe: "#f5f6fa",
  sole: "#13cdce",
  eye: "#0b0d12",
};

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeChestTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 84px 'Segoe UI', system-ui, Arial, sans-serif";
  const grad = g.createLinearGradient(120, 0, 392, 0);
  grad.addColorStop(0, "#13cdce");
  grad.addColorStop(1, "#ffffff");
  g.fillStyle = grad;
  g.fillText("</TCB>", 256, 70);

  // a little GitHub-style contribution graph
  const greens = ["#1b2a31", "#0b4a63", "#0b7a8c", "#0fb0b2", "#13cdce"];
  const rnd = seeded(7);
  const cols = 14;
  const rows = 4;
  const s = 22;
  const gap = 7;
  const w = cols * (s + gap) - gap;
  const x0 = (512 - w) / 2;
  const y0 = 128;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      g.fillStyle = greens[Math.floor(rnd() * greens.length)];
      g.beginPath();
      g.roundRect(x0 + col * (s + gap), y0 + r * (s + gap), s, s, 5);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeBackTexture(years: string[]) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = "700 26px 'Segoe UI', system-ui, Arial, sans-serif";
  g.fillText("BREAKING CODES · CREATING MINDS", 256, 40);
  g.font = "900 96px 'Segoe UI', system-ui, Arial, sans-serif";
  g.fillStyle = "#ffffff";
  g.fillText("TCB", 256, 120);
  g.font = "700 30px Consolas, 'Courier New', monospace";
  g.fillStyle = "#13cdce";
  g.fillText(years.join("  ·  "), 256, 200);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function vinyl(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    ...opts,
  });
}

const tmp = new THREE.Vector3();

export default function Mascot({
  pointer,
  onPoke,
}: {
  pointer: RefObject<Pointer>;
  onPoke?: () => void;
}) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const ears = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const pupilL = useRef<THREE.Group>(null);
  const pupilR = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // poke = time of last click (seconds on the R3F clock); greet with a wave on load
  const anim = useRef({ poke: -10, pokeReq: true, nextBlink: 1.5, blink: -10 });

  const mats = useMemo(
    () => ({
      fur: vinyl(C.fur, { roughness: 0.35 }),
      face: vinyl(C.face, { roughness: 0.55, clearcoat: 0.3 }),
      hoodie: vinyl(C.hoodie, { roughness: 0.7, clearcoat: 0.15, sheen: 1, sheenColor: new THREE.Color("#5fe3e4") }),
      hoodieDark: vinyl(C.hoodieDark, { roughness: 0.75, clearcoat: 0.1 }),
      earInner: vinyl(C.earInner, { roughness: 0.6 }),
      blush: new THREE.MeshStandardMaterial({ color: C.blush, transparent: true, opacity: 0.8, roughness: 0.8 }),
      eyeWhite: vinyl("#ffffff", { roughness: 0.15, clearcoat: 1 }),
      pupil: vinyl(C.eye, { roughness: 0.1, clearcoat: 1 }),
      glint: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      string: new THREE.MeshStandardMaterial({ color: C.string, emissive: C.string, emissiveIntensity: 0.6, roughness: 0.4 }),
      shoe: vinyl(C.shoe, { roughness: 0.5 }),
      sole: new THREE.MeshStandardMaterial({ color: C.sole, emissive: C.sole, emissiveIntensity: 0.35 }),
      mouth: new THREE.MeshStandardMaterial({ color: "#3a1f2b", roughness: 0.6 }),
      chest: new THREE.MeshStandardMaterial({
        map: makeChestTexture(),
        transparent: true,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      back: new THREE.MeshStandardMaterial({
        map: makeBackTexture(site.hoodieYears),
        transparent: true,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    }),
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const a = anim.current;
    if (a.pokeReq) {
      a.poke = t + (t < 0.5 ? 0.7 : 0);
      a.pokeReq = false;
    }
    const d = Math.min(dt, 0.05);
    const damp = THREE.MathUtils.damp;

    // Where is the cursor relative to Byte's head on screen?
    let dx = 0;
    let dy = 0;
    if (head.current && pointer.current) {
      tmp.setFromMatrixPosition(head.current.matrixWorld).project(state.camera);
      dx = THREE.MathUtils.clamp(pointer.current.x - tmp.x, -1.6, 1.6);
      dy = THREE.MathUtils.clamp(pointer.current.y - tmp.y, -1.6, 1.6);
    }

    if (head.current) {
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.75, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.45, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.08 + Math.sin(t * 1.3) * 0.03, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.28, 4, d);
    }
    const px = THREE.MathUtils.clamp(dx * 0.05, -0.05, 0.05);
    const py = THREE.MathUtils.clamp(dy * 0.045, -0.04, 0.045);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    // Blink
    if (t > a.nextBlink) {
      a.blink = t;
      a.nextBlink = t + 2.2 + Math.random() * 3.2;
    }
    const bk = t - a.blink;
    const blinkScale = bk < 0.16 ? 1 - Math.sin((bk / 0.16) * Math.PI) * 0.92 : 1;
    if (eyeL.current) eyeL.current.scale.y = blinkScale;
    if (eyeR.current) eyeR.current.scale.y = blinkScale;

    // Poke: squash, jump, spin, wave
    const pt = t - a.poke;
    let jump = 0;
    let spin = 0;
    if (pt >= 0 && pt < 1.0) {
      const k = Math.min(pt / 0.85, 1);
      jump = Math.sin(k * Math.PI) * 0.75;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.8) * 0.05 + jump;
      root.current.rotation.y = spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.08 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Waving: both hands up, swinging in opposite phase like a happy cheer.
    const waving = pt >= 0 && pt < 2.4;
    if (armR.current) {
      const target = waving ? 2.55 + Math.sin(t * 13) * 0.35 : 0.32 + Math.sin(t * 1.8) * 0.04;
      armR.current.rotation.z = damp(armR.current.rotation.z, target, waving ? 10 : 5, d);
    }
    if (armL.current) {
      const idle = hovered ? -0.9 : -0.32 - Math.sin(t * 1.8) * 0.04;
      const target = waving ? -2.55 + Math.sin(t * 13) * 0.35 : idle;
      armL.current.rotation.z = damp(armL.current.rotation.z, target, waving ? 10 : 5, d);
    }
    if (ears.current) {
      const wig = hovered ? Math.sin(t * 18) * 0.06 : 0;
      ears.current.rotation.z = damp(ears.current.rotation.z, wig, 14, d);
    }
  });

  return (
    <group
      ref={root}
      onClick={(e) => {
        e.stopPropagation();
        anim.current.pokeReq = true;
        onPoke?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
    >
      {/* ---------- Body ---------- */}
      <group ref={torso}>
        <group position={[0, -1.0, 0]} scale={[1.06, 1, 0.92]}>
          <mesh material={mats.hoodie}>
            <capsuleGeometry args={[0.6, 0.22, 12, 32]} />
          </mesh>
          {/* chest print */}
          <mesh position={[0, -0.02, 0]} material={mats.chest}>
            <cylinderGeometry args={[0.612, 0.612, 0.44, 48, 1, true, -0.78, 1.56]} />
          </mesh>
          {/* back print */}
          <mesh material={mats.back}>
            <cylinderGeometry args={[0.612, 0.612, 0.42, 48, 1, true, Math.PI - 0.85, 1.7]} />
          </mesh>
          {/* hem */}
          <mesh position={[0, -0.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieDark}>
            <torusGeometry args={[0.5, 0.07, 12, 40]} />
          </mesh>
        </group>
        {/* kangaroo pocket */}
        <RoundedBox args={[0.62, 0.24, 0.1]} radius={0.05} position={[0, -1.32, 0.48]} rotation={[-0.35, 0, 0]} material={mats.hoodieDark} />
        {/* drawstrings */}
        {[-0.13, 0.13].map((x) => (
          <group key={x} position={[x, -0.66, 0.47]} rotation={[0.25, 0, 0]}>
            <mesh material={mats.string}>
              <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
            </mesh>
            <mesh position={[0, -0.17, 0]} material={mats.string}>
              <sphereGeometry args={[0.035, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* arms: pivot at shoulder */}
        {[
          { ref: armL, x: -0.56, z: -0.32 },
          { ref: armR, x: 0.56, z: 0.32 },
        ].map(({ ref, x, z }) => (
          <group key={x} ref={ref} position={[x, -0.58, 0]} rotation={[0, 0, z]}>
            <mesh position={[0, -0.3, 0]} material={mats.hoodie}>
              <capsuleGeometry args={[0.15, 0.34, 8, 20]} />
            </mesh>
            <mesh position={[0, -0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieDark}>
              <torusGeometry args={[0.13, 0.04, 8, 24]} />
            </mesh>
            <mesh position={[0, -0.66, 0]} material={mats.fur}>
              <sphereGeometry args={[0.16, 24, 24]} />
            </mesh>
          </group>
        ))}

        {/* legs + sneakers */}
        {[-0.27, 0.27].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, -1.8, 0]} material={mats.fur}>
              <capsuleGeometry args={[0.19, 0.18, 8, 16]} />
            </mesh>
            <RoundedBox args={[0.34, 0.2, 0.5]} radius={0.09} position={[0, -2.0, 0.08]} material={mats.shoe} />
            <RoundedBox args={[0.36, 0.06, 0.52]} radius={0.03} position={[0, -2.09, 0.08]} material={mats.sole} />
          </group>
        ))}
      </group>

      {/* ---------- Head (pivot at neck) ---------- */}
      <group ref={head} position={[0, -0.25, 0]}>
        {/* hood */}
        <mesh position={[0, 0.62, -0.12]} scale={[1.13, 1.03, 1]} material={mats.hoodie}>
          <sphereGeometry args={[1.05, 48, 48]} />
        </mesh>
        <mesh position={[0, 0.6, 0.36]} scale={[1.14, 1.02, 1]} material={mats.hoodieDark}>
          <torusGeometry args={[0.93, 0.075, 16, 64]} />
        </mesh>
        {/* cat ears on the hood */}
        <group ref={ears} position={[0, 0.6, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.64, 0.82, -0.08]} rotation={[0, 0, -s * 0.42]}>
              <mesh material={mats.hoodie}>
                <coneGeometry args={[0.3, 0.55, 32]} />
              </mesh>
              <mesh position={[0, -0.04, 0.12]} scale={[0.6, 0.66, 0.5]} material={mats.earInner}>
                <coneGeometry args={[0.3, 0.55, 32]} />
              </mesh>
            </group>
          ))}
        </group>
        {/* head */}
        <mesh position={[0, 0.6, 0.05]} scale={[1.12, 0.98, 1]} material={mats.fur}>
          <sphereGeometry args={[0.95, 64, 64]} />
        </mesh>
        {/* face */}
        <mesh position={[0, 0.5, 0.7]} scale={[1.12, 0.78, 0.45]} material={mats.face}>
          <sphereGeometry args={[0.72, 48, 48]} />
        </mesh>
        {/* eyes */}
        {[
          { x: -0.3, eye: eyeL, pupil: pupilL },
          { x: 0.3, eye: eyeR, pupil: pupilR },
        ].map(({ x, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.56, 0.99]}>
            <mesh scale={[1, 1.15, 0.45]} material={mats.eyeWhite}>
              <sphereGeometry args={[0.17, 32, 32]} />
            </mesh>
            <group ref={pupil}>
              <mesh position={[0, 0, 0.045]} scale={[1, 1.15, 0.45]} material={mats.pupil}>
                <sphereGeometry args={[0.115, 32, 32]} />
              </mesh>
              <mesh position={[0.04, 0.055, 0.1]} material={mats.glint}>
                <sphereGeometry args={[0.032, 12, 12]} />
              </mesh>
              <mesh position={[-0.035, -0.04, 0.095]} material={mats.glint}>
                <sphereGeometry args={[0.014, 8, 8]} />
              </mesh>
            </group>
          </group>
        ))}
        {/* cheeks */}
        {[-0.53, 0.53].map((x) => (
          <mesh key={x} position={[x, 0.36, 0.9]} scale={[1.4, 0.8, 0.3]} material={mats.blush}>
            <sphereGeometry args={[0.1, 16, 16]} />
          </mesh>
        ))}
        {/* nose + smile */}
        <mesh position={[0, 0.43, 1.03]} material={mats.earInner}>
          <sphereGeometry args={[0.04, 16, 16]} />
        </mesh>
        <mesh position={[0, 0.36, 1.02]} rotation={[0, 0, Math.PI]} material={mats.mouth}>
          <torusGeometry args={[0.07, 0.02, 8, 24, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}
