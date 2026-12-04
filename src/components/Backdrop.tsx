"use client";

import { useEffect, useRef } from "react";

const TORCH = 640; // diameter of the light, px (matches .page-torch)

/**
 * Slow "digital plankton" drifting up through the ocean: a few dozen dots on one 2D canvas.
 * Fewer on small screens, none with reduced motion, and paused while the tab is hidden
 * (requestAnimationFrame stops on its own).
 */
function OceanParticles() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    let color = "#13cdce";
    const readColor = () => {
      color = getComputedStyle(document.documentElement).getPropertyValue("--color-highlight").trim() || color;
    };
    type P = { x: number; y: number; r: number; v: number; a: number; ph: number };
    let parts: P[] = [];
    const resize = () => {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
      const count = w < 640 ? 22 : w < 1280 ? 38 : 60;
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.4,
        v: 4 + Math.random() * 10,
        a: 0.15 + Math.random() * 0.4,
        ph: Math.random() * Math.PI * 2,
      }));
    };
    readColor();
    resize();
    const themeObs = new MutationObserver(readColor);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const p of parts) {
        p.y -= p.v * dt;
        p.x += Math.sin(now / 2400 + p.ph) * 0.12;
        if (p.y < -4) {
          p.y = h + 4;
          p.x = Math.random() * w;
        }
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(now / 900 + p.ph));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvas} className="absolute inset-0 h-full w-full" />;
}

/**
 * Fixed background for the whole page, the "digital ocean": the brand's azure glow blobs
 * drifting with scroll, deep water toward the bottom of the screen, faint circuit traces,
 * slow wave lines and drifting particles. Plus a "torch"
 * that follows the cursor and shows a faint code/grid texture hidden in the dark. The torch
 * flares up while you scroll. On touch screens it sits mid-screen and only shows while
 * scrolling. Everything moves with transforms only, so it stays cheap.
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
      // Smoothed scroll speed, 0…1.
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
        const grow = reduce ? 1 : 1 + speed * 0.35;
        t.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${grow})`;
        // Undo the torch's move and scale for the texture, so it stays fixed to the screen
        // and the light just "uncovers" it.
        const shift = (grow - 1) * (TORCH / 2);
        tex.style.transform = `scale(${1 / grow}) translate3d(${shift - left}px, ${shift - top}px, 0)`;
        const base = fine && hasPointer ? 0.55 : 0;
        t.style.opacity = String(Math.min(base + speed * 1.2, 1));
      }
      if (blobs.current && !reduce) {
        blobs.current.style.transform = `translate3d(0, ${-sy * 0.05}px, 0)`;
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
        <div className="absolute -left-48 -top-48 h-[680px] w-[680px] rounded-full bg-azure/45 blur-[150px]" />
        <div className="absolute -right-48 top-[35vh] h-[520px] w-[520px] rounded-full bg-azure/30 blur-[150px]" />
        <div className="absolute left-1/3 top-[90vh] h-[480px] w-[480px] rounded-full bg-highlight/[0.05] blur-[160px]" />
        <div className="absolute -left-40 top-[150vh] h-[560px] w-[560px] rounded-full bg-azure-2/25 blur-[150px]" />
        <div className="absolute -right-40 top-[210vh] h-[520px] w-[520px] rounded-full bg-azure/35 blur-[150px]" />
      </div>
      {/* deep water, circuit traces, waves and particles */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ocean/70" />
      <div className="ocean-circuit" />
      <div className="ocean-waves" />
      <div className="ocean-waves ocean-waves-2" />
      <OceanParticles />
      <div ref={torch} className="page-torch absolute left-0 top-0 overflow-hidden opacity-0" style={{ transformOrigin: "50% 50%" }}>
        <div ref={texture} className="page-torch-texture absolute left-0 top-0" style={{ transformOrigin: "0 0" }} />
      </div>
      <div className="noise absolute inset-0" />
    </div>
  );
}
