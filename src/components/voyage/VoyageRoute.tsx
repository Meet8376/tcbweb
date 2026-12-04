"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scroll";
import {
  CAR_LINE,
  ROUTE_MIN_WIDTH,
  STOPS,
  activeStop,
  buildRoute,
  lengthAtY,
  pointAt,
  type Route,
  type StopBox,
} from "@/lib/voyage";
import IslandNavigation from "./IslandNavigation";
import RacecarSprite from "./RacecarSprite";

/** Racecar sprite scale along the track margin: viewBox is 130 × 60 with car center at (86, 30). */
const CAR_SCALE = 0.78;

/** One sector checkpoint gate along the margin circuit. */
function SectorGate({
  index,
  name,
  side,
  onClick,
  setRef,
}: {
  index: number;
  name: string;
  side: "left" | "right" | "center";
  onClick: () => void;
  setRef: (el: HTMLButtonElement | null) => void;
}) {
  const labelSide =
    side === "left"
      ? "left-full top-1/2 ml-1.5 -translate-y-1/2"
      : side === "right"
        ? "right-full top-1/2 mr-1.5 -translate-y-1/2"
        : "left-1/2 top-full mt-1.5 -translate-x-1/2";

  return (
    <button
      ref={setRef}
      type="button"
      tabIndex={-1}
      onClick={onClick}
      data-state="ahead"
      className="sector-gate group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-1"
      aria-label={`Drive to ${name}`}
    >
      <svg viewBox="0 0 72 56" className="h-12 w-[62px] overflow-visible" aria-hidden>
        <ellipse cx="36" cy="40" rx="28" ry="9" className="sector-gate-glow fill-accent/25" />
        {/* hexagonal telemetry pit pad */}
        <path d="M12 34 L22 25 H50 L60 34 L50 43 H22 Z" className="fill-raised stroke-accent/70" strokeWidth="1" />
        <path d="M12 34 V38 L22 47 H50 L60 38 V34 L50 43 H22 Z" className="fill-surface stroke-accent/35" strokeWidth="0.8" />
        {/* checkered apex markers */}
        <rect x="24" y="32" width="4" height="4" className="fill-ink/80" />
        <rect x="28" y="36" width="4" height="4" className="fill-ink/80" />
        <rect x="44" y="32" width="4" height="4" className="fill-accent/70" />
        {/* telemetry pylon + pulsing light */}
        <path d="M34 32 L35 15 H37 L38 32 Z" className="fill-surface stroke-ink/40" strokeWidth="0.8" />
        <circle cx="36" cy="12" r="7" className="sector-beacon-halo fill-highlight/25" />
        <circle cx="36" cy="12" r="3.2" className="sector-beacon fill-highlight" />
      </svg>
      <span className="pointer-events-none absolute left-1/2 top-[64%] -translate-x-1/2 font-mono text-[9px] font-semibold text-ink/75">
        {String(index).padStart(2, "0")}
      </span>
      <span
        className={`glass pointer-events-none absolute whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${labelSide}`}
      >
        {name}
      </span>
    </button>
  );
}

/**
 * The TCB Circuit controller. Reads scroll position to drive the margin racecar,
 * illuminated telemetry line, sector beacons, and bottom sector switcher.
 */
