/**
 * The TCB Circuit: one racecar driving one continuous telemetry line across the showcase.
 * Each section of the site is a sector checkpoint ("stop"). This file holds the stops
 * and pure route geometry so the racecar, sector gates, track line, and telemetry pill stay in sync.
 */

export type Lane = "left" | "right" | "center";

export type Stop = {
  /** id of the section element the sector checkpoint belongs to */
  id: string;
  name: string;
  /** short label for compact navigation */
  short: string;
  /** which margin lane the circuit runs in alongside this section */
  lane: Lane;
};

export const STOPS: Stop[] = [
  { id: "top", name: "Starting Grid", short: "Grid", lane: "left" },
  { id: "about", name: "Club Telemetry", short: "About", lane: "left" },
  { id: "domains", name: "Tech Sectors", short: "Domains", lane: "right" },
  { id: "events", name: "Events Grand Prix", short: "Events", lane: "left" },
  { id: "history", name: "Archive Pitwall", short: "History", lane: "right" },
  { id: "leaderboard", name: "Champions Podium", short: "Leaderboard", lane: "left" },
  { id: "team", name: "The Crew", short: "Crew", lane: "right" },
  { id: "finish", name: "Checkered Flag", short: "Finish", lane: "center" },
];

/** Viewport width from which the page margins are wide enough for the full circuit lane. */
export const ROUTE_MIN_WIDTH = 1340;
/** Distance of the margin lanes from the viewport edge, px. */
export const LANE_INSET = 36;
/** Where on screen the racecar rides, as a fraction of the viewport height. */
export const CAR_LINE = 0.55;

/** Measured layout of one stop's section, in document coordinates (px). */
export type StopBox = { top: number; bottom: number; padTop: number; padBottom: number };

export type SectorPoint = { x: number; y: number };

export type Route = {
  /** polyline points of the route */
  xs: Float64Array;
  ys: Float64Array;
  /** cumulative length along the polyline at each point */
  len: Float64Array;
  total: number;
  sectors: SectorPoint[];
  /** SVG path data for the whole route */
  d: string;
  startY: number;
  endY: number;
};

const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * Build the circuit route from measured sections.
 * Runs straight down a margin lane next to each section and executes smooth S-curve
 * chicanes in the open gaps between sections so it never crosses content.
 */
export function buildRoute(boxes: StopBox[], width: number): Route {
  const laneX = (l: Lane) => (l === "left" ? LANE_INSET : l === "right" ? width - LANE_INSET : width / 2);
  const last = STOPS.length - 1;

  const sectors: SectorPoint[] = STOPS.map((s, i) => {
    const b = boxes[i];
    if (i === 0) return { x: laneX(s.lane), y: b.bottom - 120 };
    if (i === last) return { x: laneX(s.lane), y: b.bottom + 64 };
    return { x: laneX(s.lane), y: b.top + Math.max(b.padTop, 40) + 14 };
  });

  const xs: number[] = [sectors[0].x];
  const ys: number[] = [sectors[0].y];
  const push = (x: number, y: number) => {
    if (y <= ys[ys.length - 1] + 0.5) return;
    xs.push(x);
    ys.push(y);
  };

  for (let i = 1; i <= last; i++) {
    const from = laneX(STOPS[i - 1].lane);
    const to = laneX(STOPS[i].lane);
    if (from === to) {
      push(to, sectors[i].y);
      continue;
    }
    const prev = boxes[i - 1];
    const cur = boxes[i];
    let c0: number;
    let c1: number;
    if (i === last) {
      c0 = cur.bottom + 8;
      c1 = sectors[i].y;
    } else {
      c0 = prev.bottom - prev.padBottom * 0.7;
      c1 = cur.top + cur.padTop * 0.55;
      if (c1 - c0 < 60) c1 = c0 + 60;
    }
    push(from, c0);
    const steps = 56;
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      push(from + (to - from) * smootherstep(t), c0 + (c1 - c0) * t);
    }
    push(to, sectors[i].y);
  }

  const n = xs.length;
  const len = new Float64Array(n);
  for (let k = 1; k < n; k++) len[k] = len[k - 1] + Math.hypot(xs[k] - xs[k - 1], ys[k] - ys[k - 1]);

  let d = `M${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`;
  for (let k = 1; k < n; k++) d += `L${xs[k].toFixed(1)} ${ys[k].toFixed(1)}`;

  return {
    xs: Float64Array.from(xs),
    ys: Float64Array.from(ys),
    len,
    total: len[n - 1] ?? 0,
    sectors,
    d,
    startY: ys[0],
    endY: ys[n - 1],
  };
}

function bracket(arr: Float64Array, v: number) {
  let lo = 0;
  let hi = arr.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] <= v) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function lengthAtY(r: Route, y: number) {
  if (y <= r.startY) return 0;
  if (y >= r.endY) return r.total;
  const k = bracket(r.ys, y);
  const t = (y - r.ys[k]) / Math.max(r.ys[k + 1] - r.ys[k], 1e-6);
  return r.len[k] + (r.len[k + 1] - r.len[k]) * t;
}

export function pointAt(r: Route, s: number) {
  const n = r.xs.length;
  if (n < 2) return { x: r.xs[0] ?? 0, y: r.ys[0] ?? 0, angle: Math.PI / 2 };
  const v = Math.min(Math.max(s, 0), r.total);
  const k = Math.min(bracket(r.len, v), n - 2);
  const seg = Math.max(r.len[k + 1] - r.len[k], 1e-6);
  const t = (v - r.len[k]) / seg;
  const dx = r.xs[k + 1] - r.xs[k];
  const dy = r.ys[k + 1] - r.ys[k];
  return { x: r.xs[k] + dx * t, y: r.ys[k] + dy * t, angle: Math.atan2(dy, dx) };
}

export function activeStop(sectorYs: number[], readingY: number) {
  let idx = 0;
  for (let i = 0; i < sectorYs.length; i++) if (sectorYs[i] <= readingY + 4) idx = i;
  return idx;
}
