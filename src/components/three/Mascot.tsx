"use client";

/**
 * TCB 3D Mascot: sculpted to match the club character art—clean cel-vinyl shading
 * with dark teal outline, cohesive swept-left spiky teal hair (custom Bezier-lofted
 * anime hair blades + full crown dome with zero forehead gap), cozy white pullover
 * hoodie with {/} logo flanked by drawstrings, curved sleeves into a tapered
 * kangaroo pocket, seamless charcoal-black baggy jeans, and chunky white-teal sneakers.
 */

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { site } from "@/data/site";

export type Pointer = { x: number; y: number };

const C = {
  skin: "#f7f9fb",
  hair: "#2db3a6",
  hairBright: "#3bc4b7",
  hairDeep: "#187670",
  brow: "#13222e",
  eye: "#13222e",
  hoodie: "#f6f8fb",
  hoodieShade: "#dce4ed",
  pocket: "#eef2f6",
  pocketLip: "#d4dee8",
  pocketSlit: "#142632",
  jeans: "#171a20",
  jeansStitch: "#2eb4a7",
  shoeWhite: "#f7f9fc",
  shoeTeal: "#2db3a6",
  soleDark: "#102e35",
  outline: "#155359",
};

/** Soft 3-step gradient ramp for clean cel-vinyl toon shading without harsh mud. */
function makeToonRamp() {
  const data = new Uint8Array([
    198, 206, 214, 255,
    230, 236, 242, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function drawSplitLogo(g: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 100;
  g.save();
  g.translate(cx - 50 * s, cy - 50 * s);
  g.scale(s, s);

  g.fillStyle = "#18B8C4";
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
  drawSplitLogo(g, 256, 256, 370);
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

/** Friendly stylized anime head with smooth rounded cheeks and soft jaw. */
function makeHeadGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.34),
    new THREE.Vector2(0.21, -0.32),
    new THREE.Vector2(0.35, -0.21),
    new THREE.Vector2(0.415, -0.02),
    new THREE.Vector2(0.41, 0.16),
    new THREE.Vector2(0.35, 0.32),
    new THREE.Vector2(0.19, 0.41),
    new THREE.Vector2(0.01, 0.43),
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.scale(1.03, 0.96, 0.94);
  return geo;
}

/**
 * Custom sculpted curved anime hair blade: lenticular cross-section swept along
 * a gentle quadratic curve so every lock looks like sculpted hair rather than a round cone.
 */
function makeCurvedHairBlade(opts: {
  length: number;
  width: number;
  thickness: number;
  curveX: number;
  curveZ: number;
  down?: boolean;
}) {
  const { length, width, thickness, curveX, curveZ, down = false } = opts;
  const rings = 14;
  const radial = 16;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    // Taper profile: broad root, fuller mid-blade, sharp clean tip
    const wProfile = i === rings ? 0.004 : width * Math.pow(Math.sin(((1 - t) * Math.PI) / 2), 0.72);
    const dProfile = i === rings ? 0.004 : thickness * Math.pow(Math.sin(((1 - t) * Math.PI) / 2), 0.82);

    const bend = t * t;
    const cx = curveX * bend;
    const cy = (down ? -1 : 1) * t * length;
    const cz = curveZ * bend;

    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      // Lenticular ridge cross-section for sleek anime lock definition
      const lx = cosA * wProfile;
      const lz = sinA * dProfile * (1 + 0.18 * sinA);
      positions.push(cx + lx, cy, cz + lz);
    }
  }

  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial;
      const a = i * radial + j;
      const b = i * radial + jn;
      const c = (i + 1) * radial + j;
      const d = (i + 1) * radial + jn;
      if (down) indices.push(a, b, d, a, d, c);
      else indices.push(a, d, b, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeCoolEyeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.068, 0.02);
  s.lineTo(0.068, 0.008);
  s.quadraticCurveTo(0.072, -0.044, 0.0, -0.05);
  s.quadraticCurveTo(-0.072, -0.044, -0.068, 0.02);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/** Relaxed cozy pullover hoodie torso with sloped shoulders and natural hem drape. */
function makeHoodieTorsoGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.66),
    new THREE.Vector2(0.55, -0.65),
    new THREE.Vector2(0.57, -0.45),
    new THREE.Vector2(0.56, -0.05),
    new THREE.Vector2(0.55, 0.32),
    new THREE.Vector2(0.49, 0.52),
    new THREE.Vector2(0.37, 0.63),
    new THREE.Vector2(0.21, 0.67),
    new THREE.Vector2(0.01, 0.68),
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.scale(1.0, 1.0, 0.72);
  return geo;
}

