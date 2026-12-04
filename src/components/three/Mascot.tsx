"use client";

/**
 * TCB 3D Mascot: redesigned with realistic college-student proportions (~6.5 heads tall,
 * not chibi/child-sized) while faithfully capturing the club character's look:
 * swept spiky teal hair, cool flat-top dark eyes & angled brows, crisp white pullover
 * hoodie with the {/} logo on the chest and 2K23–2K26 years on the back, relaxed arms
 * bent into the kangaroo pocket, long baggy contrast-stitched dark jeans, and stylized
 * white-and-teal skate sneakers.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const C = {
  skin: "#f5f7fa",
  hair: "#2ba89d",
  hairDeep: "#176e6c",
  brow: "#14202b",
  eye: "#14202b",
  hoodie: "#f4f6f9",
  hoodieShade: "#dce3eb",
  hoodieCrease: "#b8c4d1",
  pocketSlit: "#162430",
  jeans: "#171b22",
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

/** Proportional college-student head silhouette with sculpted jawline. */
function makeHeadGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.16, -0.33),
    new THREE.Vector2(0.28, -0.22),
    new THREE.Vector2(0.35, -0.02),
    new THREE.Vector2(0.36, 0.16),
    new THREE.Vector2(0.32, 0.32),
    new THREE.Vector2(0.18, 0.41),
    new THREE.Vector2(0.01, 0.43),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(0.98, 1.0, 0.94);
  return geo;
}

/** Sculpted anime hair crown proportioned for a college-student head. */
function makeHairCrownGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.34, -0.02);
  s.lineTo(-0.48, 0.08);
  s.lineTo(-0.38, 0.22);
  s.lineTo(-0.56, 0.34);
  s.lineTo(-0.36, 0.44);
  s.lineTo(-0.48, 0.6);
  s.lineTo(-0.18, 0.56);
  s.lineTo(-0.08, 0.72);
  s.lineTo(0.05, 0.58);
  s.lineTo(0.22, 0.68);
  s.lineTo(0.26, 0.52);
  s.lineTo(0.4, 0.56);
  s.lineTo(0.37, 0.38);
  s.lineTo(0.46, 0.4);
  s.lineTo(0.4, 0.22);
  s.lineTo(0.44, 0.1);
  s.lineTo(0.34, -0.02);
  s.quadraticCurveTo(0.22, 0.16, 0.02, 0.2);
  s.quadraticCurveTo(-0.22, 0.16, -0.34, -0.02);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.28);
  return geo;
}

function makeBangGeometry(length: number, width: number, curve: number, depth = 0.08) {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.quadraticCurveTo(-width * 0.2 + curve * 0.45, -length * 0.58, curve, -length);
  s.quadraticCurveTo(width * 0.35 + curve * 0.35, -length * 0.52, width * 0.5, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function makeCoolEyeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.056, 0.018);
  s.lineTo(0.056, 0.008);
  s.quadraticCurveTo(0.06, -0.034, 0.0, -0.038);
  s.quadraticCurveTo(-0.06, -0.034, -0.056, 0.018);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

/** Athletic-lean college pullover hoodie silhouette (broad shoulders, natural drape to hip). */
function makeHoodieTorsoGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.76),
    new THREE.Vector2(0.49, -0.76),
    new THREE.Vector2(0.51, -0.58),
    new THREE.Vector2(0.49, -0.15),
    new THREE.Vector2(0.53, 0.28),
    new THREE.Vector2(0.55, 0.52),
    new THREE.Vector2(0.44, 0.68),
    new THREE.Vector2(0.2, 0.75),
    new THREE.Vector2(0.01, 0.76),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(1.0, 1.0, 0.58);
  return geo;
}

