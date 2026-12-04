"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scroll";

/** Sections drawn as islands on the map, in page order. */
const STOPS = [
  { id: "top", label: "Start" },
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "history", label: "History" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "team", label: "Crew" },
];

/** The dashed sea route across the map (viewBox 1000 × 68). */
const routeY = (f: number) => 34 + Math.sin(f * Math.PI * 6) * 7;
const ROUTE_D = Array.from({ length: 101 }, (_, i) => {
  const f = i / 100;
  return `${i ? "L" : "M"}${(f * 1000).toFixed(1)} ${routeY(f).toFixed(2)}`;
}).join(" ");

/** Sections that bring their own progress bar, so the map steps aside for them. */
const OWN_HUD = ["voyage", "events"];

function scrollToEnd() {
  const end = document.documentElement.scrollHeight;
  if (window.tcbLenis) window.tcbLenis.scrollTo(end);
  else window.scrollTo({ top: end, behavior: "smooth" });
}

/**
 * A parchment treasure map pinned to the bottom of the screen: a little ship sails along it
 * as you scroll the page, and each island jumps to its section.
 */
export default function VoyageMap() {
  const [show, setShow] = useState(false);
  const [stops, setStops] = useState<number[]>([]);
  const [here, setHere] = useState(0);
  const stopsRef = useRef<number[]>([]);
  const ship = useRef<HTMLDivElement>(null);
  const visited = useRef<SVGRectElement>(null);

  // Where each section starts, as a fraction of the page's scroll range.
  useEffect(() => {
    const measure = () => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const next = STOPS.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return 0;
        return Math.min(0.97, Math.max(0, (el.getBoundingClientRect().top + window.scrollY) / range));
      });
      stopsRef.current = next;
      setStops(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Sail: ease the ship toward the scroll position, and decide when the map should show.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let p = 0;
    let lastShow = false;
    let lastHere = -1;
    const loop = (now: number) => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(1, Math.max(0, window.scrollY / range));
      p += (target - p) * (reduce ? 1 : 0.12);

      const mid = window.innerHeight / 2;
      const covered = OWN_HUD.some((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r ? r.top < mid && r.bottom > mid : false;
      });
      const want = window.scrollY > window.innerHeight * 0.6 && !document.getElementById("tcb-loader") && !covered;
      if (want !== lastShow) {
        lastShow = want;
        setShow(want);
      }

      const s = ship.current;
      if (s) {
        const slope = routeY(Math.min(1, p + 0.004)) - routeY(Math.max(0, p - 0.004));
        const tilt = slope * 2.5 + (reduce ? 0 : Math.sin(now / 600) * 4);
        const bob = reduce ? 0 : Math.sin(now / 420) * 1.6;
        s.style.left = `${p * 100}%`;
        s.style.top = `${(routeY(p) / 68) * 100}%`;
        s.style.transform = `translate(-50%, -78%) translateY(${bob.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`;
      }
      visited.current?.setAttribute("width", String(p * 1000));

      let idx = 0;
      stopsRef.current.forEach((at, i) => {
        if (p >= at - 0.005) idx = i;
      });
      if (idx !== lastHere) {
        lastHere = idx;
        setHere(idx);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.nav
          key="map"
          aria-label="Page map"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-3 left-0 right-0 z-40 mx-auto h-[64px] sm:bottom-4 sm:h-[74px]"
          style={{ width: "min(94vw, 760px)" }}
        >
          {/* the parchment unrolls from the middle */}
          <motion.div
            initial={{ clipPath: "inset(0% 50% 0% 50%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 50% 0% 50%)" }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 left-2 right-2 overflow-hidden rounded-[6px] shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7)]"
            style={{
              background:
                "radial-gradient(120% 140% at 50% 50%, transparent 55%, rgb(120 80 30 / 0.35)), radial-gradient(40% 60% at 22% 30%, rgb(255 250 230 / 0.35), transparent 70%), linear-gradient(180deg, #ecdcb5, #dcc394 60%, #cfb27c)",
            }}
          >
            {/* faint grid of a sea chart */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(rgb(110 75 35 / 0.18) 1px, transparent 1px), linear-gradient(90deg, rgb(110 75 35 / 0.18) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            />
            <div className="absolute inset-x-7 inset-y-0 sm:inset-x-10">
              <svg viewBox="0 0 1000 68" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  <clipPath id="map-visited">
                    <rect ref={visited} x="0" y="0" width="0" height="68" />
                  </clipPath>
                </defs>
                <path d={ROUTE_D} fill="none" stroke="#7a5a32" strokeWidth={2} strokeDasharray="7 7" vectorEffect="non-scaling-stroke" opacity={0.7} />
                <path d={ROUTE_D} fill="none" stroke="#9a3b25" strokeWidth={2.4} vectorEffect="non-scaling-stroke" clipPath="url(#map-visited)" />
              </svg>

              {stops.map((at, i) => {
                const s = STOPS[i];
                const reached = i <= here;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToId(s.id)}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 p-1.5"
                    style={{ left: `${at * 100}%`, top: `${(routeY(at) / 68) * 100}%` }}
                    aria-label={`Sail to ${s.label}`}
                    title={s.label}
                  >
                    <svg viewBox="0 0 20 14" className="h-3.5 w-5 transition-transform duration-200 group-hover:scale-125" aria-hidden>
                      <ellipse cx="10" cy="10" rx="9" ry="3.6" fill={reached ? "#b08a4e" : "#c7aa74"} />
                      <path d="M4 10 Q10 1 16 10 Z" fill={reached ? "#2f6b4f" : "#6f8a5c"} />
                    </svg>
                    {/* labels alternate below / above the route so neighbours never collide */}
                    <span
                      className={`pointer-events-none absolute left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#5b3a1e] sm:block ${
                        i % 2 ? "bottom-full translate-y-1" : "top-full -translate-y-1"
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={scrollToEnd}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 p-1 font-display text-lg font-bold leading-none text-[#9a3b25] transition-transform hover:scale-125"
                aria-label="Sail to the end of the page"
                title="Treasure"
              >
                ✕
              </button>

              {/* the ship, with Byte aboard */}
              <div ref={ship} className="pointer-events-none absolute left-0 top-1/2 will-change-transform" style={{ transform: "translate(-50%, -78%)" }}>
                <svg viewBox="0 0 40 36" className="h-8 w-9 drop-shadow-[0_2px_1px_rgb(60_30_10/0.35)] sm:h-9 sm:w-10" aria-hidden>
                  <path d="M20 3 V25" stroke="#4a2f1b" strokeWidth="1.6" />
                  <path d="M20 4 L32 8 L20 12 Z" fill="#1b1d22" />
                  <path d="M21 13 Q30 17 21 23 Z" fill="#f3e9d2" stroke="#8a6a3e" strokeWidth="0.6" />
                  <path d="M19 9 Q9 15 19 23 Z" fill="#f3e9d2" stroke="#8a6a3e" strokeWidth="0.6" />
                  {/* Byte: teal helmet ring, cat ears, face */}
                  <circle cx="13" cy="21.5" r="3.6" fill="#13cdce" />
                  <path d="M10.4 19.4 L10.8 16.8 L12.4 18.6 Z M15.6 19.4 L15.2 16.8 L13.6 18.6 Z" fill="#1d2129" />
                  <circle cx="13" cy="21.8" r="2.4" fill="#ffe3d3" />
                  <circle cx="12.2" cy="21.6" r="0.45" fill="#1d2129" />
                  <circle cx="13.8" cy="21.6" r="0.45" fill="#1d2129" />
                  <path d="M3 24 H37 L33 31 Q20 34 7 31 Z" fill="#5b3a22" />
                  <path d="M5 26.5 H35" stroke="#2a1a10" strokeWidth="1" />
                </svg>
              </div>
            </div>
          </motion.div>

          {/* wooden rods at each end */}
          {[0, 1].map((side) => (
            <motion.span
              key={side}
              aria-hidden
              initial={{ left: "50%" }}
              animate={{ left: side ? "100%" : "0%" }}
              exit={{ left: "50%" }}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
              className="absolute -top-1.5 -bottom-1.5 w-3.5 -translate-x-1/2 rounded-full shadow-[0_6px_14px_-4px_rgb(0_0_0/0.6)]"
              style={{ background: "linear-gradient(90deg, #3a2414, #8a5a32 45%, #5b3a22)" }}
            >
              <span className="absolute -top-1 left-1/2 h-2 w-4 -translate-x-1/2 rounded-full bg-[#2a1a10]" />
              <span className="absolute -bottom-1 left-1/2 h-2 w-4 -translate-x-1/2 rounded-full bg-[#2a1a10]" />
            </motion.span>
          ))}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