/** Single-piece curved hoodie sleeve bowing gently at elbow into the kangaroo pocket. */
function makeCurvedSleeveGeometry(side: -1 | 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.4, 1.02, -0.01),
    new THREE.Vector3(side * 0.62, 0.72, 0.02),
    new THREE.Vector3(side * 0.66, 0.44, 0.1),
    new THREE.Vector3(side * 0.48, 0.25, 0.27),
    new THREE.Vector3(side * 0.27, 0.16, 0.34),
  ]);
  const segs = 28;
  const radial = 18;
  const frames = curve.computeFrenetFrames(segs, false);
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    // Taper gently at wrist where sleeve meets cuff/pocket
    const r = 0.165 - t * 0.042 + Math.sin(t * Math.PI) * 0.025;
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      positions.push(
        pt.x + (cosA * N.x + sinA * B.x) * r,
        pt.y + (cosA * N.y + sinA * B.y) * r,
        pt.z + (cosA * N.z + sinA * B.z) * r,
      );
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial;
      const a = i * radial + j;
      const b = i * radial + jn;
      const c = (i + 1) * radial + j;
      const d = (i + 1) * radial + jn;
      indices.push(a, b, d, a, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Tapered stylized kangaroo pocket pouch matching hoodie curvature. */
function makePocketGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.33, -0.13);
  s.lineTo(0.33, -0.13);
  s.quadraticCurveTo(0.34, -0.04, 0.22, 0.13);
  s.lineTo(-0.22, 0.13);
  s.quadraticCurveTo(-0.34, -0.04, -0.33, -0.13);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geo.center();
  return geo;
}

/** Seamless wide-leg baggy trouser leg (continuous from hip to rolled cuff, zero knee seam). */
function makePantLegGeometry() {
  const pts = [
    new THREE.Vector2(0.01, -0.78),
    new THREE.Vector2(0.245, -0.76),
    new THREE.Vector2(0.25, -0.42),
    new THREE.Vector2(0.232, 0.0),
    new THREE.Vector2(0.235, 0.44),
    new THREE.Vector2(0.242, 0.74),
    new THREE.Vector2(0.01, 0.76),
  ];
  return new THREE.LatheGeometry(pts, 32);
}

