"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles, Stars } from "@react-three/drei";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useCssColor } from "@/lib/theme";
import Mascot, { type Pointer } from "../three/Mascot";

/** u = where the ship is along the route (0…1), eased toward target; speed in route-units/s. */
export type VoyageState = { target: number; u: number; speed: number };
/** A site section shown as an island; u = its position along the route (0…1). */
export type Port = { id: string; name: string; line: string; u: number };

const UP = new THREE.Vector3(0, 1, 0);

/** The sea route: a gentle S-curve heading "north" (−z). */
const ROUTE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 20),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(7, 0, -32),
    new THREE.Vector3(-6, 0, -66),
    new THREE.Vector3(6, 0, -100),
    new THREE.Vector3(-4, 0, -134),
    new THREE.Vector3(0, 0, -160),
  ],
  false,
  "catmullrom",
  0.5,
);
/** Where the ship starts and stops on the route. */
const U0 = 0.1;
const U1 = 0.96;
/** Route position of the treasure island. */
const TREASURE_U = 0.95;
const routeU = (p: number) => U0 + (U1 - U0) * p;

/**
 * Wave height at a point. The ocean shader uses the exact same formula, so the ship can
 * float on the waves you see.
 */
const waveH = (x: number, z: number, t: number) =>
  Math.sin(x * 0.35 + t * 1.1) * 0.28 + Math.sin(z * 0.42 - t * 0.9) * 0.22 + Math.sin((x + z) * 0.8 + t * 1.7) * 0.08;

/* ------------------------------------------------------------------- ocean */