function fabric(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.78,
    metalness: 0.02,
    sheen: 0.8,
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
      skin: fabric(C.skin, { roughness: 0.56, sheenColor: new THREE.Color("#73dfd5") }),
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
      head: makeHeadGeometry(),
      torso: makeHoodieTorsoGeometry(),
      crown: makeHairCrownGeometry(),
      bangLong: makeBangGeometry(0.46, 0.22, -0.09, 0.08),
      bangMid: makeBangGeometry(0.36, 0.18, -0.04, 0.08),
      bangRight: makeBangGeometry(0.28, 0.15, 0.04, 0.07),
      bangTemple: makeBangGeometry(0.22, 0.12, 0.03, 0.06),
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
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.56 * trackMul, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.32, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.05 * trackMul + Math.sin(t * 1.1) * 0.015, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.18 * trackMul, 4, d);
    }

    const px = THREE.MathUtils.clamp(dx * 0.015, -0.016, 0.016);
    const py = THREE.MathUtils.clamp(dy * 0.012, -0.012, 0.012);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    if (browL.current && browR.current) {
      const lift = hovered ? 0.016 : 0;
      browL.current.position.y = damp(browL.current.position.y, 0.54 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.54 + lift, 10, d);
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
      jump = Math.sin(k * Math.PI) * 0.42;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    const targetYaw = showBack ? Math.PI : 0;
    a.yaw = damp(a.yaw, targetYaw, 6, d);

    if (root.current) {
      root.current.position.y = Math.sin(t * 1.4) * 0.03 + jump;
      root.current.rotation.y = a.yaw + spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.05 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Idle: hands tucked into hoodie pocket; Click: right arm raises to wave
    const waving = pt >= 0 && pt < 2.1;
    if (armR.current) {
      const targetZ = waving ? 2.1 + Math.sin(t * 11) * 0.25 : 0;
      const targetX = waving ? 0.16 : 0;
      armR.current.rotation.z = damp(armR.current.rotation.z, targetZ, waving ? 9 : 6, d);
      armR.current.rotation.x = damp(armR.current.rotation.x, targetX, waving ? 9 : 6, d);
    }
    if (armL.current) {
      armL.current.rotation.z = damp(armL.current.rotation.z, hovered ? -0.04 : 0, 6, d);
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
      {/* ---------- College-Scale Upper Body & Pullover Hoodie ---------- */}
      <group ref={torso}>
        <group position={[0, 0.62, 0]}>
          <mesh geometry={geos.torso} material={mats.hoodie} />
          <mesh geometry={geos.torso} scale={1.028} material={mats.outline} />

          {/* Official {/} club logo centered cleanly on chest */}
          <mesh position={[0, 0.14, 0.315]} material={mats.chest}>
            <planeGeometry args={[0.42, 0.42]} />
          </mesh>

          {/* Back legacy print (2K23–2K26) */}
          <mesh position={[0, 0.12, -0.312]} rotation={[0, Math.PI, 0]} material={mats.back}>
            <planeGeometry args={[0.64, 0.42]} />
          </mesh>

          {/* Ribbed bottom waistband */}
          <mesh position={[0, -0.76, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.0, 0.58, 1.0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.49, 0.06, 12, 36]} />
          </mesh>
        </group>

        {/* Soft hood collar around neck & inner tee rim */}
        <group position={[0, 1.35, -0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} scale={[1.04, 0.8, 1.0]} material={mats.hoodie}>
            <torusGeometry args={[0.26, 0.088, 14, 34]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} scale={[1.07, 0.83, 1.03]} material={mats.outline}>
            <torusGeometry args={[0.26, 0.088, 10, 28]} />
          </mesh>
          <RoundedBox args={[0.46, 0.22, 0.2]} radius={0.09} position={[0, -0.03, -0.18]} rotation={[0.32, 0, 0]} material={mats.hoodieShade} />
          <mesh position={[0, 0.03, 0.09]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieCrease}>
            <torusGeometry args={[0.145, 0.024, 10, 24]} />
          </mesh>
        </group>

        {/* Hoodie drawstrings */}
        {[-0.095, 0.095].map((x) => (
          <group key={x} position={[x, 1.04, 0.305]} rotation={[0.04, 0, 0]}>
            <mesh material={mats.hoodie}>
              <cylinderGeometry args={[0.015, 0.015, 0.46, 10]} />
            </mesh>
            <mesh position={[0, -0.23, 0]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.028, 10, 10]} />
            </mesh>
          </group>
        ))}

        {/* Kangaroo pocket at lower front torso */}
        <group position={[0, 0.16, 0.275]} rotation={[-0.06, 0, 0]}>
          <RoundedBox args={[0.56, 0.3, 0.12]} radius={0.045} material={mats.hoodieShade} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.255, 0.03, 0.02]} rotation={[0, s * 0.24, s * 0.4]} material={mats.pocketSlit}>
              <boxGeometry args={[0.032, 0.2, 0.06]} />
            </mesh>
          ))}
        </group>

        {/* Long college-student sleeves bent cleanly into the kangaroo pocket */}
        {[
          { ref: armL, s: -1 },
          { ref: armR, s: 1 },
        ].map(({ ref, s }) => (
          <group key={s} ref={ref} position={[s * 0.5, 1.18, 0.0]}>
            {/* Upper arm down to elbow */}
            <group rotation={[0.08, 0, s * 0.18]}>
              <mesh position={[0, -0.32, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.135, 0.48, 10, 20]} />
              </mesh>
              <mesh position={[0, -0.32, 0]} scale={1.035} material={mats.outline}>
                <capsuleGeometry args={[0.135, 0.48, 8, 16]} />
              </mesh>
            </group>
            {/* Forearm angled forward & inward into kangaroo pocket slit */}
            <group position={[s * 0.1, -0.62, 0.04]} rotation={[-0.58, 0, s * -0.48]}>
              <mesh position={[0, -0.26, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.125, 0.4, 10, 20]} />
              </mesh>
              <mesh position={[0, -0.49, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
                <torusGeometry args={[0.105, 0.032, 10, 22]} />
              </mesh>
              <mesh position={[0, -0.53, 0]} material={mats.skin}>
                <sphereGeometry args={[0.085, 16, 16]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Pelvis / Waistband + Fly Stitch */}
        <group position={[0, -0.22, 0]}>
          <RoundedBox args={[0.84, 0.28, 0.46]} radius={0.09} material={mats.jeans} />
          <mesh position={[0, 0.0, 0.232]} material={mats.stitch}>
            <boxGeometry args={[0.018, 0.2, 0.01]} />
          </mesh>
        </group>

        {/* Long College-Proportioned Baggy Jeans + Cuffs + Stylized Sneakers */}
        {[-0.235, 0.235].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            {/* Upper thigh drape */}
            <mesh position={[0, -0.78, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.205, 0.195, 0.96, 24]} />
            </mesh>
            <mesh position={[0, -0.78, 0]} scale={1.03} material={mats.outline}>
              <cylinderGeometry args={[0.205, 0.195, 0.96, 20]} />
            </mesh>
            {/* Lower baggy shin widening slightly to cuff */}
            <mesh position={[0, -1.7, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.195, 0.225, 0.96, 24]} />
            </mesh>
            <mesh position={[0, -1.7, 0]} scale={1.03} material={mats.outline}>
              <cylinderGeometry args={[0.195, 0.225, 0.96, 20]} />
            </mesh>
            {/* Full-length vertical teal contrast stitch lines */}
            <mesh position={[0.015 * Math.sign(x), -1.24, 0.212]} material={mats.stitch}>
              <boxGeometry args={[0.016, 1.78, 0.012]} />
            </mesh>
            <mesh position={[Math.sign(x) * 0.212, -1.24, 0]} material={mats.stitch}>
              <boxGeometry args={[0.016, 1.78, 0.016]} />
            </mesh>
            {/* Folded cuff */}
            <mesh position={[0, -2.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
              <torusGeometry args={[0.21, 0.048, 12, 26]} />
            </mesh>

            {/* Proportionate Chunky Skate Sneakers */}
            <group position={[Math.sign(x) * 0.035, -2.36, 0.09]} rotation={[0, Math.sign(x) * -0.14, 0]}>
              <RoundedBox args={[0.34, 0.19, 0.58]} radius={0.085} material={mats.shoeWhite} />
              <RoundedBox args={[0.36, 0.21, 0.6]} radius={0.095} material={mats.outline} />
              <RoundedBox args={[0.35, 0.1, 0.28]} radius={0.035} position={[0, 0.01, -0.07]} material={mats.shoeTeal} />
              <RoundedBox args={[0.19, 0.12, 0.14]} radius={0.04} position={[0, 0.075, 0.03]} rotation={[-0.35, 0, 0]} material={mats.shoeTeal} />
              {[0.07, 0.14, 0.21].map((lz) => (
                <RoundedBox key={lz} args={[0.21, 0.026, 0.034]} radius={0.012} position={[0, 0.095, lz]} material={mats.shoeTeal} />
              ))}
              <RoundedBox args={[0.355, 0.055, 0.6]} radius={0.025} position={[0, -0.078, 0]} material={mats.shoeWhite} />
              <RoundedBox args={[0.36, 0.042, 0.61]} radius={0.02} position={[0, -0.115, 0]} material={mats.soleDark} />
            </group>
          </group>
        ))}
      </group>

      {/* ---------- Proportional College-Student Head & Spiky Teal Hair (pivot at neck) ---------- */}
      <group ref={head} position={[0, 1.44, 0]}>
        {/* Defined neck */}
        <mesh position={[0, 0.05, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.13, 0.145, 0.24, 20]} />
        </mesh>

        {/* Ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.35, 0.42, -0.01]} rotation={[0, 0, -s * 0.12]}>
            <mesh scale={[0.68, 1.0, 0.46]} material={mats.skin}>
              <sphereGeometry args={[0.088, 20, 20]} />
            </mesh>
            <mesh scale={[0.74, 1.06, 0.52]} material={mats.outline}>
              <sphereGeometry args={[0.088, 16, 16]} />
            </mesh>
            <mesh position={[s * 0.01, 0, 0.028]} scale={[0.42, 0.64, 0.26]} material={mats.hairDeep}>
              <sphereGeometry args={[0.07, 14, 14]} />
            </mesh>
          </group>
        ))}

        {/* Tapered sculpted face */}
        <mesh position={[0, 0.46, 0.01]} geometry={geos.head} material={mats.skin} />
        <mesh position={[0, 0.46, 0.01]} scale={1.032} geometry={geos.head} material={mats.outline} />

        {/* Back hair shell + spiky crown */}
        <group position={[0, 0.54, 0]}>
          <mesh position={[0, -0.02, -0.08]} scale={[1.02, 0.96, 0.98]} material={mats.hair}>
            <sphereGeometry args={[0.365, 36, 36]} />
          </mesh>
          <mesh position={[0, 0, 0.01]} geometry={geos.crown} material={mats.hair} />
          <mesh position={[0, 0, 0.01]} scale={[1.035, 1.035, 1.03]} geometry={geos.crown} material={mats.outline} />
        </group>

        {/* Layered swept bangs framing forehead */}
        <mesh position={[-0.19, 0.69, 0.28]} rotation={[-0.22, 0.2, -0.12]} geometry={geos.bangLong} material={mats.hair} />
        <mesh position={[0.01, 0.71, 0.32]} rotation={[-0.24, 0.04, -0.06]} geometry={geos.bangMid} material={mats.hair} />
        <mesh position={[0.17, 0.69, 0.29]} rotation={[-0.22, -0.16, 0.12]} geometry={geos.bangRight} material={mats.hair} />
        <mesh position={[0.29, 0.64, 0.19]} rotation={[-0.14, -0.42, 0.1]} geometry={geos.bangTemple} material={mats.hairDeep} />

        {/* Cool angled eyebrows */}
        <mesh ref={browL} position={[-0.12, 0.54, 0.34]} rotation={[0, -0.16, -0.2]} material={mats.brow}>
          <boxGeometry args={[0.115, 0.032, 0.03]} />
        </mesh>
        <mesh ref={browR} position={[0.12, 0.54, 0.34]} rotation={[0, 0.16, 0.2]} material={mats.brow}>
          <boxGeometry args={[0.115, 0.032, 0.03]} />
        </mesh>

        {/* Cool flat-top D-shaped eyes (cursor-tracking + blinking) */}
        {[
          { x: -0.115, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.115, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.455, 0.345]} rotation={[0, side * 0.18, 0]}>
            <group ref={pupil} scale={[side, 1, 1]}>
              <mesh geometry={geos.eye} material={mats.eye} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