/** Curved hoodie badge patch hugging the rounded torso surface seamlessly. */
function makeCurvedPatchGeometry(radius: number, height: number, thetaStart: number, thetaLength: number, zScale: number) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 24, 1, true, thetaStart, thetaLength);
  geo.scale(1.0, 1.0, zScale);
  return geo;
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
  const [hovered, setHovered] = useState(false);

  const anim = useRef({ poke: -10, pokeReq: false, nextBlink: 2.0, blink: -10, yaw: 0 });

  const mats = useMemo(() => {
    const gradientMap = makeToonRamp();
    const toon = (color: string, opts: Partial<THREE.MeshToonMaterialParameters> = {}) =>
      new THREE.MeshToonMaterial({ color, gradientMap, ...opts });
    return {
      skin: toon(C.skin),
      hair: toon(C.hair),
      hairBright: toon(C.hairBright),
      hairDeep: toon(C.hairDeep),
      brow: new THREE.MeshBasicMaterial({ color: C.brow }),
      eye: new THREE.MeshBasicMaterial({ color: C.eye }),
      hoodie: toon(C.hoodie),
      hoodieShade: toon(C.hoodieShade),
      pocket: toon(C.pocket),
      pocketSlit: new THREE.MeshBasicMaterial({ color: C.pocketSlit }),
      jeans: toon(C.jeans),
      stitch: new THREE.MeshBasicMaterial({ color: C.jeansStitch }),
      shoeWhite: toon(C.shoeWhite),
      shoeTeal: toon(C.shoeTeal),
      soleDark: toon(C.soleDark),
      outline: new THREE.MeshBasicMaterial({ color: C.outline, side: THREE.BackSide }),
      chest: new THREE.MeshBasicMaterial({
        map: makeChestTexture(),
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
      back: new THREE.MeshBasicMaterial({
        map: makeBackTexture(site.hoodieYears),
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    };
  }, []);

  const geos = useMemo(
    () => ({
      head: makeHeadGeometry(),
      torso: makeHoodieTorsoGeometry(),
      sleeveL: makeCurvedSleeveGeometry(-1),
      sleeveR: makeCurvedSleeveGeometry(1),
      pocket: makePocketGeometry(),
      pantLeg: makePantLegGeometry(),
      chestPatch: makeCurvedPatchGeometry(0.562, 0.38, -0.37, 0.74, 0.73),
      backPatch: makeCurvedPatchGeometry(0.562, 0.42, Math.PI - 0.54, 1.08, 0.73),
      // Asymmetric swept-left hair blades matching the sticker silhouette
      leftLowerWing: makeCurvedHairBlade({ length: 0.56, width: 0.22, thickness: 0.11, curveX: -0.14, curveZ: 0.04 }),
      leftUpperWing: makeCurvedHairBlade({ length: 0.62, width: 0.24, thickness: 0.12, curveX: -0.12, curveZ: 0.04 }),
      crownPeakLeft: makeCurvedHairBlade({ length: 0.52, width: 0.21, thickness: 0.11, curveX: -0.11, curveZ: 0.03 }),
      crownPeakRight: makeCurvedHairBlade({ length: 0.42, width: 0.17, thickness: 0.095, curveX: -0.04, curveZ: 0.02 }),
      rightStepTuft: makeCurvedHairBlade({ length: 0.28, width: 0.13, thickness: 0.08, curveX: -0.03, curveZ: 0.02 }),
      // Sweeping front bangs curving smoothly over forehead
      bangCheekSwoop: makeCurvedHairBlade({ length: 0.64, width: 0.19, thickness: 0.085, curveX: -0.09, curveZ: 0.09, down: true }),
      bangCenterLeft: makeCurvedHairBlade({ length: 0.48, width: 0.17, thickness: 0.08, curveX: -0.06, curveZ: 0.11, down: true }),
      bangCenterRight: makeCurvedHairBlade({ length: 0.4, width: 0.15, thickness: 0.075, curveX: -0.02, curveZ: 0.1, down: true }),
      bangRightEdge: makeCurvedHairBlade({ length: 0.26, width: 0.11, thickness: 0.065, curveX: 0.05, curveZ: 0.08, down: true }),
      backSweep: makeCurvedHairBlade({ length: 0.46, width: 0.22, thickness: 0.1, curveX: -0.05, curveZ: -0.1 }),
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
      head.current.rotation.y = damp(head.current.rotation.y, dx * 0.54 * trackMul, 6, d);
      head.current.rotation.x = damp(head.current.rotation.x, -dy * 0.3, 6, d);
      head.current.rotation.z = damp(head.current.rotation.z, -dx * 0.04 * trackMul + Math.sin(t * 1.1) * 0.012, 4, d);
    }
    if (torso.current) {
      torso.current.rotation.y = damp(torso.current.rotation.y, dx * 0.16 * trackMul, 4, d);
    }

    const px = THREE.MathUtils.clamp(dx * 0.016, -0.018, 0.018);
    const py = THREE.MathUtils.clamp(dy * 0.012, -0.014, 0.014);
    for (const p of [pupilL.current, pupilR.current]) {
      if (!p) continue;
      p.position.x = damp(p.position.x, px, 12, d);
      p.position.y = damp(p.position.y, py, 12, d);
    }

    if (browL.current && browR.current) {
      const lift = hovered ? 0.018 : 0;
      browL.current.position.y = damp(browL.current.position.y, 0.515 + lift, 10, d);
      browR.current.position.y = damp(browR.current.position.y, 0.515 + lift, 10, d);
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
      jump = Math.sin(k * Math.PI) * 0.36;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      spin = e * Math.PI * 2;
    }
    const targetYaw = showBack ? Math.PI : 0;
    a.yaw = damp(a.yaw, targetYaw, 6, d);

    if (root.current) {
      root.current.position.y = Math.sin(t * 1.4) * 0.025 + jump;
      root.current.rotation.y = a.yaw + spin;
      const squash = pt >= 0 && pt < 0.12 ? 1 - Math.sin((pt / 0.12) * Math.PI) * 0.045 : 1;
      root.current.scale.set(2 - squash, squash, 2 - squash);
    }

    // Gentle shoulder wave gesture when clicked
    const waving = pt >= 0 && pt < 2.0;
    if (armR.current) {
      const targetZ = waving ? 0.28 + Math.sin(t * 11) * 0.14 : 0;
      const targetX = waving ? -0.18 : 0;
      armR.current.rotation.z = damp(armR.current.rotation.z, targetZ, waving ? 9 : 6, d);
      armR.current.rotation.x = damp(armR.current.rotation.x, targetX, waving ? 9 : 6, d);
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
      {/* ---------- Cozy Pullover Hoodie & Seamless Curved Sleeves ---------- */}
      <group ref={torso}>
        <group position={[0, 0.56, 0]}>
          <mesh geometry={geos.torso} material={mats.hoodie} />
          <mesh geometry={geos.torso} scale={1.032} material={mats.outline} />

          {/* Official {/} club logo centered cleanly on chest */}
          <mesh position={[0, 0.12, 0.006]} geometry={geos.chestPatch} material={mats.chest} />

          {/* Back legacy print (2K23–2K26) */}
          <mesh position={[0, 0.1, -0.006]} geometry={geos.backPatch} material={mats.back} />

          {/* Ribbed pullover hem band */}
          <mesh position={[0, -0.64, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.02, 0.73, 1.0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.535, 0.072, 14, 38]} />
          </mesh>
          <mesh position={[0, -0.64, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 0.76, 1.03]} material={mats.outline}>
            <torusGeometry args={[0.535, 0.072, 10, 28]} />
          </mesh>
        </group>

        {/* Draped hoodie hood collar framing the throat & inner crew tee */}
        <group position={[0, 1.18, -0.01]}>
          <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} scale={[1.12, 0.94, 1.0]} material={mats.hoodie}>
            <torusGeometry args={[0.315, 0.11, 16, 36]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} scale={[1.15, 0.97, 1.03]} material={mats.outline}>
            <torusGeometry args={[0.315, 0.11, 12, 28]} />
          </mesh>
          <RoundedBox args={[0.54, 0.22, 0.25]} radius={0.1} position={[0, -0.03, -0.22]} rotation={[0.28, 0, 0]} material={mats.hoodieShade} />
          <mesh position={[0, 0.05, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={mats.hoodieShade}>
            <torusGeometry args={[0.17, 0.028, 12, 24]} />
          </mesh>
        </group>

        {/* White hoodie drawstrings flanking the {/} logo cleanly */}
        {[-0.19, 0.19].map((x) => (
          <group key={x} position={[x, 0.87, 0.415]} rotation={[0.06, 0, 0]}>
            <mesh material={mats.hoodie}>
              <capsuleGeometry args={[0.016, 0.42, 6, 12]} />
            </mesh>
            <mesh scale={1.15} material={mats.outline}>
              <capsuleGeometry args={[0.016, 0.42, 6, 10]} />
            </mesh>
            {/* Knotted aglet near bottom */}
            <mesh position={[0, -0.14, 0.01]} material={mats.hoodieShade}>
              <sphereGeometry args={[0.032, 12, 12]} />
            </mesh>
          </group>
        ))}

        {/* Tapered sculpted kangaroo pocket */}
        <group position={[0, 0.14, 0.37]} rotation={[-0.08, 0, 0]}>
          <mesh geometry={geos.pocket} material={mats.pocket} />
          <mesh geometry={geos.pocket} scale={1.035} material={mats.outline} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.275, 0.02, 0.015]} rotation={[0, s * 0.18, s * 0.38]} material={mats.pocketSlit}>
              <capsuleGeometry args={[0.016, 0.18, 6, 10]} />
            </mesh>
          ))}
        </group>

        {/* Seamless curved left & right sleeves */}
        <group>
          <mesh geometry={geos.sleeveL} material={mats.hoodie} />
          <mesh geometry={geos.sleeveL} scale={[1.03, 1.01, 1.03]} material={mats.outline} />
        </group>
        <group ref={armR}>
          <mesh geometry={geos.sleeveR} material={mats.hoodie} />
          <mesh geometry={geos.sleeveR} scale={[1.03, 1.01, 1.03]} material={mats.outline} />
        </group>

        {/* Charcoal-black jeans pelvis */}
        <group position={[0, -0.14, 0]}>
          <RoundedBox args={[0.92, 0.3, 0.54]} radius={0.12} material={mats.jeans} />
          <mesh position={[0, -0.02, 0.272]} material={mats.stitch}>
            <boxGeometry args={[0.014, 0.16, 0.01]} />
          </mesh>
        </group>

        {/* Seamless A-stance wide-leg baggy charcoal-black jeans + chunky sneakers */}
        {[-0.255, 0.255].map((x) => {
          const s = Math.sign(x);
          return (
            <group key={x} position={[x, -0.08, 0]} rotation={[0, 0, s * 0.045]}>
              {/* Single seamless trouser leg (no knee split!) */}
              <group position={[0, -0.78, 0]}>
                <mesh geometry={geos.pantLeg} material={mats.jeans} />
                <mesh geometry={geos.pantLeg} scale={[1.04, 1.01, 1.04]} material={mats.outline} />
              </group>

              {/* Subtle crisp front & outer teal contrast stitch seams */}
              <mesh position={[s * 0.02, -0.82, 0.244]} material={mats.stitch}>
                <boxGeometry args={[0.012, 1.38, 0.01]} />
              </mesh>
              <mesh position={[s * 0.244, -0.82, 0]} material={mats.stitch}>
                <boxGeometry args={[0.012, 1.38, 0.012]} />
              </mesh>

              {/* Folded denim ankle cuff */}
              <mesh position={[0, -1.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.jeans}>
                <torusGeometry args={[0.235, 0.052, 14, 28]} />
              </mesh>
              <mesh position={[0, -1.52, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1.04} material={mats.outline}>
                <torusGeometry args={[0.235, 0.052, 10, 22]} />
              </mesh>

              {/* Bold Chunky Skate Sneakers angled naturally outward */}
              <group position={[s * 0.045, -1.68, 0.11]} rotation={[0, s * -0.22, -s * 0.045]}>
                <RoundedBox args={[0.4, 0.2, 0.66]} radius={0.095} material={mats.shoeWhite} />
                <RoundedBox args={[0.425, 0.225, 0.685]} radius={0.105} material={mats.outline} />
                {/* Teal side panel & padded tongue */}
                <RoundedBox args={[0.412, 0.1, 0.3]} radius={0.04} position={[0, 0.01, -0.09]} material={mats.shoeTeal} />
                <RoundedBox args={[0.23, 0.13, 0.16]} radius={0.05} position={[0, 0.085, 0.03]} rotation={[-0.32, 0, 0]} material={mats.shoeTeal} />
                {/* 3 signature horizontal teal laces */}
                {[0.08, 0.155, 0.23].map((lz) => (
                  <RoundedBox key={lz} args={[0.24, 0.028, 0.036]} radius={0.014} position={[0, 0.1, lz]} material={mats.shoeTeal} />
                ))}
                {/* Clean white midsole + dark teal outsole */}
                <RoundedBox args={[0.415, 0.06, 0.68]} radius={0.03} position={[0, -0.08, 0]} material={mats.shoeWhite} />
                <RoundedBox args={[0.425, 0.045, 0.69]} radius={0.022} position={[0, -0.118, 0]} material={mats.soleDark} />
              </group>
            </group>
          );
        })}
      </group>

      {/* ---------- Character Head & Cohesive Swept-Left Anime Hair ---------- */}
      <group ref={head} position={[0, 1.32, 0]}>
        {/* Neck */}
        <mesh position={[0, 0.08, 0]} material={mats.skin}>
          <cylinderGeometry args={[0.145, 0.16, 0.24, 20]} />
        </mesh>

        {/* Ears with teal inner shadow */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.41, 0.42, -0.01]} rotation={[0, 0, -s * 0.1]}>
            <mesh scale={[0.68, 1.0, 0.48]} material={mats.skin}>
              <sphereGeometry args={[0.098, 20, 20]} />
            </mesh>
            <mesh scale={[0.75, 1.06, 0.54]} material={mats.outline}>
              <sphereGeometry args={[0.098, 16, 16]} />
            </mesh>
            <mesh position={[s * 0.012, 0, 0.03]} scale={[0.42, 0.64, 0.26]} material={mats.hairDeep}>
              <sphereGeometry args={[0.075, 14, 14]} />
            </mesh>
          </group>
        ))}

        {/* Smooth rounded anime face */}
        <mesh position={[0, 0.44, 0.01]} geometry={geos.head} material={mats.skin} />
        <mesh position={[0, 0.44, 0.01]} scale={1.032} geometry={geos.head} material={mats.outline} />

        {/* Full-coverage Hair Cranial Shell (wraps upper forehead down to hairline, ZERO bald spots!) */}
        <group position={[0, 0.52, 0]}>
          {/* Solid upper cranial cap pitched over top & brow-hairline */}
          <mesh position={[-0.01, 0.14, -0.02]} rotation={[-0.24, 0, 0.04]} scale={[1.1, 0.94, 1.05]} material={mats.hair}>
            <sphereGeometry args={[0.435, 44, 44]} />
          </mesh>
          <mesh position={[-0.01, 0.14, -0.02]} rotation={[-0.24, 0, 0.04]} scale={[1.13, 0.97, 1.08]} material={mats.outline}>
            <sphereGeometry args={[0.435, 32, 32]} />
          </mesh>

          {/* Back & nape fullness behind ears */}
          <mesh position={[0, -0.06, -0.14]} scale={[1.04, 0.88, 0.98]} material={mats.hairDeep}>
            <sphereGeometry args={[0.385, 32, 32]} />
          </mesh>

          {/* Signature asymmetric LEFT swept blades (matching the character drawing silhouette) */}
          <mesh position={[-0.2, 0.09, -0.02]} rotation={[0.06, 0.16, 1.24]} geometry={geos.leftLowerWing} material={mats.hairDeep} />
          <mesh position={[-0.2, 0.09, -0.02]} rotation={[0.06, 0.16, 1.24]} scale={1.04} geometry={geos.leftLowerWing} material={mats.outline} />

          <mesh position={[-0.17, 0.22, -0.01]} rotation={[0.1, 0.12, 0.82]} geometry={geos.leftUpperWing} material={mats.hairBright} />
          <mesh position={[-0.17, 0.22, -0.01]} rotation={[0.1, 0.12, 0.82]} scale={1.04} geometry={geos.leftUpperWing} material={mats.outline} />

          {/* Swept-left crown crests */}
          <mesh position={[-0.02, 0.3, 0.01]} rotation={[0.12, 0.04, 0.32]} geometry={geos.crownPeakLeft} material={mats.hair} />
          <mesh position={[-0.02, 0.3, 0.01]} rotation={[0.12, 0.04, 0.32]} scale={1.04} geometry={geos.crownPeakLeft} material={mats.outline} />

          <mesh position={[0.16, 0.28, -0.01]} rotation={[0.08, -0.06, 0.02]} geometry={geos.crownPeakRight} material={mats.hairBright} />
          <mesh position={[0.16, 0.28, -0.01]} rotation={[0.08, -0.06, 0.02]} scale={1.04} geometry={geos.crownPeakRight} material={mats.outline} />

          {/* Sleek close-cropped right temple notch (NO wild right-hand spikes) */}
          <mesh position={[0.32, 0.14, 0.02]} rotation={[0.08, -0.22, -0.78]} geometry={geos.rightStepTuft} material={mats.hairDeep} />

          {/* Back crown volume */}
          <mesh position={[-0.06, 0.22, -0.14]} rotation={[-0.22, 0.05, 0.25]} geometry={geos.backSweep} material={mats.hairDeep} />
          <mesh position={[0.12, 0.18, -0.15]} rotation={[-0.22, -0.08, -0.18]} geometry={geos.backSweep} material={mats.hair} />

          {/* Lush Front Swept Bangs (covering forehead cleanly into iconic V-locks) */}
          <mesh position={[-0.24, 0.26, 0.19]} rotation={[-0.22, 0.28, -0.16]} geometry={geos.bangCheekSwoop} material={mats.hairBright} />
          <mesh position={[-0.24, 0.26, 0.19]} rotation={[-0.22, 0.28, -0.16]} scale={1.035} geometry={geos.bangCheekSwoop} material={mats.outline} />

          <mesh position={[-0.07, 0.3, 0.25]} rotation={[-0.24, 0.08, -0.05]} geometry={geos.bangCenterLeft} material={mats.hair} />
          <mesh position={[-0.07, 0.3, 0.25]} rotation={[-0.24, 0.08, -0.05]} scale={1.035} geometry={geos.bangCenterLeft} material={mats.outline} />

          <mesh position={[0.07, 0.31, 0.25]} rotation={[-0.24, -0.08, 0.08]} geometry={geos.bangCenterRight} material={mats.hairBright} />
          <mesh position={[0.23, 0.26, 0.21]} rotation={[-0.2, -0.24, 0.22]} geometry={geos.bangRightEdge} material={mats.hairDeep} />
        </group>

        {/* Cool angled eyebrows */}
        <mesh ref={browL} position={[-0.135, 0.515, 0.375]} rotation={[0, -0.16, -0.18]} material={mats.brow}>
          <boxGeometry args={[0.13, 0.036, 0.032]} />
        </mesh>
        <mesh ref={browR} position={[0.135, 0.515, 0.375]} rotation={[0, 0.16, 0.18]} material={mats.brow}>
          <boxGeometry args={[0.13, 0.036, 0.032]} />
        </mesh>

        {/* Cool flat-top D-shaped eyes (cursor-tracking + blinking) */}
        {[
          { x: -0.135, side: -1, eye: eyeL, pupil: pupilL },
          { x: 0.135, side: 1, eye: eyeR, pupil: pupilR },
        ].map(({ x, side, eye, pupil }) => (
          <group key={x} ref={eye} position={[x, 0.42, 0.382]} rotation={[0, side * 0.18, 0]}>
            <group ref={pupil} scale={[side, 1, 1]}>
              <mesh geometry={geos.eye} material={mats.eye} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
