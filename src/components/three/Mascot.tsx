"use client";

/**
 * TCB 3D Mascot: stylized chibi developer character with spiky teal hair,
 * cool dark brows/eyes, white pullover hoodie bearing the official {/} TCB logo,
 * hands tucked into the kangaroo pocket, baggy dark contrast-stitched jeans,
 * chunky white-and-teal sneakers, and a subtle teal sticker rim outline.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const PALETTE = {
  skin: "#f6f8fb",
  skinShadow: "#dde6ee",
  hair: "#25b6ac",
  hairDeep: "#147d78",
  brow: "#111c28",
  eye: "#0d1722",
  hoodie: "#f4f7fa",
  hoodieShade: "#dce5ec",
  hoodieInner: "#c4d2dc",
  pocketSlit: "#162432",
  jeans: "#161b23",
  jeansStitch: "#1e9a96",
  shoeWhite: "#f6f8fb",
  shoeTeal: "#24b5aa",
  soleDark: "#0c2e38",
  outline: "#19a8a4",
};

/** Draws the official {/} TCB split logo cleanly onto a transparent CanvasTexture. */
function drawSplitLogo(g: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 100;
  g.save();
  g.translate(cx - 50 * s, cy - 50 * s);
  g.scale(s, s);

  // Left cyan tile with {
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

  g.strokeStyle = "#F4F8FA";
  g.lineWidth = 6.8;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(40.5, 24.5);
  g.lineTo(36, 24.5);
  g.quadraticCurveTo(29.5, 24.5, 29.5, 31.5);
  g.lineTo(29.5, 39.5);
  g.quadraticCurveTo(29.5, 44.5, 23.5, 46);
  g.quadraticCurveTo(29.5, 47.5, 29.5, 52.5);
  g.lineTo(29.5, 60.5);
  g.quadraticCurveTo(29.5, 67.5, 36, 67.5);
  g.lineTo(38.5, 67.5);
  g.stroke();

  // Right deep navy tile with }
  g.fillStyle = "#071D30";
  g.beginPath();
  g.moveTo(65, 18);
  g.lineTo(80, 18);
  g.quadraticCurveTo(88, 18, 88, 26);
  g.lineTo(88, 82);
  g.quadraticCurveTo(88, 90, 80, 90);
  g.lineTo(42, 90);
  g.closePath();
  g.fill();

  g.beginPath();
  g.moveTo(59.5, 32.5);
  g.lineTo(64, 32.5);
  g.quadraticCurveTo(70.5, 32.5, 70.5, 39.5);
  g.lineTo(70.5, 47.5);
  g.quadraticCurveTo(70.5, 52.5, 76.5, 54);
  g.quadraticCurveTo(70.5, 55.5, 70.5, 60.5);
  g.lineTo(70.5, 68.5);
  g.quadraticCurveTo(70.5, 75.5, 64, 75.5);
  g.lineTo(57.5, 75.5);
  g.stroke();

  g.restore();
}

function makeChestTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  drawSplitLogo(g, 256, 256, 360);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeBackTexture(years: string[]) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";

  drawSplitLogo(g, 256, 82, 110);

  g.fillStyle = "#071D30";
  g.font = "800 54px 'Segoe UI', system-ui, Arial, sans-serif";
  g.fillText("THE CODEBREAKERS", 256, 178);

  g.fillStyle = "#0e8e94";
  g.font = "700 22px Consolas, 'Courier New', monospace";
  g.fillText("BREAKING CODES · CREATING MINDS", 256, 222);

  g.fillStyle = "#475569";
  g.font = "700 24px Consolas, 'Courier New', monospace";
  g.fillText(years.join("  ·  "), 256, 266);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Creates a curved anime hair lock extruded into 3D with soft beveled edges. */
function makeSpikeGeometry(length: number, width: number, curve: number, depth = 0.22) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.quadraticCurveTo(-width * 0.35 + curve * 0.4, length * 0.55, curve, length);
  s.quadraticCurveTo(width * 0.4 + curve * 0.35, length * 0.48, width * 0.5, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.05, depth * 0.35),
    bevelSize: Math.min(0.045, width * 0.14),
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

function satin(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.48,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45,
    ...opts,
  });
}

const tmp = new THREE.Vector3();

