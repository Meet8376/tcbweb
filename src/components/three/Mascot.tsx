"use client";

/**
 * TCB 3D Mascot: matches the official club illustration — spiky teal anime hair
 * with bold swept bangs & jagged undercut, cool flat-top dark eyes & angled brows,
 * white pullover hoodie bearing the {/} club logo on the chest and previous club
 * years (2K23–2K26) on the back, hands tucked into the kangaroo pocket, baggy
 * dark contrast-stitched jeans, chunky white-and-teal sneakers, and crisp dark-teal
 * outline + glowing teal aura. Supports cursor tracking, click-to-spin/wave, and
 * toggling a 180-degree view to inspect the previous-years hoodie back.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const PALETTE = {
  skin: "#f7f9fc",
  hair: "#2ab3a6",
  hairDeep: "#156d6f",
  brow: "#101b27",
  eye: "#101b27",
  hoodie: "#f5f7fa",
  hoodieShade: "#dce4ec",
  hoodieCrease: "#b8c7d4",
  pocketSlit: "#12212e",
  jeans: "#16191f",
  jeansStitch: "#2ab3a6",
  shoeWhite: "#f7f9fc",
  shoeTeal: "#2ab3a6",
  soleDark: "#0d3039",
  inkOutline: "#0f3d44",
  tealGlow: "#19b8ae",
};

/** Draws the official {/} TCB split logo cleanly onto a transparent CanvasTexture. */
function drawSplitLogo(g: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 100;
  g.save();
  g.translate(cx - 50 * s, cy - 50 * s);
  g.scale(s, s);

  g.fillStyle = "#12B8C4";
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

  g.fillStyle = "#081C2E";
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
  drawSplitLogo(g, 256, 256, 365);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeBackTexture(years: string[]) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const g = c.getContext("2d")!;
  g.textAlign = "center";
  g.textBaseline = "middle";

  // Subtle dark slate badge behind year legacy print
  g.fillStyle = "rgba(8, 28, 46, 0.08)";
  g.beginPath();
  g.roundRect(54, 24, 532, 372, 36);
  g.fill();

  drawSplitLogo(g, 320, 95, 118);

  g.fillStyle = "#081C2E";
  g.font = "900 58px 'Segoe UI', system-ui, Arial, sans-serif";
  g.fillText("THE CODEBREAKERS", 320, 198);

  g.fillStyle = "#0b8c94";
  g.font = "700 22px Consolas, 'Courier New', monospace";
  g.fillText("LEGACY EDITION · RBU NAGPUR", 320, 246);

  // Previous years pills across the back
  const pillW = 104;
  const gap = 14;
  const totalW = years.length * pillW + (years.length - 1) * gap;
  const startX = 320 - totalW / 2;
  years.forEach((yr, idx) => {
    const px = startX + idx * (pillW + gap);
    const active = idx === years.length - 1;
    g.fillStyle = active ? "#12B8C4" : "#081C2E";
    g.beginPath();
    g.roundRect(px, 284, pillW, 48, 14);
    g.fill();
    g.fillStyle = active ? "#061b26" : "#F4F8FA";
    g.font = "800 26px Consolas, 'Courier New', monospace";
    g.fillText(yr, px + pillW / 2, 310);
  });

  g.fillStyle = "#334155";
  g.font = "700 18px Consolas, 'Courier New', monospace";
  g.fillText("BREAKING CODES · CREATING MINDS", 320, 364);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Sculpted curved anime hair blade extruded with beveled volume. */
function makeSpikeGeometry(length: number, width: number, curve: number, depth = 0.24) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.52, 0);
  s.quadraticCurveTo(-width * 0.26 + curve * 0.42, length * 0.56, curve, length);
  s.quadraticCurveTo(width * 0.32 + curve * 0.36, length * 0.5, width * 0.52, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.055, depth * 0.34),
    bevelSize: Math.min(0.048, width * 0.14),
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/** Cool flat-top half-circle/almond eye matching the character art. */
function makeCoolEyeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.125, 0.045);
  s.lineTo(0.125, 0.02);
  s.quadraticCurveTo(0.135, -0.075, 0.0, -0.085);
  s.quadraticCurveTo(-0.135, -0.075, -0.125, 0.045);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

