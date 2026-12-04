"use client";

import { useEffect, useRef } from "react";

/**
 * Refined editorial studio cursor (fine-pointer devices only):
 * - Instant 5px core pointer dot
 * - Smooth spring-interpolated hairline ring that gently scales up on interactive targets
 * - Clean subtle click ripple pulse
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const pulse = pulseRef.current;
    if (!dot || !ring || !pulse) return;

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let active = false;
    let hovering = false;
    let pressing = false;
    let scale = 1;
    let pulseScale = 0;
    let pulseAlpha = 0;

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest("a, button, [role='button'], input, select, textarea, canvas"));

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        rx = mx;
        ry = my;
        active = true;
      }
      hovering = isInteractive(e.target);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pressing = true;
      pulse.style.left = `${e.clientX}px`;
      pulse.style.top = `${e.clientY}px`;
      pulseScale = 0.5;
      pulseAlpha = 0.6;
    };

    const onUp = () => {
      pressing = false;
    };

    const onLeave = () => {
      active = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const loop = () => {
      if (active) {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        const target = pressing ? 0.8 : hovering ? 1.55 : 1;
        scale += (target - scale) * 0.2;

        dot.style.opacity = hovering ? "0.4" : "1";
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;

        ring.style.opacity = "1";
        ring.dataset.hover = hovering ? "1" : "0";
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }

      if (pulseAlpha > 0.02) {
        pulseScale += 0.1;
        pulseAlpha *= 0.88;
        pulse.style.opacity = pulseAlpha.toFixed(3);
        pulse.style.transform = `translate(-50%, -50%) scale(${pulseScale.toFixed(2)})`;
      } else {
        pulse.style.opacity = "0";
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95] hidden md:block">
      <div
        ref={ringRef}
        data-hover="0"
        className="fixed left-0 top-0 h-7 w-7 rounded-full border border-white/35 opacity-0 transition-[border-color,background-color] duration-200 will-change-transform data-[hover='1']:border-accent/80 data-[hover='1']:bg-accent/10"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-accent opacity-0 will-change-transform"
      />
      <div
        ref={pulseRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-accent/70 opacity-0 will-change-transform"
      />
    </div>
  );
}