type SpikeDef = {
  pos: [number, number, number];
  rot: [number, number, number];
  scale?: [number, number, number];
  len: number;
  w: number;
  curve: number;
  depth?: number;
  deep?: boolean;
};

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
  const browL = useRef<THREE.Mesh>(null);
  const browR = useRef<THREE.Mesh>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const pupilL = useRef<THREE.Group>(null);
  const pupilR = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const anim = useRef({ poke: -10, pokeReq: true, nextBlink: 1.8, blink: -10 });

  const mats = useMemo(
    () => ({
      skin: satin(PALETTE.skin, { roughness: 0.52, clearcoat: 0.15 }),
      hair: satin(PALETTE.hair, {
        roughness: 0.36,
        clearcoat: 0.45,
        sheen: 0.8,
        sheenColor: new THREE.Color("#7af0e7"),
      }),
      hairDeep: satin(PALETTE.hairDeep, { roughness: 0.45 }),
      brow: new THREE.MeshStandardMaterial({ color: PALETTE.brow, roughness: 0.45 }),
      eye: satin(PALETTE.eye, { roughness: 0.15, clearcoat: 0.9 }),
      glint: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      hoodie: satin(PALETTE.hoodie, {
        roughness: 0.68,
        clearcoat: 0.08,
        sheen: 0.5,
        sheenColor: new THREE.Color("#d9f7f6"),
      }),
      hoodieShade: satin(PALETTE.hoodieShade, { roughness: 0.72, clearcoat: 0.05 }),
      pocketSlit: new THREE.MeshStandardMaterial({ color: PALETTE.pocketSlit, roughness: 0.75 }),
      jeans: satin(PALETTE.jeans, { roughness: 0.76, clearcoat: 0.04 }),
      stitch: new THREE.MeshStandardMaterial({
        color: PALETTE.jeansStitch,
        emissive: PALETTE.jeansStitch,
        emissiveIntensity: 0.25,
        roughness: 0.5,
      }),
      shoeWhite: satin(PALETTE.shoeWhite, { roughness: 0.44 }),
      shoeTeal: satin(PALETTE.shoeTeal, { roughness: 0.4 }),
      soleDark: new THREE.MeshStandardMaterial({ color: PALETTE.soleDark, roughness: 0.7 }),
      outline: new THREE.MeshBasicMaterial({
        color: PALETTE.outline,
        side: THREE.BackSide,
      }),
      chest: new THREE.MeshStandardMaterial({
        map: makeChestTexture(),
        transparent: true,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
      back: new THREE.MeshStandardMaterial({
        map: makeBackTexture(site.hoodieYears),
        transparent: true,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    }),
    [],
  );

  // Sculpted anime spikes matching the reference mascot silhouette
  const spikes = useMemo<SpikeDef[]>(
    () => [
      // Dramatic sweeping left crown spikes (viewer left)
      { pos: [-0.72, 1.32, 0.08], rot: [0.1, 0.18, 0.92], len: 1.05, w: 0.52, curve: -0.22 },
      { pos: [-0.95, 0.98, 0.05], rot: [0.05, 0.22, 1.28], len: 0.82, w: 0.44, curve: -0.18 },
      // Top-center and right crown spikes
      { pos: [-0.22, 1.48, -0.02], rot: [-0.15, 0.08, 0.34], len: 0.96, w: 0.54, curve: -0.15 },
      { pos: [0.34, 1.44, -0.05], rot: [-0.2, -0.1, -0.32], len: 0.88, w: 0.5, curve: 0.14 },
      { pos: [0.76, 1.16, -0.08], rot: [-0.12, -0.25, -0.82], len: 0.78, w: 0.44, curve: 0.12 },
      { pos: [0.96, 0.84, -0.05], rot: [0.0, -0.22, -1.16], len: 0.58, w: 0.34, curve: 0.08, deep: true },
      // Swept jagged front bangs overhanging forehead
      { pos: [-0.52, 0.86, 0.72], rot: [2.75, 0.22, 0.46], len: 0.86, w: 0.42, curve: 0.16, depth: 0.16 },
      { pos: [-0.04, 0.9, 0.82], rot: [2.78, 0.05, 0.18], len: 0.74, w: 0.36, curve: 0.12, depth: 0.16 },
      { pos: [0.4, 0.88, 0.76], rot: [2.76, -0.18, -0.26], len: 0.64, w: 0.34, curve: -0.12, depth: 0.15 },
      { pos: [0.74, 0.78, 0.46], rot: [2.5, -0.65, -0.45], len: 0.52, w: 0.28, curve: -0.08, depth: 0.14, deep: true },
      // Back & nape hair tufts (visible when spinning 360)
      { pos: [-0.45, 0.74, -0.82], rot: [-2.4, 0.2, 0.3], len: 0.72, w: 0.48, curve: -0.1 },
      { pos: [0.0, 0.78, -0.88], rot: [-2.45, 0, 0], len: 0.76, w: 0.52, curve: 0.0 },
      { pos: [0.45, 0.74, -0.82], rot: [-2.4, -0.2, -0.3], len: 0.72, w: 0.48, curve: 0.1 },
    ],
    [],
  );

  const spikeGeos = useMemo(
    () => spikes.map((sp) => makeSpikeGeometry(sp.len, sp.w, sp.curve, sp.depth ?? 0.22)),
    [spikes],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const a = anim.current;
    if (a.pokeReq) {
      a.poke = t + (t < 0.5 ? 0.65 : 0);
      a.pokeReq = false;
    }
    const d = Math.min(dt, 0.05);
    const damp = THREE.MathUtils.damp;

    let dx = 0;
    let dy = 0;
    if (head.current && pointer.current) {
      tmp.setFromMatrixPosition(head.current.matrixWorld).project(state.camera);
      dx = THREE.MathUtils.clamp(pointer.current.x - tmp.x, -1.6, 1.6);
      dy = THREE.MathUtils.clamp(pointer.current.y - tmp.y, -1.6, 1.6);
    }

    if (head.current) {
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.65, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.38, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.07 + Math.sin(t * 1.2) * 0.025, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.24, 4, d);
    }

    const px = THREE.MathUtils.clamp(dx * 0.036, -0.04, 0.04);
    const py = THREE.MathUtils.clamp(dy * 0.028, -0.03, 0.03);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    // Subtle eyebrow lift on hover
    if (browL.current && browR.current) {
      const lift = hovered ? 0.035 : 0;
      browL.current.position.y = damp(browL.current.position.y, 0.72 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.72 + lift, 10, d);
    }

    // Natural blink
    if (t > a.nextBlink) {
      a.blink = t;
      a.nextBlink = t + 2.4 + Math.random() * 3.0;
    }
    const bk = t - a.blink;
    const blinkScale = bk < 0.15 ? 1 - Math.sin((bk / 0.15) * Math.PI) * 0.9 : 1;
    if (eyeL.current) eyeL.current.scale.y = blinkScale;
    if (eyeR.current) eyeR.current.scale.y = blinkScale;

    // Click poke: squash, hop, spin 360, pull right arm out for a wave
    const pt = t - a.poke;
    let jump = 0;
    let spin = 0;
    if (pt >= 0 && pt < 1.0) {
      const k = Math.min(pt / 0.85, 1);
      jump = Math.sin(k * Math.PI) * 0.65;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.6) * 0.045 + jump;
      root.current.rotation.y = spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.07 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Idle: hands tucked into hoodie kangaroo pocket; Waving: right hand raises & waves
    const waving = pt >= 0 && pt < 2.3;
    if (armR.current) {
      const targetZ = waving ? 2.45 + Math.sin(t * 12) * 0.32 : -0.18 + Math.sin(t * 1.6) * 0.02;
      const targetX = waving ? 0.12 : -0.42;
      armR.current.rotation.z = damp(armR.current.rotation.z, targetZ, waving ? 10 : 6, d);
      armR.current.rotation.x = damp(armR.current.rotation.x, targetX, waving ? 10 : 6, d);
    }
    if (armL.current) {
      const targetZ = hovered ? 0.08 : 0.18 - Math.sin(t * 1.6) * 0.02;
      const targetX = hovered ? -0.32 : -0.42;
      armL.current.rotation.z = damp(armL.current.rotation.z, targetZ, 6, d);
      armL.current.rotation.x = damp(armL.current.rotation.x, targetX, 6, d);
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
      {/* ---------- Torso & Hoodie ---------- */}
      <group ref={torso}>
        {/* Main pullover hoodie body */}
        <group position={[0, -0.96, 0]} scale={[1.08, 1.0, 0.88]}>
          <mesh material={mats.hoodie}>
            <capsuleGeometry args={[0.58, 0.3, 14, 36]} />
          </mesh>
          <mesh scale={1.035} material={mats.outline}>
            <capsuleGeometry args={[0.58, 0.3, 12, 28]} />
          </mesh>

          {/* Official {/} TCB chest emblem */}
          <mesh position={[0, 0.06, 0.008]} material={mats.chest}>
            <cylinderGeometry args={[0.595, 0.595, 0.48, 48, 1, true, -0.62, 1.24]} />
          </mesh>

          {/* Back print */}
          <mesh position={[0, 0.02, -0.008]} material={mats.back}>
            <cylinderGeometry args={[0.595, 0.595, 0.44, 48, 1, true, Math.PI - 0.8, 1.6]} />
          </mesh>

          {/* Ribbed bottom waistband */}
          <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.5, 0.075, 14, 40]} />
          </mesh>
        </group>

        {/* Plump folded hood collar sitting around the shoulders/neck */}
        <group position={[0, -0.42, -0.06]}>
          <mesh rotation={[Math.PI / 2 - 0.18, 0, 0]} scale={[1.1, 1.0, 0.85]} material={mats.hoodie}>
            <torusGeometry args={[0.45, 0.145, 16, 42]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.18, 0, 0]} scale={[1.135, 1.035, 0.885]} material={mats.outline}>
            <torusGeometry args={[0.45, 0.145, 12, 32]} />
          </mesh>
          {/* Draped hood fabric at the back */}
          <RoundedBox args={[0.78, 0.32, 0.32]} radius={0.14} position={[0, -0.06, -0.34]} rotation={[0.35, 0, 0]} material={mats.hoodieShade} />
        </group>

        {/* Hoodie drawstrings */}
        {[-0.12, 0.12].map((x) => (
          <group key={x} position={[x, -0.56, 0.48]} rotation={[0.16, 0, 0]}>
            <mesh material={mats.hoodie}>
              <cylinderGeometry args={[0.02, 0.02, 0.34, 10]} />
            </mesh>
            <mesh position={[0, -0.18, 0]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.036, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* Kangaroo pocket + side pocket slits */}
        <group position={[0, -1.24, 0.44]} rotation={[-0.18, 0, 0]}>
          <RoundedBox args={[0.64, 0.25, 0.14]} radius={0.055} material={mats.hoodieShade} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.29, 0.02, 0.02]} rotation={[0, s * 0.3, s * 0.42]} material={mats.pocketSlit}>
              <boxGeometry args={[0.035, 0.17, 0.07]} />
            </mesh>
          ))}
        </group>

        {/* Arms: angled forward & inward so hands sit inside kangaroo pocket */}
        {[
          { ref: armL, side: -1 },
          { ref: armR, side: 1 },
        ].map(({ ref, side }) => (
          <group key={side} ref={ref} position={[side * 0.58, -0.58, 0.04]} rotation={[-0.42, 0, side * -0.18]}>
            <mesh position={[0, -0.28, 0]} material={mats.hoodie}>
              <capsuleGeometry args={[0.165, 0.34, 10, 22]} />
            </mesh>
            <mesh position={[0, -0.28, 0]} scale={1.045} material={mats.outline}>
              <capsuleGeometry args={[0.165, 0.34, 8, 18]} />
            </mesh>
            <mesh position={[0, -0.51, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
              <torusGeometry args={[0.145, 0.042, 10, 24]} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.61, 0]} material={mats.skin}>
              <sphereGeometry args={[0.13, 20, 20]} />
            </mesh>
          </group>
        ))}

        {/* Baggy dark jeans + teal contrast stitching + cuffs */}
        {[-0.27, 0.27].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            {/* Baggy leg */}
            <mesh position={[0, -1.66, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.21, 0.25, 0.56, 24]} />
            </mesh>
            <mesh position={[0, -1.66, 0]} scale={1.035} material={mats.outline}>
              <cylinderGeometry args={[0.21, 0.25, 0.56, 20]} />
            </mesh>
            {/* Side teal seam stitch */}
            <mesh position={[Math.sign(x) * 0.225, -1.66, 0.02]} material={mats.stitch}>
              <boxGeometry args={[0.02, 0.5, 0.035]} />
            </mesh>
            {/* Turned-up jean cuff */}
            <mesh position={[0, -1.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
              <torusGeometry args={[0.22, 0.052, 12, 28]} />
            </mesh>

            {/* Chunky white & teal skate sneakers */}
            <group position={[0, -2.04, 0.08]}>
              {/* White main upper */}
              <RoundedBox args={[0.42, 0.22, 0.62]} radius={0.095} material={mats.shoeWhite} />
              <RoundedBox args={[0.44, 0.24, 0.64]} radius={0.1} material={mats.outline} />
              {/* Teal side accents */}
              <RoundedBox args={[0.435, 0.11, 0.28]} radius={0.04} position={[0, -0.01, -0.06]} material={mats.shoeTeal} />
              {/* Teal tongue & laces */}
              <RoundedBox args={[0.24, 0.14, 0.16]} radius={0.04} position={[0, 0.07, 0.03]} rotation={[-0.35, 0, 0]} material={mats.shoeTeal} />
              {[0.06, 0.13, 0.2].map((lz) => (
                <RoundedBox key={lz} args={[0.25, 0.028, 0.035]} radius={0.012} position={[0, 0.105, lz]} material={mats.shoeTeal} />
              ))}
              {/* Thick sculpted outsole */}
              <RoundedBox args={[0.44, 0.075, 0.65]} radius={0.03} position={[0, -0.105, 0]} material={mats.soleDark} />
            </group>
          </group>
        ))}
      </group>

      {/* ---------- Head & Spiky Teal Hair (pivot at neck) ---------- */}
      <group ref={head} position={[0, -0.26, 0]}>
        {/* Neck */}
        <mesh position={[0, 0.02, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.22, 0.24, 0.26, 20]} />
        </mesh>

        {/* Ears with teal shading */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.88, 0.52, -0.02]} rotation={[0, 0, -s * 0.16]}>
            <mesh scale={[0.72, 1.0, 0.5]} material={mats.skin}>
              <sphereGeometry args={[0.2, 24, 24]} />
            </mesh>
            <mesh scale={[0.76, 1.05, 0.54]} material={mats.outline}>
              <sphereGeometry args={[0.2, 20, 20]} />
            </mesh>
            <mesh position={[s * 0.02, 0, 0.07]} scale={[0.45, 0.65, 0.3]} material={mats.hairDeep}>
              <sphereGeometry args={[0.16, 16, 16]} />
            </mesh>
          </group>
        ))}

        {/* Smooth chibi face sphere */}
        <mesh position={[0, 0.56, 0.02]} scale={[1.08, 0.94, 0.96]} material={mats.skin}>
          <sphereGeometry args={[0.88, 56, 56]} />
        </mesh>
        <mesh position={[0, 0.56, 0.02]} scale={[1.11, 0.97, 0.99]} material={mats.outline}>
          <sphereGeometry args={[0.88, 40, 40]} />
        </mesh>

        {/* Base teal hair cap covering top & back */}
        <mesh position={[0, 0.72, -0.08]} scale={[1.06, 0.95, 1.04]} material={mats.hair}>
          <sphereGeometry args={[0.91, 48, 48]} />
        </mesh>
        <mesh position={[0, 0.72, -0.08]} scale={[1.095, 0.985, 1.075]} material={mats.outline}>
          <sphereGeometry args={[0.91, 36, 36]} />
        </mesh>

        {/* Sculpted spiky hair crown, front bangs & nape locks */}
        {spikes.map((sp, i) => (
          <group key={i} position={sp.pos} rotation={sp.rot} scale={sp.scale ?? [1, 1, 1]}>
            <mesh geometry={spikeGeos[i]} material={sp.deep ? mats.hairDeep : mats.hair} />
            <mesh geometry={spikeGeos[i]} scale={[1.06, 1.04, 1.08]} material={mats.outline} />
          </group>
        ))}

        {/* Thick confident eyebrows */}
        <mesh ref={browL} position={[-0.28, 0.72, 0.85]} rotation={[0, -0.18, -0.18]} material={mats.brow}>
          <boxGeometry args={[0.25, 0.068, 0.06]} />
        </mesh>
        <mesh ref={browR} position={[0.28, 0.72, 0.85]} rotation={[0, 0.18, 0.18]} material={mats.brow}>
          <boxGeometry args={[0.25, 0.068, 0.06]} />
        </mesh>

        {/* Cool half-lidded dark eyes with subtle specular glint */}
        {[
          { x: -0.27, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.27, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.54, 0.84]} rotation={[0, side * 0.22, side * 0.08]}>
            <group ref={pupil}>
              <mesh scale={[1.18, 0.78, 0.45]} material={mats.eye}>
                <sphereGeometry args={[0.115, 28, 28]} />
              </mesh>
              <mesh position={[0.035, 0.025, 0.055]} material={mats.glint}>
                <sphereGeometry args={[0.022, 10, 10]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
