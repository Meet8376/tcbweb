"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { checkpointU } from "@/lib/content/derive";
import type { MinimapData, RaceEvent, RaceState } from "./RaceScene";
import RacecarSprite from "../voyage/RacecarSprite";

/**
 * Closed-loop SVG Grand Prix circuit path (viewBox 1000 x 560).
 * Smooth chicanes, sweeping hairpins, and a long main straight along the bottom.
 */
const TRACK_D =
  "M 210 430 L 670 430 C 820 430, 895 360, 880 265 C 865 180, 770 155, 690 190 C 615 225, 585 115, 480 110 C 375 105, 345 205, 260 185 C 155 160, 100 240, 110 330 C 118 400, 155 430, 210 430 Z";

export default function Racetrack2D({
  race,
  events,
  active,
  dot,
  onMinimap,
  onSelect,
}: {
  race: RefObject<RaceState>;
  events: RaceEvent[];
  active: boolean;
  dot: RefObject<SVGCircleElement | null>;
  onMinimap: (m: MinimapData) => void;
  onSelect: (i: number) => void;
}) {
  const trackPathRef = useRef<SVGPathElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const carGroupRef = useRef<SVGGElement>(null);
  const cpGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const lengthRef = useRef(2100);
  const cpCoordsRef = useRef<{ x: number; y: number; angle: number; u: number }[]>([]);

  const uList = useMemo(() => events.map((_, i) => checkpointU(i, events.length)), [events]);

  // Measure path length, report minimap SVG data, and position checkpoint gates on the 2D circuit
  useEffect(() => {
    const path = trackPathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    lengthRef.current = total;

    if (progressPathRef.current) {
      progressPathRef.current.style.strokeDasharray = `${total} ${total}`;
      progressPathRef.current.style.strokeDashoffset = `${total}`;
    }

    const coords = uList.map((u) => {
      const len = u * total;
      const pt = path.getPointAtLength(len);
      const pt2 = path.getPointAtLength((len + 4) % total);
      const angle = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
      return { x: pt.x, y: pt.y, angle, u };
    });
    cpCoordsRef.current = coords;

    coords.forEach((c, i) => {
      const g = cpGroupRefs.current[i];
      if (g) g.setAttribute("transform", `translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)})`);
    });

    onMinimap({
      d: TRACK_D,
      viewBox: "60 75 860 390",
      gates: coords.map((c, i) => ({ x: c.x, y: c.y, color: events[i].color })),
    });
  }, [events, uList, onMinimap]);

  // Smooth 60fps animation driving the 2D car model around the SVG circuit
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const st = race.current;
      const path = trackPathRef.current;
      const car = carGroupRef.current;

      if (st && path && car) {
        const total = lengthRef.current;
        const prev = st.u;
        st.u += (st.target - st.u) * (1 - Math.exp(-dt * 4.5));
        const dist = Math.abs(st.u - prev) * total;
        const instantSpeed = (dist / Math.max(dt, 1e-3)) * 0.42;
        st.speed += (instantSpeed - st.speed) * (1 - Math.exp(-dt * 6));

        const len = Math.max(0, Math.min(0.9999, st.u)) * total;
        const p1 = path.getPointAtLength(len);
        const p2 = path.getPointAtLength((len + 6) % total);
        const deg = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;

        car.setAttribute("transform", `translate(${p1.x.toFixed(2)}, ${p1.y.toFixed(2)}) rotate(${deg.toFixed(2)})`);

        if (progressPathRef.current) {
          progressPathRef.current.style.strokeDashoffset = `${(total * (1 - Math.max(0, Math.min(1, st.u)))).toFixed(1)}`;
        }
        if (dot.current) {
          dot.current.setAttribute("cx", p1.x.toFixed(1));
          dot.current.setAttribute("cy", p1.y.toFixed(1));
        }
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, race, dot]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-canvas">
      {/* Circuit pit-wall blueprint grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(rgb(19 205 206 / 0.14) 1px, transparent 1px), linear-gradient(rgb(255 255 255 / 0.03) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.03) 1px, transparent 1px)",
          backgroundSize: "28px 28px, 84px 84px, 84px 84px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-azure/50 blur-[140px]"
      />

      {/* 2D Racetrack SVG stage shifted slightly left on desktop so checkpoint card fits cleanly on right */}
      <div className="relative h-full w-full max-w-6xl px-3 pt-28 pb-36 sm:px-6 lg:pr-[410px] lg:pt-32 lg:pb-24">
        <svg viewBox="60 70 880 410" className="h-full w-full overflow-visible select-none">
          <defs>
            <filter id="tcb-cyan-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track ambient halo & outer apron */}
          <path d={TRACK_D} fill="none" stroke="rgb(19 205 206 / 0.09)" strokeWidth="66" strokeLinejoin="round" />
          {/* Cyan & white kerb border */}
          <path
            d={TRACK_D}
            fill="none"
            stroke="#e2e8f0"
            strokeOpacity="0.22"
            strokeWidth="48"
            strokeLinejoin="round"
            strokeDasharray="14 14"
          />
          <path
            d={TRACK_D}
            fill="none"
            stroke="#13cdce"
            strokeOpacity="0.35"
            strokeWidth="48"
            strokeLinejoin="round"
            strokeDasharray="14 14"
            strokeDashoffset="14"
          />

          {/* Main dark asphalt track ribbon */}
          <path ref={trackPathRef} d={TRACK_D} fill="none" stroke="#111824" strokeWidth="40" strokeLinejoin="round" />

          {/* Subtle lane edges */}
          <path d={TRACK_D} fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="38" strokeLinejoin="round" opacity="0.25" />
          <path d={TRACK_D} fill="none" stroke="#111824" strokeWidth="35" strokeLinejoin="round" />

          {/* Dashed racing centerline */}
          <path d={TRACK_D} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth="2" strokeDasharray="12 14" />

          {/* Driven telemetry progress trace */}
          <path
            ref={progressPathRef}
            d={TRACK_D}
            fill="none"
            stroke="#13cdce"
            strokeWidth="4"
            strokeLinecap="round"
            filter="url(#tcb-cyan-glow)"
          />

          {/* Start / Finish Checkered Line at (210, 430) */}
          <g transform="translate(210, 430)">
            <rect x="-5" y="-20" width="10" height="40" fill="#0b111a" stroke="#13cdce" strokeWidth="1" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((row) => (
              <g key={row}>
                <rect x="-4" y={-19 + row * 4.75} width="4" height="4.75" fill={row % 2 === 0 ? "#f8fafc" : "#0b111a"} />
                <rect x="0" y={-19 + row * 4.75} width="4" height="4.75" fill={row % 2 === 1 ? "#f8fafc" : "#0b111a"} />
              </g>
            ))}
            <text y="34" textAnchor="middle" className="fill-subtle font-mono text-[10px] tracking-[0.2em]">
              START / FINISH
            </text>
          </g>

          {/* Event Checkpoint Gates */}
          {events.map((ev, i) => (
            <g
              key={ev.id}
              ref={(el) => {
                cpGroupRefs.current[i] = el;
              }}
              onClick={() => onSelect(i)}
              className="cursor-pointer group"
              data-cursor-label={`CP 0${i + 1}`}
            >
              <circle r="24" fill="transparent" />
              <circle r="15" fill="#080c12" stroke={ev.color} strokeWidth="2.5" className="transition-transform duration-200 group-hover:scale-110" />
              <circle r="6" fill={ev.color} />
              <text
                y="-24"
                textAnchor="middle"
                className="fill-ink font-mono text-[11px] font-semibold"
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}
              >
                0{i + 1} · {ev.title}
              </text>
            </g>
          ))}

          {/* 2D Moving TCB-01 Racecar Model */}
          <g ref={carGroupRef} transform="translate(210, 430)">
            <g transform="translate(-44, -22)">
              <foreignObject width="92" height="44" className="overflow-visible">
                <div className="h-full w-full drop-shadow-[0_4px_12px_rgba(19,205,206,0.55)]">
                  <RacecarSprite className="h-full w-full" />
                </div>
              </foreignObject>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
