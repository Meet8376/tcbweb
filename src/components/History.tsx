"use client";

import { motion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { sortTenures, tenurePending } from "@/lib/content/derive";
import type { Tenure } from "@/lib/content/types";
import { IconChevron } from "./ui/Icons";
import SectionHeading from "./ui/SectionHeading";

function sha(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function Row({ k, v, placeholder = "Archive record · editable in /admin" }: { k: string; v?: string; placeholder?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/5 py-2.5 last:border-0">
      <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-subtle">{k}</span>
      <span className={`text-right text-sm font-medium ${v ? "text-ink" : "text-subtle/80 italic"}`}>
        {v || placeholder}
      </span>
    </div>
  );
}

function TenureCard({ t, head }: { t: Tenure; head: boolean }) {
  const pending = tenurePending(t);
  return (
    <div
      className={`h-full rounded-3xl p-6 ${
        pending ? "border border-dashed border-gold/30 bg-surface/90 backdrop-blur-xl" : "glass-strong"
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-muted">#{sha(t.session)}</span>
        <span className={head ? "font-semibold text-accent" : "text-subtle"}>
          {head ? "Current session" : t.session}
        </span>
      </div>
      <div className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.session.replace("-", " – ")}
      </div>

      <div className="mt-4">
        <Row k="President" v={t.president} placeholder="Archive record" />
        <Row k="Vice President" v={t.vicePresident} placeholder="Archive record" />
        <Row
          k="Teacher-in-Charge"
          v={t.teachersInCharge?.length ? t.teachersInCharge.join(", ") : undefined}
          placeholder="Faculty Advisor (RBU)"
        />
      </div>

      {t.highlight && (
        <p className="mt-4 border-l-2 border-accent/50 pl-3 text-xs leading-relaxed text-muted sm:text-sm">
          {t.highlight}
        </p>
      )}
    </div>
  );
}

/**
 * Timeline 02 · Club History Archive:
 * Showcases every TCB session's President, Vice President, and Teacher(s)-in-Charge
 * through an interactive chronological timeline rail + 3D era coverflow deck.
 */
export default function History({ tenures }: { tenures: Tenure[] }) {
  const chrono = useMemo(() => sortTenures(tenures).reverse(), [tenures]); // oldest -> newest
  const [active, setActive] = useState(Math.max(0, chrono.length - 1));
  const startX = useRef<number | null>(null);
  const go = (d: number) => setActive((a) => Math.min(chrono.length - 1, Math.max(0, a + d)));

  return (
    <section id="history" className="relative overflow-hidden py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Club History"
          title={
            <>
              Every era, <span className="text-gradient">archived.</span>
            </>
          }
          sub="A timeline of The CodeBreakers' Presidents, Vice Presidents, Teachers-in-Charge, and key milestones across sessions."
        />

        {/* Quick-jump chronological era bar */}
        <div className="mb-10 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {chrono.map((t, i) => {
            const isSelected = i === active;
            return (
              <motion.button
                key={t.id}
                type="button"
                onClick={() => setActive(i)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className={`glass relative rounded-2xl p-4 text-left transition-colors duration-300 ${
                  isSelected ? "border-accent/55 bg-raised" : "opacity-75 hover:border-white/18 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className={isSelected ? "text-accent" : "text-subtle"}>{t.session}</span>
                  {i === chrono.length - 1 && <span className="text-[10px] text-accent">Now</span>}
                </div>
                <div className="mt-2 truncate font-display text-base font-semibold text-ink">
                  {t.president ? t.president : "Archive Era"}
                </div>
                <div className="mt-0.5 truncate text-xs text-muted">
                  {t.vicePresident ? `VP: ${t.vicePresident}` : "Club milestones"}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 3D coverflow */}
      <div
        className="relative mx-auto h-[440px] max-w-6xl select-none outline-none [perspective:1400px]"
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Club history timeline"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          startX.current = null;
        }}
      >
        <div className="preserve-3d absolute inset-0">
          {chrono.map((t, i) => {
            const off = i - active;
            const abs = Math.abs(off);
            return (
              <motion.div
                key={t.id}
                className="absolute left-1/2 top-0 h-[400px] w-[min(390px,84vw)] cursor-pointer"
                style={{ zIndex: 20 - abs, x: "-50%" }}
                animate={{
                  translateX: `${off * 62}%`,
                  translateZ: -abs * 170,
                  rotateY: -off * 28,
                  scale: abs === 0 ? 1 : 0.94,
                  opacity: abs > 2 ? 0 : 1 - abs * 0.28,
                }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
                onClick={() => setActive(i)}
              >
                <TenureCard t={t} head={i === chrono.length - 1} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* timeline rail */}
      <div className="mx-auto mt-8 max-w-3xl px-5">
        <div className="flex items-center gap-4">
          <motion.button
            aria-label="Previous tenure"
            onClick={() => go(-1)}
            disabled={active === 0}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/10 disabled:opacity-30"
          >
            <IconChevron dir="left" />
          </motion.button>
          <div className="relative flex flex-1 items-center justify-between">
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-white/5 via-white/20 to-accent/60" />
            {chrono.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setActive(i)}
                className="group relative z-10 flex flex-col items-center"
                aria-label={`Show ${t.session}`}
              >
                <span
                  className={`block rounded-full border-2 transition-all duration-300 ${
                    i === active
                      ? "h-5 w-5 border-accent bg-accent shadow-[0_0_14px_rgb(19_205_206_/_0.6)]"
                      : tenurePending(t)
                        ? "h-3.5 w-3.5 border-dashed border-gold/60 bg-canvas"
                        : "h-3.5 w-3.5 border-white/40 bg-canvas group-hover:border-accent"
                  }`}
                />
                <span className={`absolute top-7 whitespace-nowrap font-mono text-[11px] ${i === active ? "text-ink" : "text-subtle"}`}>
                  {t.session}
                </span>
              </button>
            ))}
          </div>
          <motion.button
            aria-label="Next tenure"
            onClick={() => go(1)}
            disabled={active === chrono.length - 1}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/10 disabled:opacity-30"
          >
            <IconChevron />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