const oceanVert = /* glsl */ `
  uniform float uTime;
  varying float vH;
  varying vec3 vWorld;
  float wave(vec2 p, float t) {
    return sin(p.x * 0.35 + t * 1.1) * 0.28 + sin(p.y * 0.42 - t * 0.9) * 0.22 + sin((p.x + p.y) * 0.8 + t * 1.7) * 0.08;
  }
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    float h = wave(w.xz, uTime);
    w.y += h;
    vH = h;
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const oceanFrag = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uFoam;
  uniform vec3 uSky;
  uniform vec3 uFog;
  uniform vec3 uMoonDir;
  varying float vH;
  varying vec3 vWorld;
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (n.y < 0.0) n = -n;
    vec3 v = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 col = mix(uDeep, uShallow, smoothstep(-0.45, 0.5, vH));
    col += uFoam * smoothstep(0.36, 0.56, vH) * 0.5;
    col = mix(col, uSky, fres * 0.55);
    vec3 h = normalize(uMoonDir + v);
    col += vec3(0.85, 0.95, 1.0) * pow(max(dot(n, h), 0.0), 220.0) * 0.35;
    float d = length(cameraPosition.xz - vWorld.xz);
    col = mix(col, uFog, smoothstep(28.0, 100.0, d));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const MOON = new THREE.Vector3(-150, 34, -70);

function Ocean({ follow, bg }: { follow: RefObject<THREE.Group | null>; bg: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(220, 220, 200, 200);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#041824") },
      uShallow: { value: new THREE.Color("#0b5b7e") },
      uFoam: { value: new THREE.Color("#a9eeee") },
      uSky: { value: new THREE.Color("#1c4a66") },
      uFog: { value: new THREE.Color("#121212") },
      uMoonDir: { value: MOON.clone().normalize() },
    }),
    [],
  );

  useFrame((state) => {
    if (mat.current) {
      mat.current.uniforms.uTime.value = state.clock.elapsedTime;
      mat.current.uniforms.uFog.value.set(bg);
    }
    // Keep the (finite) ocean under the ship. Snapping to whole units keeps the waves still.
    if (mesh.current && follow.current) {
      mesh.current.position.x = Math.round(follow.current.position.x);
      mesh.current.position.z = Math.round(follow.current.position.z);
    }
  });

  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={oceanVert} fragmentShader={oceanFrag} />
    </mesh>
  );
}

/* -------------------------------------------------------------------- ship */

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function hullGeometry() {
  // Side profile of the hull (x = along the ship, bow on the left), extruded across its width.
  const s = new THREE.Shape();
  s.moveTo(-2.75, 1.0);
  s.quadraticCurveTo(-2.25, -0.2, -1.2, -0.45);
  s.lineTo(1.6, -0.45);
  s.quadraticCurveTo(2.35, -0.4, 2.45, 0.35);
  s.lineTo(2.5, 1.3);
  s.lineTo(1.35, 1.3);
  s.lineTo(1.35, 0.78);
  s.lineTo(-2.05, 0.78);
  s.lineTo(-2.75, 1.0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 3, curveSegments: 16 });
  g.rotateY(-Math.PI / 2); // profile x → ship z (bow toward −z)
  g.translate(0.75, 0, 0);
  return g;
}

function sailGeometry(w: number, h: number, bulge: number) {
  const g = new THREE.PlaneGeometry(w, h, 14, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const nx = p.getX(i) / (w / 2);
    const ny = p.getY(i) / (h / 2);
    p.setZ(i, -(1 - nx * nx) * (0.85 - 0.15 * ny) * bulge);
  }
  g.computeVertexNormals();
  return g;
}

function Ship({ ship, pointer }: { ship: RefObject<THREE.Group | null>; pointer: RefObject<Pointer> }) {
  const sails = useRef<THREE.Group>(null);
  const flag = useRef<THREE.Mesh>(null);
  const flagBase = useRef<Float32Array | null>(null);

  const mats = useMemo(() => {
    const sailTex = canvasTexture(256, 256, (g) => {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#f3e9d2");
      grad.addColorStop(1, "#dccaa5");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "rgba(120, 90, 50, 0.25)";
      g.lineWidth = 2;
      for (let x = 32; x < 256; x += 48) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, 256);
        g.stroke();
      }
      g.fillStyle = "#0b5b7e";
      g.font = "900 92px Consolas, 'Courier New', monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("</>", 128, 132);
    });
    const flagTex = canvasTexture(160, 100, (g) => {
      g.fillStyle = "#0d0f14";
      g.fillRect(0, 0, 160, 100);
      g.fillStyle = "#f3f5f7";
      g.font = "900 46px Consolas, 'Courier New', monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("</>", 80, 44);
      g.strokeStyle = "#13cdce";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(40, 80);
      g.lineTo(120, 80);
      g.stroke();
    });
    return {
      hull: new THREE.MeshStandardMaterial({ color: "#5b3a22", roughness: 0.75 }),
      trim: new THREE.MeshStandardMaterial({ color: "#2a1a10", roughness: 0.8 }),
      deck: new THREE.MeshStandardMaterial({ color: "#a87b4f", roughness: 0.85 }),
      wood: new THREE.MeshStandardMaterial({ color: "#4a2f1b", roughness: 0.8 }),
      gold: new THREE.MeshStandardMaterial({ color: "#c9a86a", roughness: 0.35, metalness: 0.7 }),
      sail: new THREE.MeshStandardMaterial({ map: sailTex, roughness: 0.9, side: THREE.DoubleSide }),
      flag: new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.9, side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf86").multiplyScalar(2), toneMapped: false }),
      hullGeo: hullGeometry(),
      sailBig: sailGeometry(2.3, 1.5, 0.45),
      sailTop: sailGeometry(1.7, 1.0, 0.35),
      sailAft: sailGeometry(1.6, 1.2, 0.35),
      flagGeo: (() => {
        const g = new THREE.PlaneGeometry(0.95, 0.6, 12, 4);
        g.translate(0.475, 0, 0);
        return g;
      })(),
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Sails breathe with the wind; the flag ripples.
    if (sails.current) sails.current.scale.z = 1 + Math.sin(t * 1.7) * 0.12;
    const f = flag.current;
    if (f) {
      const pos = f.geometry.attributes.position as THREE.BufferAttribute;
      if (!flagBase.current) flagBase.current = new Float32Array(pos.array as Float32Array);
      const base = flagBase.current;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        pos.setZ(i, Math.sin(x * 7 - t * 9) * 0.09 * x);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group ref={ship}>
      <mesh geometry={mats.hullGeo} material={mats.hull} />
      {/* dark band at the waterline + deck planks + rails */}
      <mesh position={[0, 0.2, -0.1]} material={mats.trim}>
        <boxGeometry args={[1.82, 0.12, 4.6]} />
      </mesh>
      <mesh position={[0, 0.81, -0.35]} material={mats.deck}>
        <boxGeometry args={[1.45, 0.05, 3.3]} />
      </mesh>
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 1.02, -0.35]} material={mats.wood}>
          <boxGeometry args={[0.08, 0.08, 3.4]} />
        </mesh>
      ))}
      {/* bowsprit */}
      <mesh position={[0, 1.25, -3.25]} rotation={[-1.25, 0, 0]} material={mats.wood}>
        <cylinderGeometry args={[0.05, 0.08, 1.6, 8]} />
      </mesh>
      {/* masts, crow's nest */}
      <mesh position={[0, 2.85, -0.6]} material={mats.wood}>
        <cylinderGeometry args={[0.08, 0.11, 4.2, 10]} />
      </mesh>
      <mesh position={[0, 4.25, -0.6]} material={mats.wood}>
        <cylinderGeometry args={[0.3, 0.24, 0.28, 14, 1, true]} />
      </mesh>
      <mesh position={[0, 2.85, 1.85]} material={mats.wood}>
        <cylinderGeometry args={[0.07, 0.09, 3.1, 10]} />
      </mesh>
      {/* yards */}
      {[
        [2.95, -0.6, 2.5],
        [4.0, -0.6, 1.9],
        [3.55, 1.85, 1.8],
      ].map(([y, z, w]) => (
        <mesh key={`${y}-${z}`} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]} material={mats.wood}>
          <cylinderGeometry args={[0.035, 0.035, w, 6]} />
        </mesh>
      ))}
      {/* sails */}
      <group ref={sails}>
        <mesh geometry={mats.sailBig} material={mats.sail} position={[0, 2.18, -0.5]} />
        <mesh geometry={mats.sailTop} material={mats.sail} position={[0, 3.45, -0.5]} />
        <mesh geometry={mats.sailAft} material={mats.sail} position={[0, 2.9, 1.95]} />
      </group>
      {/* the club's own Jolly Roger */}
      <mesh ref={flag} geometry={mats.flagGeo} material={mats.flag} position={[0.02, 4.75, -0.6]} />
      {/* helm + lantern */}
      <group position={[0, 1.72, 1.5]}>
        <mesh material={mats.wood}>
          <torusGeometry args={[0.28, 0.035, 8, 24]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]} material={mats.gold}>
            <boxGeometry args={[0.7, 0.03, 0.03]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.55, 1.48]} material={mats.wood}>
        <boxGeometry args={[0.08, 0.5, 0.08]} />
      </mesh>
      <mesh position={[0.7, 1.75, 2.35]} material={mats.lamp}>
        <sphereGeometry args={[0.09, 12, 12]} />
      </mesh>
      <pointLight position={[0.7, 1.9, 2.35]} color="#ffcf86" intensity={9} distance={7} />
      {/* Captain Byte at the helm, turned toward the viewer */}
      <group position={[0, 1.3 + 2.12 * 0.42, 1.95]} rotation={[0, 2.1, 0]} scale={0.42}>
        <Mascot pointer={pointer} />
      </group>
      {/* bow spray + wake */}
      <Sparkles count={18} scale={[1.6, 0.7, 1.2]} position={[0, 0.25, -2.8]} size={3} speed={0.8} color="#cdf6f6" opacity={0.7} />
      <Sparkles count={26} scale={[1.4, 0.4, 3.2]} position={[0, 0.15, 3.6]} size={2.4} speed={0.5} color="#bfeff0" opacity={0.55} />
    </group>
  );
}

/* ----------------------------------------------------------------- islands */

function labelTexture(index: string, title: string) {
  const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim() || "monospace";
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const font = `600 44px ${fam}, monospace`;
  g.font = font;
  const a = `${index}  `;
  const wa = g.measureText(a).width;
  const wb = g.measureText(title).width;
  const pad = 34;
  const w = Math.ceil(wa + wb + pad * 2);
  const h = 84;
  c.width = w;
  c.height = h;
  g.font = font;
  g.fillStyle = "rgba(233, 217, 180, 0.95)";
  g.strokeStyle = "#6b4a24";
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(2, 2, w - 4, h - 4, 14);
  g.fill();
  g.stroke();
  g.textBaseline = "middle";
  g.fillStyle = "#9a3b25";
  g.fillText(a, pad, h / 2 + 2);
  g.fillStyle = "#3b2814";
  g.fillText(title, pad + wa, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, aspect: w / h };
}

function Palm({ position, lean = 0.25, s = 1 }: { position: [number, number, number]; lean?: number; s?: number }) {
  return (
    <group position={position} rotation={[0, 0, lean]} scale={s}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.sin(i * 0.4) * 0.12, 0.45 + i * 0.6, 0]} rotation={[0, 0, -i * 0.06]}>
          <cylinderGeometry args={[0.11 - i * 0.012, 0.13 - i * 0.012, 0.62, 8]} />
          <meshStandardMaterial color="#7a5432" roughness={0.9} />
        </mesh>
      ))}
      <group position={[0.3, 2.75, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} rotation={[0.5 * Math.cos(i), (i / 6) * Math.PI * 2, 1.05]} position={[0, 0, 0]}>
            <coneGeometry args={[0.28, 1.6, 4, 1]} />
            <meshStandardMaterial color={i % 2 ? "#2f6b4f" : "#3d8560"} roughness={0.8} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Island({ position, index, title, treasure = false }: { position: THREE.Vector3; index: string; title: string; treasure?: boolean }) {
  const label = useMemo(() => labelTexture(index, title), [index, title]);
  return (
    <group position={position}>
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[3.4, 4.6, 1.0, 28]} />
        <meshStandardMaterial color="#d8c08e" roughness={0.95} />
      </mesh>
      <mesh position={[0.4, 0.55, -0.3]} scale={[2.5, 1.25, 2.3]}>
        <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2f6b4f" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-2.2, 0.35, 1.4]} rotation={[0.3, 0.6, 0]}>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#59626b" roughness={0.9} flatShading />
      </mesh>
      <Palm position={[-1.2, 0.3, 0.6]} lean={0.3} />
      <Palm position={[1.9, 0.5, 0.8]} lean={-0.35} s={0.8} />
      {treasure && (
        <group position={[0.2, 1.75, 1.2]}>
          <mesh>
            <boxGeometry args={[0.9, 0.5, 0.6]} />
            <meshStandardMaterial color="#6b3f1e" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.3, -0.18]} rotation={[-0.7, 0, 0]}>
            <boxGeometry args={[0.9, 0.08, 0.6]} />
            <meshStandardMaterial color="#7a4a24" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.27, 0.05]}>
            <boxGeometry args={[0.8, 0.06, 0.4]} />
            <meshBasicMaterial color={new THREE.Color("#ffd27a").multiplyScalar(1.6)} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 0.9, 0.4]} color="#ffcf86" intensity={14} distance={8} />
        </group>
      )}
      {/* flagpole + sign */}
      <mesh position={[2.6, 1.6, -0.6]}>
        <cylinderGeometry args={[0.05, 0.05, 3.2, 6]} />
        <meshStandardMaterial color="#c3ccd6" />
      </mesh>
      <mesh position={[3.05, 2.95, -0.6]}>
        <planeGeometry args={[0.9, 0.5]} />
        <meshStandardMaterial color={treasure ? "#c9a86a" : "#13cdce"} side={THREE.DoubleSide} />
      </mesh>
      <sprite position={[0, 3.7, 0]} scale={[0.8 * label.aspect, 0.8, 1]}>
        <spriteMaterial map={label.tex} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

function Islands({ ports }: { ports: Port[] }) {
  const spots = useMemo(() => {
    const at = (u: number, dist: number) => {
      const p = ROUTE.getPointAt(u);
      const t = ROUTE.getTangentAt(u);
      const side = new THREE.Vector3().crossVectors(t, UP).normalize();
      // islands sit on the far side of the ship, away from the camera
      return p.addScaledVector(side, -dist);
    };
    return {
      ports: ports.map((p) => at(p.u, 15)),
      treasure: at(TREASURE_U, 13),
      rocks: [0.18, 0.33, 0.48, 0.64, 0.78, 0.9].map((u, i) => at(u, i % 2 ? 26 : -24)),
    };
  }, [ports]);
  return (
    <group>
      {ports.map((p, i) => (
        <Island key={p.id} position={spots.ports[i]} index={String(i + 1).padStart(2, "0")} title={p.name} />
      ))}
      <Island position={spots.treasure} index="X" title="Treasure" treasure />
      {spots.rocks.map((r, i) => (
        <mesh key={i} position={[r.x, 0.2, r.z]} rotation={[0.2 * i, i, 0.1]} scale={[1.2, 1.6 + (i % 3) * 0.5, 1.1]}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#3f4850" roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Moon() {
  const glow = useMemo(
    () =>
      canvasTexture(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, "rgba(220,240,255,0.55)");
        r.addColorStop(0.35, "rgba(160,210,230,0.18)");
        r.addColorStop(1, "rgba(160,210,230,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
    [],
  );
  return (
    <group position={MOON}>
      <mesh>
        <sphereGeometry args={[6, 32, 32]} />
        <meshBasicMaterial color="#e6eef2" fog={false} />
      </mesh>
      <sprite scale={[60, 60, 1]}>
        <spriteMaterial map={glow} transparent depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

/* ------------------------------------------------------- motion + camera */

function Rig({ voyageRef, ship }: { voyageRef: RefObject<VoyageState>; ship: RefObject<THREE.Group | null> }) {
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tan = useMemo(() => new THREE.Vector3(), []);
  const side = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const lookNow = useRef<THREE.Vector3 | null>(null);

  useFrame((state, dt) => {
    const v = voyageRef.current;
    const s = ship.current;
    const { camera, size } = state;
    if (!v || !s) return;
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    const prev = v.u;
    v.u = THREE.MathUtils.damp(v.u, v.target, 2.4, d);
    v.speed = THREE.MathUtils.damp(v.speed, Math.abs(v.u - prev) / Math.max(d, 1e-4), 3, d);

    const u = THREE.MathUtils.clamp(routeU(v.u), 0, 1);
    ROUTE.getPointAt(u, pos);
    ROUTE.getTangentAt(u, tan);
    side.crossVectors(tan, UP).normalize();

    // Float on the waves: sample the sea at bow, stern and both sides.
    const hb = waveH(pos.x + tan.x * 2.2, pos.z + tan.z * 2.2, t);
    const hs = waveH(pos.x - tan.x * 2.0, pos.z - tan.z * 2.0, t);
    const hp = waveH(pos.x + side.x * 0.9, pos.z + side.z * 0.9, t);
    const hst = waveH(pos.x - side.x * 0.9, pos.z - side.z * 0.9, t);
    s.position.set(pos.x, (hb + hs) * 0.42 + 0.05, pos.z);
    // Lean into turns a little (curvature from the tangent's change).
    const ahead = ROUTE.getTangentAt(Math.min(u + 0.01, 1));
    const turn = tan.x * ahead.z - tan.z * ahead.x;
    s.rotation.set(Math.atan2(hb - hs, 4.2), Math.atan2(-tan.x, -tan.z), Math.atan2(hp - hst, 1.8) * 0.8 + turn * 6, "YXZ");

    // Side-on chase camera, slightly ahead so the ship sails "to the right".
    const narrow = size.width / size.height < 1;
    const dist = narrow ? 22 : 15;
    want.copy(pos).addScaledVector(side, dist).addScaledVector(tan, narrow ? 0.5 : 1.5).setY(narrow ? 5.2 : 4.2);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, want.x, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, want.y, 3, d);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, want.z, 3, d);
    look.copy(pos).addScaledVector(tan, narrow ? 0.4 : 2.4).setY(narrow ? 0.6 : 1.4);
    if (!lookNow.current) lookNow.current = look.clone();
    lookNow.current.lerp(look, 1 - Math.exp(-4 * d));
    camera.lookAt(lookNow.current);
  });
  return null;
}

export default function VoyageScene({
  voyage,
  ports,
  pointer,
  active,
}: {
  voyage: RefObject<VoyageState>;
  ports: Port[];
  pointer: RefObject<Pointer>;
  active: boolean;
}) {
  const ship = useRef<THREE.Group>(null);
  const bg = useCssColor("--color-canvas", "#121212");
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [15, 4.2, 0], fov: 42, near: 0.1, far: 500 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 42, 150]} />
      <hemisphereLight args={["#6f8fae", bg, 0.7]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[MOON.x, MOON.y, MOON.z]} intensity={1.5} color="#d6e4f0" />
      <directionalLight position={[20, 12, 30]} intensity={0.5} color="#13cdce" />
      <Stars radius={200} depth={60} count={2200} factor={5} saturation={0} fade speed={0.5} />
      <Moon />
      <Ocean follow={ship} bg={bg} />
      <Ship ship={ship} pointer={pointer} />
      <Islands ports={ports} />
      <Rig voyageRef={voyage} ship={ship} />
    </Canvas>
  );
}
