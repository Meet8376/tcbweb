"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
};

type Ripple = {
  x: number;
  y: number;
  r: number;
  alpha: number;
};

/**
 * Interactive cursor animation system (fine-pointer devices only, disabled under reduced motion):
 * - Instant precision reticle dot + spring-lagged orbital ring with corner brackets on interactive targets
 * - Contextual micro-tag badge via [data-cursor-label]
 * - Velocity-reactive cyan particle trail and click sonar ripples on a lightweight 2D canvas
 */
export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!canvas || !ctx || !dot || !ring || !labelEl) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let prevX = -100;
    let prevY = -100;
    let active = false;
    let hovering = false;
    let pressing = false;
    let scale = 1;
    let angle = 0;

    const particles: Particle[] = [];
    const ripples: Ripple[] = [];

    const readInteractive = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return { interactive: false, label: "" };
      const labeled = target.closest("[data-cursor-label]");
      const label = labeled?.getAttribute("data-cursor-label") ?? "";
      const interactive = Boolean(
        labeled || target.closest("a, button, [role='button'], input, select, textarea, canvas"),
      );
      return { interactive, label };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        rx = mx;
        ry = my;
        prevX = mx;
        prevY = my;
        active = true;
      }

      const vx = mx - prevX;
      const vy = my - prevY;
      const dist = Math.hypot(vx, vy);
      prevX = mx;
      prevY = my;

      if (dist > 3 && particles.length < 70) {
        const count = Math.min(3, Math.floor(dist / 8) + 1);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: mx + (Math.random() - 0.5) * 6,
            y: my + (Math.random() - 0.5) * 6,
            vx: -vx * 0.12 + (Math.random() - 0.5) * 0.7,
            vy: -vy * 0.12 + (Math.random() - 0.5) * 0.7,
            life: 0,
            maxLife: 18 + Math.random() * 14,
            size: 1.2 + Math.random() * 1.6,
          });
        }
      }

      const info = readInteractive(e.target);
      hovering = info.interactive;
      if (info.label) {
        labelEl.textContent = info.label;
        labelEl.style.opacity = "1";
      } else {
        labelEl.style.opacity = "0";
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pressing = true;
      ripples.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.85 });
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
      ctx.clearRect(0, 0, w, h);

      // Update & draw trail sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const t = 1 - p.life / p.maxLife;
        ctx.fillStyle = `rgba(19, 205, 206, ${(t * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw click sonar ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.6;
        rp.alpha *= 0.91;
        if (rp.alpha < 0.03) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(19, 205, 206, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (active) {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        const targetScale = pressing ? 0.78 : hovering ? 1.45 : 1;
        scale += (targetScale - scale) * 0.22;
        angle += hovering ? 0.025 : 0.006;

        dot.style.opacity = "1";
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) scale(${pressing ? 1.35 : 1})`;

        ring.style.opacity = "1";
        ring.dataset.hover = hovering ? "1" : "0";
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${angle.toFixed(3)}rad)`;

        labelEl.style.transform = `translate3d(${mx + 18}px, ${my + 18}px, 0)`;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[95] hidden md:block">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div
        ref={ringRef}
        data-hover="0"
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-accent/45 opacity-0 transition-[border-color,border-radius,background-color] duration-200 will-change-transform data-[hover='1']:rounded-xl data-[hover='1']:border-accent data-[hover='1']:bg-accent/[0.06]"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-accent opacity-0 shadow-[0_0_12px_var(--color-accent)] will-change-transform"
      />
      <span
        ref={labelRef}
        className="fixed left-0 top-0 rounded-full border border-accent/40 bg-surface/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent opacity-0 backdrop-blur-md transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