function satin(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.48,
    clearcoat: 0.22,
    clearcoatRoughness: 0.48,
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
  showBack = false,
}: {
  pointer: RefObject<Pointer>;
  onPoke?: () => void;
  showBack?: boolean;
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

  const anim = useRef({ poke: -10, pokeReq: true, nextBlink: 1.8, blink: -10, yaw: 0 });

  const mats = useMemo(
    () => ({
      skin: satin(PALETTE.skin, { roughness: 0.5, clearcoat: 0.12 }),
      hair: satin(PALETTE.hair, {
        roughness: 0.34,
        clearcoat: 0.4,
        sheen: 0.75,
        sheenColor: new THREE.Color("#7af0e7"),
      }),
      hairDeep: satin(PALETTE.hairDeep, { roughness: 0.46 }),
      brow: new THREE.MeshStandardMaterial({ color: PALETTE.brow, roughness: 0.4 }),
      eye: satin(PALETTE.eye, { roughness: 0.16, clearcoat: 0.85 }),
      hoodie: satin(PALETTE.hoodie, {
        roughness: 0.66,
        clearcoat: 0.08,
        sheen: 0.45,
        sheenColor: new THREE.Color("#dcf7f6"),
      }),
      hoodieShade: satin(PALETTE.hoodieShade, { roughness: 0.72, clearcoat: 0.05 }),
      hoodieCrease: satin(PALETTE.hoodieCrease, { roughness: 0.75 }),
      pocketSlit: new THREE.MeshStandardMaterial({ color: PALETTE.pocketSlit, roughness: 0.75 }),
      jeans: satin(PALETTE.jeans, { roughness: 0.78, clearcoat: 0.04 }),
      stitch: new THREE.MeshStandardMaterial({
        color: PALETTE.jeansStitch,
        emissive: PALETTE.jeansStitch,
        emissiveIntensity: 0.22,
        roughness: 0.5,
      }),
      shoeWhite: satin(PALETTE.shoeWhite, { roughness: 0.42 }),
      shoeTeal: satin(PALETTE.shoeTeal, { roughness: 0.38 }),
      soleDark: new THREE.MeshStandardMaterial({ color: PALETTE.soleDark, roughness: 0.68 }),
      inkOutline: new THREE.MeshBasicMaterial({ color: PALETTE.inkOutline, side: THREE.BackSide }),
      tealGlow: new THREE.MeshBasicMaterial({
        color: PALETTE.tealGlow,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.35,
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

  // Sculpted hair locks matching the shared illustration's unmistakable silhouette
  const spikes = useMemo<SpikeDef[]>(
    () => [
      // Bold sweeping upper-left silhouette spikes (viewer left)
      { pos: [-0.62, 1.38, 0.04], rot: [0.06, 0.14, 0.76], len: 1.18, w: 0.64, curve: -0.26, depth: 0.28 },
      { pos: [-0.96, 1.02, 0.06], rot: [0.04, 0.18, 1.24], len: 1.02, w: 0.56, curve: -0.2, depth: 0.26 },
      { pos: [-0.94, 0.66, 0.14], rot: [0.1, 0.22, 1.62], len: 0.74, w: 0.42, curve: -0.14, depth: 0.22, deep: true },
      // Crown peak & upper-right spikes
      { pos: [-0.14, 1.54, -0.02], rot: [-0.14, 0.06, 0.24], len: 1.08, w: 0.62, curve: -0.18, depth: 0.28 },
      { pos: [0.38, 1.44, -0.04], rot: [-0.18, -0.1, -0.44], len: 0.96, w: 0.56, curve: 0.15, depth: 0.26 },
      { pos: [0.76, 1.14, -0.04], rot: [-0.1, -0.2, -0.94], len: 0.76, w: 0.44, curve: 0.12, depth: 0.24 },
      // Jagged undercut temple tufts on viewer right
      { pos: [0.88, 0.82, 0.08], rot: [0.08, -0.25, -1.28], len: 0.52, w: 0.34, curve: 0.08, depth: 0.2, deep: true },
      { pos: [0.82, 0.56, 0.26], rot: [0.3, -0.45, -1.45], len: 0.42, w: 0.28, curve: 0.04, depth: 0.18, deep: true },
      // Thick long swept front bangs (signature long lock down viewer-left + center & right bangs)
      { pos: [-0.62, 0.78, 0.66], rot: [2.72, 0.26, 0.44], len: 1.04, w: 0.48, curve: 0.2, depth: 0.18 },
      { pos: [-0.16, 0.88, 0.78], rot: [2.78, 0.08, 0.18], len: 0.86, w: 0.42, curve: 0.12, depth: 0.18 },
      { pos: [0.28, 0.88, 0.76], rot: [2.76, -0.14, -0.24], len: 0.76, w: 0.38, curve: -0.12, depth: 0.17 },
      { pos: [0.64, 0.8, 0.56], rot: [2.6, -0.48, -0.46], len: 0.56, w: 0.3, curve: -0.08, depth: 0.16, deep: true },
      // Back & nape hair tufts (clean silhouette from 360 view)
      { pos: [-0.46, 0.72, -0.78], rot: [-2.35, 0.2, 0.32], len: 0.78, w: 0.54, curve: -0.12, depth: 0.24 },
      { pos: [0.0, 0.76, -0.84], rot: [-2.42, 0, 0], len: 0.84, w: 0.58, curve: 0.0, depth: 0.24 },
      { pos: [0.46, 0.72, -0.78], rot: [-2.35, -0.2, -0.32], len: 0.78, w: 0.54, curve: 0.12, depth: 0.24 },
    ],
    [],
  );

  const spikeGeos = useMemo(
    () => spikes.map((sp) => makeSpikeGeometry(sp.len, sp.w, sp.curve, sp.depth ?? 0.24)),
    [spikes],
  );
  const eyeGeo = useMemo(() => makeCoolEyeGeometry(), []);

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

    const trackMul = showBack ? -0.35 : 1;
    if (head.current) {
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.62 * trackMul, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.36, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.06 * trackMul + Math.sin(t * 1.2) * 0.02, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.22 * trackMul, 4, d);
    }

    const px = THREE.MathUtils.clamp(dx * 0.032, -0.035, 0.035);
    const py = THREE.MathUtils.clamp(dy * 0.024, -0.025, 0.025);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    if (browL.current && browR.current) {
      const lift = hovered ? 0.03 : 0;
      browL.current.position.y = damp(browL.current.position.y, 0.66 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.66 + lift, 10, d);
    }

    if (t > a.nextBlink) {
      a.blink = t;
      a.nextBlink = t + 2.4 + Math.random() * 3.0;
    }
    const bk = t - a.blink;
    const blinkScale = bk < 0.15 ? 1 - Math.sin((bk / 0.15) * Math.PI) * 0.9 : 1;
    if (eyeL.current) eyeL.current.scale.y = blinkScale;
    if (eyeR.current) eyeR.current.scale.y = blinkScale;

    const pt = t - a.poke;
    let jump = 0;
    let spin = 0;
    if (pt >= 0 && pt < 1.0) {
      const k = Math.min(pt / 0.85, 1);
      jump = Math.sin(k * Math.PI) * 0.62;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    const targetYaw = showBack ? Math.PI : 0;
    a.yaw = damp(a.yaw, targetYaw, 6, d);

    if (root.current) {
      root.current.position.y = Math.sin(t * 1.6) * 0.04 + jump;
      root.current.rotation.y = a.yaw + spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.07 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Idle: hands tucked into hoodie kangaroo pocket; Waving: right hand rises to wave
    const waving = pt >= 0 && pt < 2.2;
    if (armR.current) {
      const targetZ = waving ? 2.45 + Math.sin(t * 12) * 0.3 : -0.24 + Math.sin(t * 1.6) * 0.015;
      const targetX = waving ? 0.12 : -0.44;
      armR.current.rotation.z = damp(armR.current.rotation.z, targetZ, waving ? 10 : 6, d);
      armR.current.rotation.x = damp(armR.current.rotation.x, targetX, waving ? 10 : 6, d);
    }
    if (armL.current) {
      const targetZ = hovered ? 0.14 : 0.24 - Math.sin(t * 1.6) * 0.015;
      const targetX = hovered ? -0.34 : -0.44;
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
      {/* ---------- Torso & White Pullover Hoodie ---------- */}
      <group ref={torso}>
        {/* Main boxy hoodie torso */}
        <group position={[0, -0.94, 0]} scale={[1.14, 1.0, 0.9]}>
          <mesh material={mats.hoodie}>
            <capsuleGeometry args={[0.58, 0.3, 14, 36]} />
          </mesh>
          <mesh scale={1.032} material={mats.inkOutline}>
            <capsuleGeometry args={[0.58, 0.3, 12, 28]} />
          </mesh>
          <mesh scale={1.065} material={mats.tealGlow}>
            <capsuleGeometry args={[0.58, 0.3, 10, 24]} />
          </mesh>

          {/* Official {/} club chest print */}
          <mesh position={[0, 0.08, 0.012]} material={mats.chest}>
            <cylinderGeometry args={[0.594, 0.594, 0.46, 48, 1, true, -0.6, 1.2]} />
          </mesh>

          {/* Previous years (2K23–2K26) legacy print on back */}
          <mesh position={[0, 0.02, -0.012]} material={mats.back}>
            <cylinderGeometry args={[0.594, 0.594, 0.5, 48, 1, true, Math.PI - 0.85, 1.7]} />
          </mesh>

          {/* Ribbed bottom waistband */}
          <mesh position={[0, -0.43, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.51, 0.08, 14, 40]} />
          </mesh>
        </group>

        {/* Plump folded hood collar & inner tee neckline */}
        <group position={[0, -0.38, -0.04]}>
          <mesh rotation={[Math.PI / 2 - 0.2, 0, 0]} scale={[1.12, 1.0, 0.86]} material={mats.hoodie}>
            <torusGeometry args={[0.45, 0.15, 16, 42]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.2, 0, 0]} scale={[1.155, 1.035, 0.895]} material={mats.inkOutline}>
            <torusGeometry args={[0.45, 0.15, 12, 32]} />
          </mesh>
          {/* Draped hood behind neck */}
          <RoundedBox args={[0.82, 0.34, 0.34]} radius={0.14} position={[0, -0.07, -0.36]} rotation={[0.35, 0, 0]} material={mats.hoodieShade} />
          {/* Inner crew-neck tee rim */}
          <mesh position={[0, 0.02, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieCrease}>
            <torusGeometry args={[0.25, 0.035, 10, 28]} />
          </mesh>
        </group>

        {/* Long white drawstrings with knotted ends */}
        {[-0.14, 0.14].map((x) => (
          <group key={x} position={[x, -0.52, 0.51]} rotation={[0.14, 0, 0]}>
            <mesh material={mats.hoodie}>
              <cylinderGeometry args={[0.024, 0.024, 0.42, 10]} />
            </mesh>
            <mesh scale={[1.25, 1.01, 1.25]} material={mats.inkOutline}>
              <cylinderGeometry args={[0.024, 0.024, 0.42, 8]} />
            </mesh>
            <mesh position={[0, -0.22, 0]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.04, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* Trapezoid Kangaroo Pocket + Side Slits */}
        <group position={[0, -1.24, 0.47]} rotation={[-0.16, 0, 0]}>
          <RoundedBox args={[0.68, 0.27, 0.14]} radius={0.055} material={mats.hoodieShade} />
          <RoundedBox args={[0.7, 0.29, 0.16]} radius={0.06} material={mats.inkOutline} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.3, 0.02, 0.025]} rotation={[0, s * 0.3, s * 0.44]} material={mats.pocketSlit}>
              <boxGeometry args={[0.04, 0.18, 0.08]} />
            </mesh>
          ))}
        </group>

        {/* Sleeves angled inward into the pocket */}
        {[
          { ref: armL, side: -1 },
          { ref: armR, side: 1 },
        ].map(({ ref, side }) => (
          <group key={side} ref={ref} position={[side * 0.62, -0.56, 0.05]} rotation={[-0.44, 0, side * -0.24]}>
            <mesh position={[0, -0.28, 0]} material={mats.hoodie}>
              <capsuleGeometry args={[0.175, 0.35, 10, 22]} />
            </mesh>
            <mesh position={[0, -0.28, 0]} scale={1.045} material={mats.inkOutline}>
              <capsuleGeometry args={[0.175, 0.35, 8, 18]} />
            </mesh>
            <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
              <torusGeometry args={[0.15, 0.045, 10, 24]} />
            </mesh>
            <mesh position={[0, -0.62, 0]} material={mats.skin}>
              <sphereGeometry args={[0.13, 20, 20]} />
            </mesh>
          </group>
        ))}

        {/* Baggy Black Stitch Jeans + Cuffs + Chunky Oversized Skate Sneakers */}
        {[-0.29, 0.29].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, -1.66, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.23, 0.27, 0.58, 24]} />
            </mesh>
            <mesh position={[0, -1.66, 0]} scale={1.035} material={mats.inkOutline}>
              <cylinderGeometry args={[0.23, 0.27, 0.58, 20]} />
            </mesh>
            {/* Front & outer teal contrast stitch seams */}
            <mesh position={[0, -1.65, 0.245]} material={mats.stitch}>
              <boxGeometry args={[0.022, 0.48, 0.02]} />
            </mesh>
            <mesh position={[Math.sign(x) * 0.245, -1.65, 0.02]} material={mats.stitch}>
              <boxGeometry args={[0.022, 0.48, 0.03]} />
            </mesh>
            {/* Rolled jean cuff */}
            <mesh position={[0, -1.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
              <torusGeometry args={[0.24, 0.056, 12, 28]} />
            </mesh>

            {/* Chunky Oversized Skate Sneakers (exact streetwear proportions) */}
            <group position={[0, -2.06, 0.11]}>
              <RoundedBox args={[0.48, 0.24, 0.7]} radius={0.1} material={mats.shoeWhite} />
              <RoundedBox args={[0.505, 0.26, 0.725]} radius={0.11} material={mats.inkOutline} />
              <RoundedBox args={[0.525, 0.275, 0.745]} radius={0.12} material={mats.tealGlow} />
              {/* Teal side quarter panels */}
              <RoundedBox args={[0.495, 0.125, 0.34]} radius={0.04} position={[0, 0, -0.08]} material={mats.shoeTeal} />
              {/* Teal tongue & 3 chunky horizontal laces */}
              <RoundedBox args={[0.26, 0.16, 0.18]} radius={0.045} position={[0, 0.08, 0.03]} rotation={[-0.35, 0, 0]} material={mats.shoeTeal} />
              {[0.06, 0.14, 0.22].map((lz) => (
                <RoundedBox key={lz} args={[0.28, 0.034, 0.042]} radius={0.015} position={[0, 0.115, lz]} material={mats.shoeTeal} />
              ))}
              {/* Thick white midsole + dark teal outsole */}
              <RoundedBox args={[0.5, 0.07, 0.72]} radius={0.03} position={[0, -0.095, 0]} material={mats.shoeWhite} />
              <RoundedBox args={[0.505, 0.055, 0.73]} radius={0.025} position={[0, -0.14, 0]} material={mats.soleDark} />
            </group>
          </group>
        ))}
      </group>

      {/* ---------- Head & Signature Spiky Teal Hair ---------- */}
      <group ref={head} position={[0, -0.24, 0]}>
        <mesh position={[0, 0.04, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.21, 0.23, 0.26, 20]} />
        </mesh>

        {/* Ears with teal inner recess */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.87, 0.5, -0.02]} rotation={[0, 0, -s * 0.16]}>
            <mesh scale={[0.72, 1.02, 0.5]} material={mats.skin}>
              <sphereGeometry args={[0.2, 24, 24]} />
            </mesh>
            <mesh scale={[0.76, 1.07, 0.54]} material={mats.inkOutline}>
              <sphereGeometry args={[0.2, 20, 20]} />
            </mesh>
            <mesh position={[s * 0.02, 0, 0.07]} scale={[0.45, 0.68, 0.3]} material={mats.hairDeep}>
              <sphereGeometry args={[0.16, 16, 16]} />
            </mesh>
          </group>
        ))}

        {/* Rounded chibi face (smooth porcelain white, no mouth/nose) */}
        <mesh position={[0, 0.54, 0.03]} scale={[1.07, 0.92, 0.96]} material={mats.skin}>
          <sphereGeometry args={[0.86, 56, 56]} />
        </mesh>
        <mesh position={[0, 0.54, 0.03]} scale={[1.1, 0.95, 0.99]} material={mats.inkOutline}>
          <sphereGeometry args={[0.86, 40, 40]} />
        </mesh>
        <mesh position={[0, 0.54, 0.03]} scale={[1.13, 0.98, 1.02]} material={mats.tealGlow}>
          <sphereGeometry args={[0.86, 32, 32]} />
        </mesh>

        {/* Compact fitted base hair cap (recessed slightly so sharp spikes define silhouette) */}
        <mesh position={[0, 0.72, -0.14]} scale={[1.02, 0.9, 1.02]} material={mats.hair}>
          <sphereGeometry args={[0.82, 42, 42]} />
        </mesh>

        {/* Sculpted spiky crown, swept bangs & undercut locks */}
        {spikes.map((sp, i) => (
          <group key={i} position={sp.pos} rotation={sp.rot} scale={sp.scale ?? [1, 1, 1]}>
            <mesh geometry={spikeGeos[i]} material={sp.deep ? mats.hairDeep : mats.hair} />
            <mesh geometry={spikeGeos[i]} scale={[1.055, 1.04, 1.08]} material={mats.inkOutline} />
          </group>
        ))}

        {/* Bold angled eyebrows */}
        <mesh ref={browL} position={[-0.27, 0.66, 0.84]} rotation={[0, -0.18, -0.22]} material={mats.brow}>
          <boxGeometry args={[0.25, 0.072, 0.06]} />
        </mesh>
        <mesh ref={browR} position={[0.27, 0.66, 0.84]} rotation={[0, 0.18, 0.22]} material={mats.brow}>
          <boxGeometry args={[0.25, 0.072, 0.06]} />
        </mesh>

        {/* Cool flat-top D-shaped anime eyes (tracking pointer + blinking) */}
        {[
          { x: -0.26, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.26, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.48, 0.83]} rotation={[0, side * 0.2, 0]}>
            <group ref={pupil} scale={[side, 1, 1]}>
              <mesh geometry={eyeGeo} material={mats.eye} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
