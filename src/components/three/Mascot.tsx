"use client";

/**
 * TCB 3D Mascot: college-student proportions (~6 heads tall) with a rounded,
 * healthy vinyl-figurine build and lush sculpted 3D teal hair locks (zero flat
 * extrusions), wrapping chest {/} badge and 2K23–2K26 back print onto the hoodie curve.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const C = {
  skin: "#f6f7fa",
  cheekBlush: "#d9eceb",
  hair: "#27afa3",
  hairBright: "#38c7ba",
  hairDeep: "#166d6a",
  brow: "#14202b",
  eye: "#14202b",
  hoodie: "#f4f6f9",
  hoodieShade: "#dce3ec",
  hoodieCrease: "#b8c4d1",
  pocketSlit: "#162430",
  jeans: "#181d25",
  jeansStitch: "#2ba89d",
  shoeWhite: "#f6f8fb",
  shoeTeal: "#27afa3",
  soleDark: "#103138",
  outline: "#113d42",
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

/** Smooth, fuller, friendly college-student head silhouette with rounded cheeks & soft jaw. */
function makeHeadGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.19, -0.32),
    new THREE.Vector2(0.32, -0.22),
    new THREE.Vector2(0.385, -0.04),
    new THREE.Vector2(0.395, 0.14),
    new THREE.Vector2(0.35, 0.31),
    new THREE.Vector2(0.21, 0.41),
    new THREE.Vector2(0.01, 0.43),
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.scale(1.03, 1.0, 0.98);
  return geo;
}

/**
 * Smooth 3D sculpted curved hair lock (teardrop profile built with LatheGeometry and
 * smoothly arched along X/Z so every strand has plump volume and a soft rounded tip).
 */
function makeHairLockGeometry(length: number, radius: number, curveX: number, curveZ = 0.08, down = false) {
  const segs = 14;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = thick base, 1 = soft rounded tip
    const envelope = Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.5) * (1 - 0.18 * t * t);
    const r = i === segs ? 0.004 : Math.max(0.018, radius * envelope);
    pts.push(new THREE.Vector2(r, down ? -t * length : t * length));
  }
  const geo = new THREE.LatheGeometry(pts, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.abs(y) / length;
    const bend = t * t;
    pos.setX(i, pos.getX(i) + bend * curveX);
    pos.setZ(i, pos.getZ(i) * 0.78 + bend * curveZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeCoolEyeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.06, 0.02);
  s.lineTo(0.06, 0.01);
  s.quadraticCurveTo(0.064, -0.036, 0.0, -0.042);
  s.quadraticCurveTo(-0.064, -0.036, -0.06, 0.02);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/** Cozy, fuller college pullover hoodie silhouette with healthy rounded torso depth. */
function makeHoodieTorsoGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.76),
    new THREE.Vector2(0.54, -0.75),
    new THREE.Vector2(0.57, -0.55),
    new THREE.Vector2(0.56, -0.14),
    new THREE.Vector2(0.585, 0.28),
    new THREE.Vector2(0.58, 0.54),
    new THREE.Vector2(0.47, 0.7),
    new THREE.Vector2(0.24, 0.76),
    new THREE.Vector2(0.01, 0.77),
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.scale(1.03, 1.0, 0.78);
  return geo;
}

/** Curved hoodie badge patch hugging the rounded torso surface seamlessly. */
function makeCurvedPatchGeometry(radius: number, height: number, thetaStart: number, thetaLength: number, zScale: number) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 24, 1, true, thetaStart, thetaLength);
  geo.scale(1.03, 1.0, zScale);
  return geo;
}

