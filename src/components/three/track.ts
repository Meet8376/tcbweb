import * as THREE from "three";

export const TRACK_WIDTH = 3.8;

/** Hand-drawn circuit (x, z). Closed loop, no self-intersections. */
const RAW: [number, number][] = [
  [0, 0], [16, -2], [28, -10], [31, -24], [21, -35], [7, -33], [1, -23],
  [-9, -16], [-21, -22], [-32, -15], [-35, 0], [-25, 11], [-11, 11],
];

export function makeCurve() {
  return new THREE.CatmullRomCurve3(
    RAW.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    "centripetal",
    0.5,
  );
}

const UP = new THREE.Vector3(0, 1, 0);

/** Point, tangent and left-normal (in the ground plane) at u ∈ [0,1). */
export function frameAt(curve: THREE.Curve<THREE.Vector3>, u: number) {
  const uu = ((u % 1) + 1) % 1;
  const p = curve.getPointAt(uu);
  const t = curve.getTangentAt(uu).setY(0).normalize();
  const n = new THREE.Vector3().crossVectors(UP, t).normalize();
  return { p, t, n };
}

/** A flat strip following the curve; `offset` shifts it sideways. */
export function ribbon(
  curve: THREE.Curve<THREE.Vector3>,
  { width, segments = 800, offset = 0, y = 0 }: { width: number; segments?: number; offset?: number; y?: number },
) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const len = curve.getLength();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const { p, n } = frameAt(curve, u);
    const a = p.clone().addScaledVector(n, offset + width / 2);
    const b = p.clone().addScaledVector(n, offset - width / 2);
    pos.push(a.x, y, a.z, b.x, y, b.z);
    const v = (u * len) / width;
    uv.push(0, v, 1, v);
    if (i < segments) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A closed curve parallel to the track (for neon edge tubes). */
export function offsetCurve(curve: THREE.Curve<THREE.Vector3>, offset: number, y = 0, samples = 360) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < samples; i++) {
    const { p, n } = frameAt(curve, i / samples);
    pts.push(p.addScaledVector(n, offset).setY(y));
  }
  return new THREE.CatmullRomCurve3(pts, true, "centripetal");
}

export function trackBounds(curve: THREE.Curve<THREE.Vector3>, pad = 4) {
  const box = new THREE.Box3();
  for (let i = 0; i < 200; i++) box.expandByPoint(curve.getPointAt(i / 200));
  return { minX: box.min.x - pad, maxX: box.max.x + pad, minZ: box.min.z - pad, maxZ: box.max.z + pad };
}

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