export default function VoyageRoute() {
  const [route, setRoute] = useState<Route | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [wide, setWide] = useState(false);
  const [active, setActive] = useState(0);
  const [showNav, setShowNav] = useState(false);

  const routeRef = useRef<Route | null>(null);
  const sectorYs = useRef<number[]>([]);
  const sectorEls = useRef<(HTMLButtonElement | null)[]>([]);
  const car = useRef<HTMLDivElement>(null);
  const revealOuter = useRef<HTMLDivElement>(null);
  const revealInner = useRef<HTMLDivElement>(null);
  const railCar = useRef<HTMLDivElement>(null);
  const railFill = useRef<HTMLDivElement>(null);
  const pillFill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${ROUTE_MIN_WIDTH}px)`);
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const sy = window.scrollY;
        let prev: StopBox = { top: 0, bottom: 0, padTop: 0, padBottom: 0 };
        const boxes = STOPS.map((s) => {
          const el = document.getElementById(s.id);
          if (!el) return prev;
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          prev = {
            top: r.top + sy,
            bottom: r.bottom + sy,
            padTop: parseFloat(cs.paddingTop) || 0,
            padBottom: parseFloat(cs.paddingBottom) || 0,
          };
          return prev;
        });
        const w = document.documentElement.clientWidth;
        const r = buildRoute(boxes, w);
        routeRef.current = r;
        sectorYs.current = r.sectors.map((i) => i.y);
        setRoute(r);
        setSize({ w, h: Math.ceil(r.endY + 120) });
        setWide(mq.matches);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    mq.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let s = -1;
    let dir = 1;
    let angle = Math.PI / 2;
    let lastReveal = -1;
    let lastActive = -1;
    let lastShow = false;
    let lastRacing = false;
    const states: string[] = [];

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const vh = window.innerHeight;
      const sy = window.scrollY;
      const reading = sy + vh * CAR_LINE;
      const ys = sectorYs.current;

      if (ys.length) {
        const idx = activeStop(ys, reading);
        if (idx !== lastActive) {
          lastActive = idx;
          setActive(idx);
        }
        const n = ys.length;
        let f = 0;
        if (reading >= ys[n - 1]) f = 1;
        else if (reading > ys[0]) {
          const span = Math.max(ys[idx + 1] - ys[idx], 1);
          f = (idx + Math.min(1, Math.max(0, (reading - ys[idx]) / span))) / (n - 1);
        }
        if (railCar.current) railCar.current.style.top = `${(f * 100).toFixed(2)}%`;
        if (railFill.current) railFill.current.style.transform = `scaleY(${f.toFixed(4)})`;
        if (pillFill.current) pillFill.current.style.transform = `scaleX(${f.toFixed(4)})`;
      }

      const ev = document.getElementById("events")?.getBoundingClientRect();
      const covered = ev ? ev.top < vh * 0.5 && ev.bottom > vh * 0.5 : false;
      const show = sy > vh * 0.5 && !covered && !document.getElementById("tcb-loader");
      if (show !== lastShow) {
        lastShow = show;
        setShowNav(show);
      }

      // Inside the 3D Events Grand Prix the full-screen 3D racer takes over, so the 2D margin racer enters pit lane
      const racing = ev ? ev.top < vh * 0.35 && ev.bottom > vh * 0.65 : false;
      if (racing !== lastRacing) {
        lastRacing = racing;
        const o = racing ? "0" : "1";
        if (car.current) car.current.style.opacity = o;
        if (railCar.current) railCar.current.style.opacity = o;
      }

      const r = routeRef.current;
      const c = car.current;
      if (r && c) {
        const target = lengthAtY(r, reading);
        if (s < 0) s = target;
        const diff = target - s;
        if (Math.abs(diff) > 0.5) dir = diff > 0 ? 1 : -1;
        s += reduce ? diff : diff * (1 - Math.exp(-dt * 6));
        const p = pointAt(r, s);
        const heading = p.angle + (dir < 0 ? Math.PI : 0);
        let da = heading - angle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        angle += reduce ? da : da * (1 - Math.exp(-dt * 9));
        // Subtle road vibration only when moving
        const speedJitter = reduce || Math.abs(diff) < 1 ? 0 : Math.sin(now / 70) * 0.6;
        c.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + speedJitter).toFixed(1)}px, 0) rotate(${angle.toFixed(4)}rad)`;

        if (Math.abs(p.y - lastReveal) > 0.5 && revealOuter.current && revealInner.current) {
          lastReveal = p.y;
          const h = revealOuter.current.offsetHeight;
          revealOuter.current.style.transform = `translate3d(0, ${(p.y - h).toFixed(1)}px, 0)`;
          revealInner.current.style.transform = `translate3d(0, ${(h - p.y).toFixed(1)}px, 0)`;
        }

        for (let i = 0; i < r.sectors.length; i++) {
          const el = sectorEls.current[i];
          if (!el) continue;
          const dy = r.sectors[i].y - p.y;
          const st = dy <= 24 ? "reached" : dy < vh * 0.7 ? "near" : "ahead";
          if (states[i] !== st) {
            states[i] = st;
            el.dataset.state = st;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const jump = useCallback((i: number) => scrollToId(STOPS[i].id), []);

  return (
    <>
      {route && wide && (
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-[5] w-full overflow-hidden"
          style={{ height: size.h }}
        >
          {/* asphalt track lane + dashed racing line */}
          <svg className="absolute left-0 top-0" width={size.w} height={size.h} aria-hidden>
            <path d={route.d} fill="none" className="stroke-white/[0.04]" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
            <path d={route.d} fill="none" className="stroke-accent/25" strokeWidth={1.6} strokeDasharray="3 9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {/* driven telemetry trace revealed behind the racecar */}
          <div ref={revealOuter} className="absolute left-0 top-0 w-full overflow-hidden will-change-transform" style={{ height: size.h }}>
            <div ref={revealInner} className="absolute left-0 top-0 w-full will-change-transform" style={{ height: size.h }}>
              <svg className="absolute left-0 top-0" width={size.w} height={size.h} aria-hidden>
                <path d={route.d} fill="none" className="stroke-accent/20" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                <path d={route.d} fill="none" className="stroke-accent" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {route.sectors.map((sec, i) => (
            <div key={STOPS[i].id} className="absolute" style={{ left: sec.x, top: sec.y }}>
              <SectorGate
                index={i + 1}
                name={STOPS[i].name}
                side={STOPS[i].lane}
                onClick={() => jump(i)}
                setRef={(el) => {
                  sectorEls.current[i] = el;
                }}
              />
            </div>
          ))}

          {/* top-down TCB racecar (origin at car center 86,30) */}
          <div ref={car} className="absolute left-0 top-0 transition-opacity duration-500 will-change-transform" style={{ transform: "translate3d(-300px, -300px, 0)" }}>
            <div
              className="absolute drop-shadow-[0_6px_12px_rgb(0_0_0/0.6)]"
              style={{ left: -86 * CAR_SCALE, top: -30 * CAR_SCALE, width: 130 * CAR_SCALE, height: 60 * CAR_SCALE }}
            >
              <RacecarSprite className="h-full w-full" />
            </div>
          </div>
        </div>
      )}

      <IslandNavigation
        active={active}
        show={showNav}
        wide={wide}
        onJump={jump}
        railCar={railCar}
        railFill={railFill}
        pillFill={pillFill}
      />
    </>
  );
}
