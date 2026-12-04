"use client";

import { useEffect, useRef } from "react";

const TORCH = 600;

/**
 * Clean architectural dark backdrop with subtle ambient depth and a restrained
 * pointer-following grid spotlight.
 */
export default function Backdrop() {
  const torch = useRef<HTMLDivElement>(null);
  const texture = useRef<HTMLDivElement>(null);
  const blobs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let hasPointer = false;
    let lastY = window.scrollY;
    let speed = 0;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      hasPointer = true;
    };
    const onLeave = () => (hasPointer = false);

    const loop = () => {
      const sy = window.scrollY;
      const delta = Math.abs(sy - lastY);
      lastY = sy;
      speed += (Math.min(delta / 45, 1) - speed) * 0.1;

      if (!fine || !hasPointer) {
        tx = window.innerWidth / 2;
        ty = window.innerHeight * 0.48;
      }
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;

      const t = torch.current;
      const tex = texture.current;
      if (t && tex) {
        const left = x - TORCH / 2;
        const top = y - TORCH / 2;
        const grow = reduce ? 1 : 1 + speed * 0.25;
        t.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${grow})`;
        const shift = (grow - 1) * (TORCH / 2);
        tex.style.transform = `scale(${1 / grow}) translate3d(${shift - left}px, ${shift - top}px, 0)`;
        const base = fine && hasPointer ? 0.5 : 0;
        t.style.opacity = String(Math.min(base + speed * 0.8, 0.9));
      }
      if (blobs.current && !reduce) {
        blobs.current.style.transform = `translate3d(0, ${-sy * 0.04}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" aria-hidden>
      <div ref={blobs} className="absolute inset-x-0 top-0 h-[300vh]">
        <div className="absolute -left-48 -top-48 h-[620px] w-[620px] rounded-full bg-azure/50 blur-[160px]" />
        <div className="absolute -right-48 top-[60vh] h-[480px] w-[480px] rounded-full bg-azure-2/20 blur-[160px]" />
        <div className="absolute -left-40 top-[170vh] h-[520px] w-[520px] rounded-full bg-azure/40 blur-[160px]" />
      </div>
      <div ref={torch} className="page-torch absolute left-0 top-0 overflow-hidden opacity-0" style={{ transformOrigin: "50% 50%" }}>
        <div ref={texture} className="page-torch-texture absolute left-0 top-0" style={{ transformOrigin: "0 0" }} />
      </div>
    </div>
  );
}
