"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { scrollToId } from "@/lib/scroll";
import type { Pointer } from "../three/Mascot";
import type { Port, VoyageState } from "./VoyageScene";

const VoyageScene = dynamic(() => import("./VoyageScene"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-canvas font-mono text-xs text-subtle">
      hoisting the sails…
    </div>
  ),
});

/** One island per section of the site, in page order. u = where it sits along the sea route. */
const PORTS: Port[] = [
  { id: "about", name: "About Cove", line: "Who we are, what we build, and why it's fun.", u: 0.24 },
  { id: "events", name: "Grand Prix Reef", line: "Every event since 2024, raced as one lap.", u: 0.4 },
  { id: "history", name: "History Bay", line: "Each crew that steered the club, session by session.", u: 0.56 },
  { id: "leaderboard", name: "Leaderboard Peak", line: "Wins, podiums and the people behind them.", u: 0.71 },
  { id: "team", name: "Crew Harbour", line: "Meet the crew on deck this session.", u: 0.84 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** The ship sails from route 0.1 to 0.96 (same as routeU in VoyageScene); this is the voyage
 * progress (0…1) at which it passes each island. */
const PORT_P = PORTS.map((p) => (p.u - 0.1) / (0.96 - 0.1));

/**
 * Pinned 3D voyage: scrolling sails Byte's ship along a route past one island per site
 * section. A card for the nearest island lets you dock (jump to that section).
 */
export default function Voyage() {
  const section = useRef<HTMLElement>(null);
  const voyage = useRef<VoyageState>({ target: 0, u: 0, speed: 0 });
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const knots = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  // -1 = setting sail, 0…n-1 = near a port, n = treasure
  const [stop, setStop] = useState(-1);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = -2;
    const loop = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = clamp(-r.top / Math.max(total, 1));
      const v = voyage.current;
      v.target = clamp((p - 0.04) / 0.92);

      if (bar.current) bar.current.style.transform = `scaleX(${v.u})`;
      if (knots.current) knots.current.textContent = String(Math.min(40, Math.round(v.speed * 60)));

      let idx = -1;
      for (let i = 0; i < PORT_P.length; i++) if (v.u >= PORT_P[i] - 0.07) idx = i;
      if (v.u > 0.96) idx = PORTS.length;
      if (idx !== last) {
        last = idx;
        setStop(idx);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section ref={section} id="voyage" className="relative h-[420vh]" aria-label="The voyage: a scroll-driven map of the site">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <VoyageScene voyage={voyage} ports={PORTS} pointer={pointer} active={inView} />
        </div>

        {/* readability gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-canvas via-canvas/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-canvas/90 to-transparent" />

        {/* title */}
        <div className="pointer-events-none absolute left-0 top-0 w-full px-5 pt-24 sm:px-8 md:pt-28">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-accent" />
              <span className="eyebrow">The voyage</span>
            </div>
            <h2 className="section-title mt-3 text-4xl text-gradient-soft sm:text-5xl md:text-6xl">
              Set sail <span className="text-gradient">with Byte.</span>
            </h2>
            <p className="mt-2 hidden max-w-md text-sm text-muted sm:block">
              Scroll to sail past every island of the club. Dock anywhere to jump ashore.
            </p>
          </div>
        </div>

        {/* port card */}
        <div className="absolute inset-x-3 bottom-24 sm:inset-x-auto sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2 lg:left-auto lg:right-10 lg:top-1/2 lg:bottom-auto lg:w-[360px] lg:translate-x-0 lg:-translate-y-1/2">
          <AnimatePresence mode="wait">
            <motion.div
              key={stop}
              initial={{ opacity: 0, y: 24, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -16, rotate: 1.5 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong space-y-3 rounded-3xl p-5 sm:p-6"
            >
              {stop === -1 && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Anchors aweigh</p>
                  <h3 className="font-display text-2xl font-semibold">Captain Byte is at the helm.</h3>
                  <p className="text-sm text-muted">
                    {PORTS.length} islands, one treasure. <span className="text-ink">Keep scrolling to sail.</span>
                  </p>
                </>
              )}
              {stop >= 0 && stop < PORTS.length && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    Island {String(stop + 1).padStart(2, "0")} / {String(PORTS.length).padStart(2, "0")}
                  </p>
                  <h3 className="font-display text-2xl font-semibold sm:text-3xl">{PORTS[stop].name}</h3>
                  <p className="text-sm text-muted">{PORTS[stop].line}</p>
                  <button type="button" onClick={() => scrollToId(PORTS[stop].id)} className="btn-primary">
                    Dock here →
                  </button>
                </>
              )}
              {stop === PORTS.length && (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-highlight">X marks the spot</p>
                  <h3 className="font-display text-2xl font-semibold sm:text-3xl">The treasure is the crew.</h3>
                  <p className="text-sm text-muted">
                    Every island you passed was built by students like you. Come aboard for the next voyage.
                  </p>
                  <a href={site.socials.instagram.href} target="_blank" rel="noreferrer" className="btn-primary">
                    Join the crew
                  </a>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* log bar */}
        <div className="absolute inset-x-3 bottom-4 sm:inset-x-6">
          <div className="glass mx-auto flex max-w-5xl items-center gap-4 rounded-2xl px-4 py-3 sm:px-5">
            <div className="hidden shrink-0 font-mono text-[11px] leading-tight text-subtle sm:block">
              <div className="text-ink">
                <span ref={knots} className="inline-block w-[2ch] text-right font-semibold text-accent">0</span> kn
              </div>
              <div>speed</div>
            </div>
            <div className="relative flex-1">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div ref={bar} className="h-full origin-left rounded-full bg-gradient-to-r from-azure-2 to-accent" style={{ transform: "scaleX(0)" }} />
              </div>
              {PORTS.map((port, i) => (
                <div key={port.id} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${PORT_P[i] * 100}%` }}>
                  <span
                    className="block h-3 w-3 rounded-full border-2 border-canvas transition-all"
                    style={{ background: i <= stop ? "#13cdce" : "#2c3134", boxShadow: i <= stop ? "0 0 8px #13cdce88" : "none" }}
                  />
                </div>
              ))}
            </div>
            <div className="shrink-0 text-right font-mono text-[11px] leading-tight text-subtle">
              <div className="text-ink">
                <span className="text-accent">{Math.max(0, Math.min(stop + 1, PORTS.length))}</span>/{PORTS.length}
              </div>
              <div>islands</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
