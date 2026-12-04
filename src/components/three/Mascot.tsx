"use client";

/**
 * TCB 3D Mascot: sculpted directly after the club character illustration —
 * swept spiky teal hair, cool flat-top dark eyes and thick brows, crisp white
 * pullover hoodie with drawstrings, kangaroo pocket, bent sleeves with hands tucked
 * in the pocket, official {/} logo on the chest, 2K23–2K26 legacy years on the back,
 * baggy contrast-stitched dark jeans, and chunky white-and-teal skate sneakers.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const C = {
  skin: "#f6f8fb",
  hair: "#2ba89d",
  hairDeep: "#186b6a",
  brow: "#14202b",
  eye: "#14202b",
  hoodie: "#f4f6f9",
  hoodieShade: "#dce3eb",
  hoodieCrease: "#b8c4d1",
  pocketSlit: "#162430",
  jeans: "#181c22",
  jeansStitch: "#2ba89d",
  shoeWhite: "#f6f8fb",
  shoeTeal: "#2ba89d",
  soleDark: "#103138",
  outline: "#134248",
};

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
  drawSplitLogo(g, 256, 256, 360);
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

  drawSplitLogo(g, 320, 88, 112);

  g.fillStyle = "#081C2E";
  g.font = "800 50px 'Segoe UI', system-ui, Arial, sans-serif";
  g.fillText("THE CODEBREAKERS", 320, 190);

  const pillW = 104;
  const gap = 14;
  const totalW = years.length * pillW + (years.length - 1) * gap;
  const startX = 320 - totalW / 2;
  years.forEach((yr, idx) => {
    const px = startX + idx * (pillW + gap);
    const active = idx === years.length - 1;
    g.fillStyle = active ? "#12B8C4" : "#081C2E";
    g.beginPath();
    g.roundRect(px, 248, pillW, 46, 12);
    g.fill();
    g.fillStyle = active ? "#061b26" : "#F4F8FA";
    g.font = "800 24px Consolas, 'Courier New', monospace";
    g.fillText(yr, px + pillW / 2, 272);
  });

  g.fillStyle = "#475569";
  g.font = "700 18px Consolas, 'Courier New', monospace";
  g.fillText("BREAKING CODES · CREATING MINDS", 320, 336);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Unified spiky crown silhouette traced after the shared illustration. */
function makeHairCrownGeometry() {
  const s = new THREE.Shape();
  // Start near left ear, sweep dramatically up-left into jagged spikes, across top crest, down to right zigzag temple
  s.moveTo(-0.74, -0.04);
  s.lineTo(-0.98, 0.14);
  s.lineTo(-0.78, 0.34);
  s.lineTo(-1.14, 0.56);
  s.lineTo(-0.72, 0.72);
  s.lineTo(-0.96, 1.0);
  s.lineTo(-0.34, 0.96);
  s.lineTo(-0.18, 1.24);
  s.lineTo(0.08, 1.04);
  s.lineTo(0.42, 1.18);
  s.lineTo(0.48, 0.92);
  s.lineTo(0.76, 1.02);
  s.lineTo(0.72, 0.72);
  s.lineTo(0.92, 0.78);
  s.lineTo(0.84, 0.44);
  s.lineTo(0.92, 0.24);
  s.lineTo(0.74, -0.02);
  // Inner curve wrapping over the forehead
  s.quadraticCurveTo(0.5, 0.28, 0.05, 0.36);
  s.quadraticCurveTo(-0.44, 0.3, -0.74, -0.04);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.76,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 18,
  });
  geo.translate(0, 0, -0.48);
  return geo;
}

/** Curved downward bang lock overhanging the forehead. */
function makeBangGeometry(length: number, width: number, curve: number, depth = 0.14) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.quadraticCurveTo(-width * 0.2 + curve * 0.45, -length * 0.58, curve, -length);
  s.quadraticCurveTo(width * 0.35 + curve * 0.35, -length * 0.52, width * 0.5, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.032,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Cool flat-top curved-bottom D-shaped eye. */
function makeCoolEyeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.118, 0.036);
  s.lineTo(0.118, 0.015);
  s.quadraticCurveTo(0.125, -0.072, 0.0, -0.08);
  s.quadraticCurveTo(-0.125, -0.072, -0.118, 0.036);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/** Relaxed A-line pullover hoodie body profile (LatheGeometry scaled in Z). */
function makeHoodieTorsoGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.44),
    new THREE.Vector2(0.56, -0.44),
    new THREE.Vector2(0.60, -0.34),
    new THREE.Vector2(0.59, -0.04),
    new THREE.Vector2(0.55, 0.24),
    new THREE.Vector2(0.46, 0.42),
    new THREE.Vector2(0.24, 0.46),
    new THREE.Vector2(0.01, 0.46),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(1.0, 1.0, 0.72);
  return geo;
}

function fabric(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.78,
    metalness: 0.02,
    sheen: 0.85,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color("#2ab3a6"),
    ...opts,
  });
}

const tmp = new THREE.Vector3();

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

  const anim = useRef({ poke: -10, pokeReq: false, nextBlink: 2.0, blink: -10, yaw: 0 });

  const mats = useMemo(
    () => ({
      skin: fabric(C.skin, { roughness: 0.58, sheenColor: new THREE.Color("#73dfd5") }),
      hair: fabric(C.hair, { roughness: 0.42, sheen: 0.9, sheenColor: new THREE.Color("#8ff3e8") }),
      hairDeep: fabric(C.hairDeep, { roughness: 0.55 }),
      brow: new THREE.MeshStandardMaterial({ color: C.brow, roughness: 0.45 }),
      eye: new THREE.MeshStandardMaterial({ color: C.eye, roughness: 0.25 }),
      hoodie: fabric(C.hoodie, { roughness: 0.76 }),
      hoodieShade: fabric(C.hoodieShade, { roughness: 0.8 }),
      hoodieCrease: new THREE.MeshStandardMaterial({ color: C.hoodieCrease, roughness: 0.82 }),
      pocketSlit: new THREE.MeshStandardMaterial({ color: C.pocketSlit, roughness: 0.8 }),
      jeans: fabric(C.jeans, { roughness: 0.84 }),
      stitch: new THREE.MeshStandardMaterial({ color: C.jeansStitch, roughness: 0.5 }),
      shoeWhite: fabric(C.shoeWhite, { roughness: 0.48 }),
      shoeTeal: fabric(C.shoeTeal, { roughness: 0.44 }),
      soleDark: new THREE.MeshStandardMaterial({ color: C.soleDark, roughness: 0.72 }),
      outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
      chest: new THREE.MeshStandardMaterial({
        map: makeChestTexture(),
        transparent: true,
        roughness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
      back: new THREE.MeshStandardMaterial({
        map: makeBackTexture(site.hoodieYears),
        transparent: true,
        roughness: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    }),
    [],
  );

  const geos = useMemo(
    () => ({
      torso: makeHoodieTorsoGeometry(),
      crown: makeHairCrownGeometry(),
      bangLong: makeBangGeometry(0.86, 0.42, -0.18, 0.14),
      bangMid: makeBangGeometry(0.68, 0.34, -0.1, 0.14),
      bangRight: makeBangGeometry(0.5, 0.28, 0.08, 0.13),
      bangTemple: makeBangGeometry(0.36, 0.22, 0.06, 0.12),
      eye: makeCoolEyeGeometry(),
    }),
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const a = anim.current;
    if (a.pokeReq) {
      a.poke = t;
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
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.58 * trackMul, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.34, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.05 * trackMul + Math.sin(t * 1.1) * 0.018, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.2 * trackMul, 4, d);
    }

    const px = THREE.MathUtils.clamp(dx * 0.028, -0.03, 0.03);
    const py = THREE.MathUtils.clamp(dy * 0.022, -0.022, 0.022);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    if (browL.current && browR.current) {
      const lift = hovered ? 0.025 : 0;
      browL.current.position.y = damp(browL.current.position.y, 0.78 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.78 + lift, 10, d);
    }

    if (t > a.nextBlink) {
      a.blink = t;
      a.nextBlink = t + 2.6 + Math.random() * 3.0;
    }
    const bk = t - a.blink;
    const blinkScale = bk < 0.14 ? 1 - Math.sin((bk / 0.14) * Math.PI) * 0.88 : 1;
    if (eyeL.current) eyeL.current.scale.y = blinkScale;
    if (eyeR.current) eyeR.current.scale.y = blinkScale;

    const pt = t - a.poke;
    let jump = 0;
    let spin = 0;
    if (pt >= 0 && pt < 1.0) {
      const k = Math.min(pt / 0.85, 1);
      jump = Math.sin(k * Math.PI) * 0.5;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    const targetYaw = showBack ? Math.PI : 0;
    a.yaw = damp(a.yaw, targetYaw, 6, d);

    if (root.current) {
      root.current.position.y = Math.sin(t * 1.5) * 0.035 + jump;
      root.current.rotation.y = a.yaw + spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.06 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Idle: arms bent comfortably into kangaroo pocket; Click: right arm raises to wave
    const waving = pt >= 0 && pt < 2.1;
    if (armR.current) {
      const targetZ = waving ? 2.15 + Math.sin(t * 11) * 0.28 : 0;
      const targetX = waving ? 0.18 : 0;
      armR.current.rotation.z = damp(armR.current.rotation.z, targetZ, waving ? 9 : 6, d);
      armR.current.rotation.x = damp(armR.current.rotation.x, targetX, waving ? 9 : 6, d);
    }
    if (armL.current) {
      armL.current.rotation.z = damp(armL.current.rotation.z, hovered ? -0.05 : 0, 6, d);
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
        {/* Relaxed A-line hoodie body */}
        <group position={[0, -0.32, 0]}>
          <mesh geometry={geos.torso} material={mats.hoodie} />
          <mesh geometry={geos.torso} scale={1.03} material={mats.outline} />

          {/* Official {/} club logo centered on chest */}
          <mesh position={[0, 0.1, 0.425]} material={mats.chest}>
            <planeGeometry args={[0.46, 0.46]} />
          </mesh>

          {/* Back print (TCB + 2K23–2K26 legacy tags) */}
          <mesh position={[0, 0.04, -0.42]} rotation={[0, Math.PI, 0]} material={mats.back}>
            <planeGeometry args={[0.68, 0.45]} />
          </mesh>

          {/* Ribbed bottom waistband */}
          <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.0, 0.72, 1.0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.56, 0.068, 12, 36]} />
          </mesh>
        </group>

        {/* Soft folded hood collar & inner tee neckline */}
        <group position={[0, 0.16, -0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.18, 0, 0]} scale={[1.04, 0.84, 1.0]} material={mats.hoodie}>
            <torusGeometry args={[0.42, 0.135, 16, 40]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.18, 0, 0]} scale={[1.07, 0.87, 1.03]} material={mats.outline}>
            <torusGeometry args={[0.42, 0.135, 12, 32]} />
          </mesh>
          <RoundedBox args={[0.74, 0.28, 0.28]} radius={0.12} position={[0, -0.04, -0.28]} rotation={[0.35, 0, 0]} material={mats.hoodieShade} />
          <mesh position={[0, 0.02, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieCrease}>
            <torusGeometry args={[0.24, 0.032, 10, 26]} />
          </mesh>
        </group>

        {/* Drawstrings hanging down beside the chest logo */}
        {[-0.14, 0.14].map((x) => (
          <group key={x} position={[x, -0.02, 0.42]} rotation={[0.04, 0, 0]}>
            <mesh material={mats.hoodie}>
              <cylinderGeometry args={[0.02, 0.02, 0.44, 10]} />
            </mesh>
            <mesh position={[0, -0.22, 0]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.036, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* Kangaroo pocket integrated smoothly onto front waist */}
        <group position={[0, -0.56, 0.36]} rotation={[-0.08, 0, 0]}>
          <RoundedBox args={[0.64, 0.28, 0.14]} radius={0.05} material={mats.hoodieShade} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.29, 0.03, 0.02]} rotation={[0, s * 0.26, s * 0.42]} material={mats.pocketSlit}>
              <boxGeometry args={[0.038, 0.18, 0.07]} />
            </mesh>
          ))}
        </group>

        {/* Articulated sleeves bending neatly into the kangaroo pocket openings */}
        {[
          { ref: armL, s: -1 },
          { ref: armR, s: 1 },
        ].map(({ ref, s }) => (
          <group key={s} ref={ref} position={[s * 0.54, 0.04, 0.02]}>
            {/* Upper arm sleeve */}
            <group rotation={[0.14, 0, s * 0.34]}>
              <mesh position={[0, -0.2, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.155, 0.26, 10, 20]} />
              </mesh>
              <mesh position={[0, -0.2, 0]} scale={1.04} material={mats.outline}>
                <capsuleGeometry args={[0.155, 0.26, 8, 16]} />
              </mesh>
            </group>
            {/* Forearm bent inward so wrist tucks into the pocket opening */}
            <group position={[s * 0.12, -0.37, 0.06]} rotation={[-0.78, 0, s * -0.52]}>
              <mesh position={[0, -0.18, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.145, 0.24, 10, 20]} />
              </mesh>
              <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
                <torusGeometry args={[0.12, 0.036, 10, 22]} />
              </mesh>
              <mesh position={[0, -0.38, 0]} material={mats.skin}>
                <sphereGeometry args={[0.1, 16, 16]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Pelvis / Jeans Waist + Fly Stitch */}
        <group position={[0, -0.84, 0]}>
          <RoundedBox args={[0.98, 0.24, 0.62]} radius={0.1} material={mats.jeans} />
          <mesh position={[0, 0.01, 0.312]} material={mats.stitch}>
            <boxGeometry args={[0.02, 0.16, 0.01]} />
          </mesh>
        </group>

        {/* Wide Baggy Contrast-Stitched Jeans + Rolled Cuffs + Chunky Skate Sneakers */}
        {[-0.27, 0.27].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, -1.24, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.23, 0.27, 0.68, 24]} />
            </mesh>
            <mesh position={[0, -1.24, 0]} scale={1.032} material={mats.outline}>
              <cylinderGeometry args={[0.23, 0.27, 0.68, 20]} />
            </mesh>
            {/* Front & side vertical teal seam stitches */}
            <mesh position={[0.02 * Math.sign(x), -1.24, 0.248]} material={mats.stitch}>
              <boxGeometry args={[0.02, 0.56, 0.016]} />
            </mesh>
            <mesh position={[Math.sign(x) * 0.248, -1.24, 0]} material={mats.stitch}>
              <boxGeometry args={[0.02, 0.56, 0.02]} />
            </mesh>
            {/* Folded cuff */}
            <mesh position={[0, -1.56, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
              <torusGeometry args={[0.24, 0.056, 12, 28]} />
            </mesh>

            {/* Chunky Stylized Skate Sneakers angled slightly outward */}
            <group position={[Math.sign(x) * 0.06, -1.78, 0.1]} rotation={[0, Math.sign(x) * -0.16, 0]}>
              <RoundedBox args={[0.5, 0.25, 0.72]} radius={0.11} material={mats.shoeWhite} />
              <RoundedBox args={[0.525, 0.27, 0.745]} radius={0.12} material={mats.outline} />
              {/* Teal side heel/quarter panels */}
              <RoundedBox args={[0.515, 0.13, 0.34]} radius={0.045} position={[0, 0.01, -0.08]} material={mats.shoeTeal} />
              {/* Teal padded tongue & 3 chunky horizontal laces */}
              <RoundedBox args={[0.27, 0.16, 0.18]} radius={0.05} position={[0, 0.09, 0.04]} rotation={[-0.35, 0, 0]} material={mats.shoeTeal} />
              {[0.08, 0.16, 0.24].map((lz) => (
                <RoundedBox key={lz} args={[0.29, 0.036, 0.044]} radius={0.015} position={[0, 0.12, lz]} material={mats.shoeTeal} />
              ))}
              {/* Thick white midsole + dark teal outsole */}
              <RoundedBox args={[0.52, 0.075, 0.74]} radius={0.03} position={[0, -0.1, 0]} material={mats.shoeWhite} />
              <RoundedBox args={[0.525, 0.055, 0.75]} radius={0.025} position={[0, -0.148, 0]} material={mats.soleDark} />
            </group>
          </group>
        ))}
      </group>

      {/* ---------- Head & Signature Sculpted Spiky Teal Hair (pivot at neck) ---------- */}
      <group ref={head} position={[0, 0.26, 0]}>
        <mesh position={[0, 0.04, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.21, 0.22, 0.24, 20]} />
        </mesh>

        {/* Ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.86, 0.56, -0.02]} rotation={[0, 0, -s * 0.14]}>
            <mesh scale={[0.7, 1.0, 0.48]} material={mats.skin}>
              <sphereGeometry args={[0.2, 24, 24]} />
            </mesh>
            <mesh scale={[0.74, 1.05, 0.52]} material={mats.outline}>
              <sphereGeometry args={[0.2, 20, 20]} />
            </mesh>
            <mesh position={[s * 0.02, 0, 0.06]} scale={[0.44, 0.66, 0.28]} material={mats.hairDeep}>
              <sphereGeometry args={[0.16, 16, 16]} />
            </mesh>
          </group>
        ))}

        {/* Wide chibi rounded-chin head */}
        <mesh position={[0, 0.58, 0.02]} scale={[1.07, 0.89, 0.94]} material={mats.skin}>
          <sphereGeometry args={[0.85, 56, 56]} />
        </mesh>
        <mesh position={[0, 0.58, 0.02]} scale={[1.102, 0.92, 0.97]} material={mats.outline}>
          <sphereGeometry args={[0.85, 40, 40]} />
        </mesh>

        {/* Back hair dome + unified sculpted spiky crown */}
        <group position={[0, 0.76, 0]}>
          <mesh position={[0, -0.04, -0.16]} scale={[1.03, 0.9, 0.98]} material={mats.hair}>
            <sphereGeometry args={[0.83, 44, 44]} />
          </mesh>
          <mesh position={[0, 0.0, 0.02]} geometry={geos.crown} material={mats.hair} />
          <mesh position={[0, 0.0, 0.02]} scale={[1.035, 1.035, 1.03]} geometry={geos.crown} material={mats.outline} />
        </group>

        {/* Layered swept bangs framing the forehead & brows */}
        <mesh position={[-0.44, 1.04, 0.64]} rotation={[-0.22, 0.22, -0.14]} geometry={geos.bangLong} material={mats.hair} />
        <mesh position={[0.02, 1.08, 0.74]} rotation={[-0.25, 0.04, -0.08]} geometry={geos.bangMid} material={mats.hair} />
        <mesh position={[0.38, 1.05, 0.68]} rotation={[-0.22, -0.18, 0.14]} geometry={geos.bangRight} material={mats.hair} />
        <mesh position={[0.66, 0.96, 0.44]} rotation={[-0.14, -0.45, 0.12]} geometry={geos.bangTemple} material={mats.hairDeep} />

        {/* Cool angled brows */}
        <mesh ref={browL} position={[-0.27, 0.78, 0.8]} rotation={[0, -0.16, -0.2]} material={mats.brow}>
          <boxGeometry args={[0.24, 0.072, 0.06]} />
        </mesh>
        <mesh ref={browR} position={[0.27, 0.78, 0.8]} rotation={[0, 0.16, 0.2]} material={mats.brow}>
          <boxGeometry args={[0.24, 0.072, 0.06]} />
        </mesh>

        {/* Cool flat-top D-shaped anime eyes (cursor-tracking + blinking) */}
        {[
          { x: -0.26, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.26, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.6, 0.81]} rotation={[0, side * 0.18, 0]}>
            <group ref={pupil} scale={[side, 1, 1]}>
              <mesh geometry={geos.eye} material={mats.eye} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
