"use client";

import { useEffect } from "react";

const SELECTOR = ".btn-primary, .btn-ghost, [data-magnetic]";
const STRENGTH = 0.35;
const MAX = 12; // px

/**
 * Buttons lean toward the cursor while it's over them. One delegated listener for the
 * whole page; buttons opt in by class (btn-primary / btn-ghost) or `data-magnetic`.
 * Mouse and trackpad only, and off when the visitor prefers reduced motion.
 */
export default function Magnetic() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement) => {
      el.style.setProperty("--mag-x", "0px");
      el.style.setProperty("--mag-y", "0px");
    };
    const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

    const onMove = (e: PointerEvent) => {
      const el = (e.target instanceof Element ? e.target.closest(SELECTOR) : null) as HTMLElement | null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mag-x", `${clamp((e.clientX - (r.left + r.width / 2)) * STRENGTH)}px`);
      el.style.setProperty("--mag-y", `${clamp((e.clientY - (r.top + r.height / 2)) * STRENGTH)}px`);
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);

  return null;
}
