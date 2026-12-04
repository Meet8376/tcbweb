"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef } from "react";
import { techMarquee } from "@/data/site";

const BASE = 1.6; // % of the strip per second at rest

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/**
 * Tech strip that reacts to scrolling like liquid: it speeds up with scroll speed, flows
 * the way you scroll, and the words lean with the motion. Hover to pause.
 */
export default function Marquee() {
  const items = [...techMarquee, ...techMarquee];
  const reduce = useReducedMotion();
  const offset = useMotionValue(0);
  const dir = useRef(-1);
  const paused = useRef(false);

  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-1500, 0, 1500], [-6, 0, 6], { clamp: false });
  const skew = useTransform(velocity, [-2500, 0, 2500], [8, 0, -8], { clamp: true });
  const x = useTransform(offset, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (paused.current) return;
    const b = reduce ? 0 : boost.get();
    if (b < -0.05) dir.current = 1;
    else if (b > 0.05) dir.current = -1;
    const step = dir.current * BASE * (delta / 1000);
    offset.set(offset.get() + step + step * Math.abs(b));
  });

  return (
    <div className="relative border-y border-white/5 bg-surface/40 py-5 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-canvas to-transparent" />
      <div
        className="flex overflow-hidden"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
      >
        <motion.div className="flex shrink-0 items-center gap-10 pr-10" style={{ x }}>
          {items.map((t, i) => (
            <motion.span
              key={i}
              style={reduce ? undefined : { skewX: skew }}
              className="flex items-center gap-10 whitespace-nowrap font-display text-xl text-white/40 transition-colors hover:text-ink sm:text-2xl"
            >
              {t}
              <span className="font-mono text-sm text-highlight/70">{"{/}"}</span>
            </motion.span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
