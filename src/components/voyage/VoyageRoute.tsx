"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scroll";
import {
  ROUTE_MIN_WIDTH,
  SHIP_LINE,
  STOPS,
  activeStop,
  buildRoute,
  lengthAtY,
  pointAt,
  type Route,
  type StopBox,
} from "@/lib/voyage";
import IslandNavigation from "./IslandNavigation";
import PirateShip from "./PirateShip";

/** Ship sprite on the route: the viewBox is 122 × 60 with the ship's centre at (82, 30). */
const SHIP_SCALE = 0.76;

/** One island of the route: a small floating platform with a beacon that lights up as the ship approaches. */
function DigitalIsland({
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
      ? "left-full top-1/2 ml-1 -translate-y-1/2"
      : side === "right"
        ? "right-full top-1/2 mr-1 -translate-y-1/2"
        : "left-1/2 top-full mt-1 -translate-x-1/2";
  return (
    <button
      ref={setRef}
      type="button"
      tabIndex={-1}
      onClick={onClick}
      data-state="ahead"
      className="voyage-island group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-1"
      aria-label={`Sail to ${name}`}
    >
      <svg viewBox="0 0 72 56" className="h-12 w-[62px] overflow-visible" aria-hidden>
        <ellipse cx="36" cy="40" rx="30" ry="10" className="voyage-island-glow fill-accent/25" />
        {/* platform side + top */}
        <path d="M10 33 L10 38 Q36 50 62 38 L62 33 Z" className="fill-surface stroke-accent/40" strokeWidth="0.8" />
        <ellipse cx="36" cy="33" rx="26" ry="8.5" className="fill-raised stroke-accent/70" strokeWidth="1" />
        {/* circuit traces on the deck */}
        <path d="M18 33 H28 L31 30 H40 M44 35 H54" className="fill-none stroke-accent/40" strokeWidth="0.8" />
        <circle cx="18" cy="33" r="1" className="fill-accent/70" />
        <circle cx="54" cy="35" r="1" className="fill-accent/70" />
        {/* beacon tower */}
        <path d="M33 31 L34.5 14 H37.5 L39 31 Z" className="fill-surface stroke-ink/40" strokeWidth="0.8" />
        <circle cx="36" cy="12" r="7" className="voyage-beacon-halo fill-highlight/25" />
        <circle cx="36" cy="12" r="3.2" className="voyage-beacon fill-highlight" />
      </svg>
      <span className="pointer-events-none absolute left-1/2 top-[64%] -translate-x-1/2 font-mono text-[9px] font-semibold text-ink/70">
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
 * The voyage controller. One loop reads the scroll position and drives everything that
 * depends on it: the ship on the route (wide screens), the lit part of the route, the island
 * beacons, the compact island navigation and the vertical rail used on smaller screens. One
 * route, one ship, one source of progress.
 */
export default function VoyageRoute() {
  const [route, setRoute] = useState<Route | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [wide, setWide] = useState(false);
  const [active, setActive] = useState(0);
  const [showNav, setShowNav] = useState(false);

  const routeRef = useRef<Route | null>(null);
  const islandYs = useRef<number[]>([]);
  const islandEls = useRef<(HTMLButtonElement | null)[]>([]);
  const ship = useRef<HTMLDivElement>(null);
  const revealOuter = useRef<HTMLDivElement>(null);
  const revealInner = useRef<HTMLDivElement>(null);
  const railShip = useRef<HTMLDivElement>(null);
  const railFill = useRef<HTMLDivElement>(null);
  const pillFill = useRef<HTMLSpanElement>(null);

  // Measure the sections and rebuild the route whenever the layout changes.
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
        islandYs.current = r.islands.map((i) => i.y);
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

  // The single animation loop.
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
      const reading = sy + vh * SHIP_LINE;
      const ys = islandYs.current;

      // Which island we're at, and progress between islands (for the rail and the pill).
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
        if (railShip.current) railShip.current.style.top = `${(f * 100).toFixed(2)}%`;
        if (railFill.current) railFill.current.style.transform = `scaleY(${f.toFixed(4)})`;
        if (pillFill.current) pillFill.current.style.transform = `scaleX(${f.toFixed(4)})`;
      }

      // Show the compact navigation once past the hero, but not over the Events Grand Prix HUD.
      const ev = document.getElementById("events")?.getBoundingClientRect();
      const covered = ev ? ev.top < vh * 0.5 && ev.bottom > vh * 0.5 : false;
      const show = sy > vh * 0.5 && !covered && !document.getElementById("tcb-loader");
      if (show !== lastShow) {
        lastShow = show;
        setShowNav(show);
      }
      // In the Events Grand Prix Byte drives the race car, so the ship docks out of sight
      // until the lap is over (one Byte vehicle on screen at a time).
      const racing = ev ? ev.top < vh * 0.35 && ev.bottom > vh * 0.65 : false;
      if (racing !== lastRacing) {
        lastRacing = racing;
        const o = racing ? "0" : "1";
        if (ship.current) ship.current.style.opacity = o;
        if (railShip.current) railShip.current.style.opacity = o;
      }

      // The ship on the route.
      const r = routeRef.current;
      const sh = ship.current;
      if (r && sh) {
        const target = lengthAtY(r, reading);
        if (s < 0) s = target;
        const diff = target - s;
        if (Math.abs(diff) > 0.5) dir = diff > 0 ? 1 : -1;
        s += reduce ? diff : diff * (1 - Math.exp(-dt * 5));
        const p = pointAt(r, s);
        const heading = p.angle + (dir < 0 ? Math.PI : 0);
        let da = heading - angle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        angle += reduce ? da : da * (1 - Math.exp(-dt * 7));
        const bob = reduce ? 0 : Math.sin(now / 520) * 1.5;
        const roll = reduce ? 0 : Math.sin(now / 760) * 0.035;
        sh.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + bob).toFixed(1)}px, 0) rotate(${(angle + roll).toFixed(4)}rad)`;

        // Light the route up to the ship (two counter-moving transforms; no repaint of the line).
        if (Math.abs(p.y - lastReveal) > 0.5 && revealOuter.current && revealInner.current) {
          lastReveal = p.y;
          const h = revealOuter.current.offsetHeight;
          revealOuter.current.style.transform = `translate3d(0, ${(p.y - h).toFixed(1)}px, 0)`;
          revealInner.current.style.transform = `translate3d(0, ${(h - p.y).toFixed(1)}px, 0)`;
        }

        // Island beacons: dim ahead, glowing as the ship approaches, lit once reached.
        for (let i = 0; i < r.islands.length; i++) {
          const el = islandEls.current[i];
          if (!el) continue;
          const dy = r.islands[i].y - p.y;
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
          {/* the whole route, faint and dotted */}
          <svg className="absolute left-0 top-0" width={size.w} height={size.h} aria-hidden>
            <path d={route.d} fill="none" className="stroke-accent/[0.07]" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            <path d={route.d} fill="none" className="stroke-accent/30" strokeWidth={1.6} strokeDasharray="1.5 9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {/* the sailed part, solid; revealed up to the ship */}
          <div ref={revealOuter} className="absolute left-0 top-0 w-full overflow-hidden will-change-transform" style={{ height: size.h }}>
            <div ref={revealInner} className="absolute left-0 top-0 w-full will-change-transform" style={{ height: size.h }}>
              <svg className="absolute left-0 top-0" width={size.w} height={size.h} aria-hidden>
                <path d={route.d} fill="none" className="stroke-accent/20" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                <path d={route.d} fill="none" className="stroke-accent" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {route.islands.map((isl, i) => (
            <div key={STOPS[i].id} className="absolute" style={{ left: isl.x, top: isl.y }}>
              <DigitalIsland
                index={i + 1}
                name={STOPS[i].name}
                side={STOPS[i].lane}
                onClick={() => jump(i)}
                setRef={(el) => {
                  islandEls.current[i] = el;
                }}
              />
            </div>
          ))}

          {/* the ship (its origin is the hull's centre, so rotation follows the route) */}
          <div ref={ship} className="absolute left-0 top-0 transition-opacity duration-500 will-change-transform" style={{ transform: "translate3d(-300px, -300px, 0)" }}>
            <div
              className="absolute drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)]"
              style={{ left: -82 * SHIP_SCALE, top: -30 * SHIP_SCALE, width: 122 * SHIP_SCALE, height: 60 * SHIP_SCALE }}
            >
              <PirateShip className="h-full w-full" />
            </div>
          </div>
        </div>
      )}

      <IslandNavigation
        active={active}
        show={showNav}
        wide={wide}
        onJump={jump}
        railShip={railShip}
        railFill={railFill}
        pillFill={pillFill}
      />
    </>
  );
}