function fabric(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.76,
    metalness: 0.02,
    sheen: 0.85,
    sheenRoughness: 0.62,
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
      skin: fabric(C.skin, { roughness: 0.54, sheenColor: new THREE.Color("#7de2d8") }),
      hair: fabric(C.hair, { roughness: 0.36, sheen: 1.0, sheenRoughness: 0.45, sheenColor: new THREE.Color("#9cf6ed") }),
      hairBright: fabric(C.hairBright, { roughness: 0.34, sheen: 1.0, sheenRoughness: 0.4, sheenColor: new THREE.Color("#b4fbf3") }),
      hairDeep: fabric(C.hairDeep, { roughness: 0.48, sheen: 0.8, sheenColor: new THREE.Color("#49cbc0") }),
      brow: new THREE.MeshStandardMaterial({ color: C.brow, roughness: 0.42 }),
      eye: new THREE.MeshStandardMaterial({ color: C.eye, roughness: 0.2 }),
      hoodie: fabric(C.hoodie, { roughness: 0.74 }),
      hoodieShade: fabric(C.hoodieShade, { roughness: 0.78 }),
      hoodieCrease: new THREE.MeshStandardMaterial({ color: C.hoodieCrease, roughness: 0.82 }),
      pocketSlit: new THREE.MeshStandardMaterial({ color: C.pocketSlit, roughness: 0.8 }),
      jeans: fabric(C.jeans, { roughness: 0.82 }),
      stitch: new THREE.MeshStandardMaterial({ color: C.jeansStitch, roughness: 0.48 }),
      shoeWhite: fabric(C.shoeWhite, { roughness: 0.45 }),
      shoeTeal: fabric(C.shoeTeal, { roughness: 0.4 }),
      soleDark: new THREE.MeshStandardMaterial({ color: C.soleDark, roughness: 0.7 }),
      outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
      chest: new THREE.MeshStandardMaterial({
        map: makeChestTexture(),
        transparent: true,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
      back: new THREE.MeshStandardMaterial({
        map: makeBackTexture(site.hoodieYears),
        transparent: true,
        roughness: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    }),
    [],
  );

  const geos = useMemo(
    () => ({
      head: makeHeadGeometry(),
      torso: makeHoodieTorsoGeometry(),
      chestPatch: makeCurvedPatchGeometry(0.592, 0.44, -0.42, 0.84, 0.79),
      backPatch: makeCurvedPatchGeometry(0.592, 0.44, Math.PI - 0.56, 1.12, 0.79),
      // Lush 3D curved hair tufts (left signature sweep, rounded top spikes, right side locks, bangs)
      sweepMain: makeHairLockGeometry(0.58, 0.165, -0.16, 0.06),
      sweepUpper: makeHairLockGeometry(0.48, 0.145, -0.14, 0.05),
      sweepLower: makeHairLockGeometry(0.42, 0.13, -0.12, 0.08),
      crestPeak: makeHairLockGeometry(0.48, 0.16, -0.05, 0.04),
      crestRight: makeHairLockGeometry(0.42, 0.145, 0.07, 0.04),
      sideTuft: makeHairLockGeometry(0.36, 0.12, 0.09, 0.06),
      bangLeft: makeHairLockGeometry(0.45, 0.135, -0.07, 0.085, true),
      bangLeftInner: makeHairLockGeometry(0.39, 0.125, -0.03, 0.095, true),
      bangMid: makeHairLockGeometry(0.38, 0.13, -0.02, 0.095, true),
      bangRightInner: makeHairLockGeometry(0.34, 0.115, 0.03, 0.085, true),
      bangRight: makeHairLockGeometry(0.32, 0.115, 0.06, 0.08, true),
      backLock: makeHairLockGeometry(0.42, 0.15, 0.02, -0.12),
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
      browL.current.position.y = damp(browL.current.position.y, 0.535 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.535 + lift, 10, d);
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
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.045 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Idle: hands tucked into hoodie pocket; Click: right arm raises to wave
    const waving = pt >= 0 && pt < 2.1;
    if (armR.current) {
      const targetZ = waving ? 2.05 + Math.sin(t * 11) * 0.25 : 0;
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
      {/* ---------- Fuller Rounded College Hoodie Torso ---------- */}
      <group ref={torso}>
        <group position={[0, 0.62, 0]}>
          <mesh geometry={geos.torso} material={mats.hoodie} />
          <mesh geometry={geos.torso} scale={1.022} material={mats.outline} />

          {/* Official {/} club logo wrapping cleanly onto curved hoodie chest */}
          <mesh position={[0, 0.14, 0.008]} geometry={geos.chestPatch} material={mats.chest} />

          {/* Back legacy print (2K23–2K26) wrapping cleanly onto curved hoodie back */}
          <mesh position={[0, 0.12, -0.008]} geometry={geos.backPatch} material={mats.back} />

          {/* Lush plush ribbed bottom waistband */}
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 0.78, 1.0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.535, 0.075, 14, 36]} />
          </mesh>
        </group>

        {/* Rounded cozy hood collar around neck & inner tee rim */}
        <group position={[0, 1.35, -0.02]}>
          <mesh rotation={[Math.PI / 2 - 0.15, 0, 0]} scale={[1.08, 0.92, 1.0]} material={mats.hoodie}>
            <torusGeometry args={[0.295, 0.105, 16, 36]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.15, 0, 0]} scale={[1.1, 0.94, 1.02]} material={mats.outline}>
            <torusGeometry args={[0.295, 0.105, 12, 28]} />
          </mesh>
          <RoundedBox args={[0.52, 0.25, 0.24]} radius={0.11} position={[0, -0.03, -0.22]} rotation={[0.3, 0, 0]} material={mats.hoodieShade} />
          <mesh position={[0, 0.035, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieCrease}>
            <torusGeometry args={[0.165, 0.028, 12, 24]} />
          </mesh>
        </group>

        {/* Rounded hoodie drawstrings */}
        {[-0.105, 0.105].map((x) => (
          <group key={x} position={[x, 1.04, 0.472]} rotation={[0.04, 0, 0]}>
            <mesh material={mats.hoodie}>
              <capsuleGeometry args={[0.017, 0.42, 6, 12]} />
            </mesh>
            <mesh position={[0, -0.22, 0]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.032, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* Plush kangaroo pocket at lower front torso */}
        <group position={[0, 0.16, 0.405]} rotation={[-0.06, 0, 0]}>
          <RoundedBox args={[0.64, 0.33, 0.15]} radius={0.065} material={mats.hoodieShade} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.285, 0.03, 0.025]} rotation={[0, s * 0.24, s * 0.4]} material={mats.pocketSlit}>
              <boxGeometry args={[0.036, 0.21, 0.07]} />
            </mesh>
          ))}
        </group>

        {/* Healthier, fuller rounded sleeves bent cleanly into the kangaroo pocket */}
        {[
          { ref: armL, s: -1 },
          { ref: armR, s: 1 },
        ].map(({ ref, s }) => (
          <group key={s} ref={ref} position={[s * 0.56, 1.18, 0.02]}>
            {/* Upper arm down to elbow */}
            <group rotation={[0.08, 0, s * 0.2]}>
              <mesh position={[0, -0.32, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.16, 0.48, 12, 24]} />
              </mesh>
              <mesh position={[0, -0.32, 0]} scale={1.028} material={mats.outline}>
                <capsuleGeometry args={[0.16, 0.48, 8, 16]} />
              </mesh>
            </group>
            {/* Forearm angled forward & inward into kangaroo pocket slit */}
            <group position={[s * 0.11, -0.62, 0.05]} rotation={[-0.64, 0, s * -0.46]}>
              <mesh position={[0, -0.27, 0]} material={mats.hoodie}>
                <capsuleGeometry args={[0.15, 0.4, 12, 24]} />
              </mesh>
              <mesh position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
                <torusGeometry args={[0.12, 0.038, 12, 24]} />
              </mesh>
              <mesh position={[0, -0.55, 0]} material={mats.skin}>
                <sphereGeometry args={[0.098, 18, 18]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Healthy Pelvis / Waistband + Fly Stitch */}
        <group position={[0, -0.22, 0]}>
          <RoundedBox args={[0.96, 0.34, 0.58]} radius={0.13} material={mats.jeans} />
          <mesh position={[0, 0.0, 0.292]} material={mats.stitch}>
            <boxGeometry args={[0.02, 0.2, 0.012]} />
          </mesh>
        </group>

        {/* Rounded Baggy Jeans + Cuffs + Chunky Skate Sneakers */}
        {[-0.255, 0.255].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            {/* Upper thigh drape */}
            <mesh position={[0, -0.78, 0]} scale={[1.02, 1.0, 1.02]} material={mats.jeans}>
              <capsuleGeometry args={[0.235, 0.58, 12, 24]} />
            </mesh>
            <mesh position={[0, -0.78, 0]} scale={1.03} material={mats.outline}>
              <capsuleGeometry args={[0.235, 0.58, 8, 18]} />
            </mesh>
            {/* Lower baggy shin */}
            <mesh position={[0, -1.68, 0]} material={mats.jeans}>
              <cylinderGeometry args={[0.225, 0.25, 0.94, 28]} />
            </mesh>
            <mesh position={[0, -1.68, 0]} scale={1.024} material={mats.outline}>
              <cylinderGeometry args={[0.225, 0.25, 0.94, 22]} />
            </mesh>
            {/* Full-length teal contrast stitch seams */}
            <mesh position={[0.015 * Math.sign(x), -1.24, 0.242]} material={mats.stitch}>
              <boxGeometry args={[0.018, 1.78, 0.014]} />
            </mesh>
            <mesh position={[Math.sign(x) * 0.242, -1.24, 0]} material={mats.stitch}>
              <boxGeometry args={[0.018, 1.78, 0.018]} />
            </mesh>
            {/* Plush rolled denim cuff */}
            <mesh position={[0, -2.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
              <torusGeometry args={[0.235, 0.056, 14, 28]} />
            </mesh>

            {/* Chunky Rounded Skate Sneakers */}
            <group position={[Math.sign(x) * 0.04, -2.35, 0.1]} rotation={[0, Math.sign(x) * -0.14, 0]}>
              <RoundedBox args={[0.37, 0.2, 0.62]} radius={0.095} material={mats.shoeWhite} />
              <RoundedBox args={[0.39, 0.22, 0.64]} radius={0.105} material={mats.outline} />
              <RoundedBox args={[0.38, 0.105, 0.3]} radius={0.04} position={[0, 0.01, -0.08]} material={mats.shoeTeal} />
              <RoundedBox args={[0.21, 0.13, 0.15]} radius={0.05} position={[0, 0.08, 0.03]} rotation={[-0.35, 0, 0]} material={mats.shoeTeal} />
              {[0.07, 0.145, 0.22].map((lz) => (
                <RoundedBox key={lz} args={[0.23, 0.028, 0.036]} radius={0.014} position={[0, 0.1, lz]} material={mats.shoeTeal} />
              ))}
              <RoundedBox args={[0.385, 0.058, 0.64]} radius={0.028} position={[0, -0.08, 0]} material={mats.shoeWhite} />
              <RoundedBox args={[0.39, 0.046, 0.65]} radius={0.022} position={[0, -0.118, 0]} material={mats.soleDark} />
            </group>
          </group>
        ))}
      </group>

      {/* ---------- Friendly Rounded College-Student Head & Lush Sculpted Hair (pivot at neck) ---------- */}
      <group ref={head} position={[0, 1.45, 0]}>
        {/* Healthy proportionate neck */}
        <mesh position={[0, 0.05, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.15, 0.17, 0.24, 22]} />
        </mesh>

        {/* Soft rounded ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.39, 0.42, -0.01]} rotation={[0, 0, -s * 0.12]}>
            <mesh scale={[0.72, 1.0, 0.5]} material={mats.skin}>
              <sphereGeometry args={[0.095, 22, 22]} />
            </mesh>
            <mesh scale={[0.77, 1.05, 0.55]} material={mats.outline}>
              <sphereGeometry args={[0.095, 16, 16]} />
            </mesh>
            <mesh position={[s * 0.01, 0, 0.032]} scale={[0.45, 0.66, 0.28]} material={mats.hairDeep}>
              <sphereGeometry args={[0.074, 14, 14]} />
            </mesh>
          </group>
        ))}

        {/* Fuller rounded face */}
        <mesh position={[0, 0.46, 0.01]} geometry={geos.head} material={mats.skin} />
        <mesh position={[0, 0.46, 0.01]} scale={1.025} geometry={geos.head} material={mats.outline} />

        {/* ---------- Full-Coverage Rounded 3D Teal Hair (zero forehead bald gap) ---------- */}
        <group position={[0, 0.5, 0]}>
          {/* Main upper cranial hair cap covering 100% of crown & hairline seamlessly */}
          <mesh position={[0, 0.18, -0.025]} rotation={[-0.22, 0, 0]} scale={[1.09, 0.92, 1.03]} material={mats.hair}>
            <sphereGeometry args={[0.425, 44, 44]} />
          </mesh>
          {/* Back & nape fullness hugging behind ears & collar */}
          <mesh position={[0, -0.02, -0.14]} scale={[1.02, 0.9, 0.96]} material={mats.hairDeep}>
            <sphereGeometry args={[0.385, 36, 36]} />
          </mesh>

          {/* Iconic swept-left rounded spikes */}
          <mesh position={[-0.22, 0.25, -0.02]} rotation={[0.08, 0.16, 1.08]} geometry={geos.sweepMain} material={mats.hairBright} />
          <mesh position={[-0.14, 0.34, 0.04]} rotation={[0.12, 0.1, 0.7]} geometry={geos.sweepUpper} material={mats.hair} />
          <mesh position={[-0.24, 0.13, 0.02]} rotation={[0.04, 0.22, 1.44]} geometry={geos.sweepLower} material={mats.hairDeep} />

          {/* Voluminous rounded top crown tufts */}
          <mesh position={[-0.02, 0.36, 0.03]} rotation={[0.08, 0.04, 0.22]} geometry={geos.crestPeak} material={mats.hairBright} />
          <mesh position={[0.16, 0.33, -0.02]} rotation={[0.04, -0.08, -0.26]} geometry={geos.crestRight} material={mats.hair} />
          <mesh position={[-0.08, 0.28, -0.14]} rotation={[-0.22, 0.06, 0.32]} geometry={geos.backLock} material={mats.hair} />
          <mesh position={[0.12, 0.26, -0.15]} rotation={[-0.24, -0.1, -0.25]} geometry={geos.backLock} material={mats.hairDeep} />

          {/* Right sideburns / temple locks */}
          <mesh position={[0.3, 0.23, 0.02]} rotation={[0.08, -0.18, -0.76]} geometry={geos.sideTuft} material={mats.hair} />
          <mesh position={[0.35, 0.11, 0.05]} rotation={[0.12, -0.24, -1.24]} geometry={geos.sideTuft} material={mats.hairDeep} />

          {/* Continuous 5-lock rounded 3D bangs anchored cleanly inside the crown cap */}
          <mesh position={[-0.24, 0.28, 0.26]} rotation={[-0.2, 0.22, -0.22]} geometry={geos.bangLeft} material={mats.hairBright} />
          <mesh position={[-0.12, 0.32, 0.31]} rotation={[-0.22, 0.1, -0.1]} geometry={geos.bangLeftInner} material={mats.hair} />
          <mesh position={[0.0, 0.34, 0.325]} rotation={[-0.22, 0.0, -0.04]} geometry={geos.bangMid} material={mats.hairBright} />
          <mesh position={[0.12, 0.32, 0.305]} rotation={[-0.22, -0.1, 0.12]} geometry={geos.bangRightInner} material={mats.hair} />
          <mesh position={[0.23, 0.28, 0.26]} rotation={[-0.2, -0.22, 0.24]} geometry={geos.bangRight} material={mats.hairDeep} />
        </group>

        {/* Cool angled eyebrows */}
        <mesh ref={browL} position={[-0.13, 0.535, 0.375]} rotation={[0, -0.18, -0.2]} material={mats.brow}>
          <boxGeometry args={[0.125, 0.034, 0.032]} />
        </mesh>
        <mesh ref={browR} position={[0.13, 0.535, 0.375]} rotation={[0, 0.18, 0.2]} material={mats.brow}>
          <boxGeometry args={[0.125, 0.034, 0.032]} />
        </mesh>

        {/* Cool flat-top D-shaped eyes (cursor-tracking + blinking) */}
        {[
          { x: -0.125, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.125, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.445, 0.382]} rotation={[0, side * 0.18, 0]}>
            <group ref={pupil} scale={[side, 1, 1]}>
              <mesh geometry={geos.eye} material={mats.eye} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
