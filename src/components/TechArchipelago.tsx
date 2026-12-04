"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { domains, type Domain } from "@/data/site";
import { scrollToId } from "@/lib/scroll";
import { DomainIcon, IconArrow, IconClose } from "./ui/Icons";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Isometric telemetry sector pad for one domain. Tech domains sit on hexagonal circuit
 * pads, creative/ops domains on rounded studio pads; the domain's icon hovers above.
 */
function SectorPad({ d, big = false }: { d: Domain; big?: boolean }) {
  const tech = d.kind === "tech";
  return (
    <div className={`relative mx-auto ${big ? "h-44 w-64" : "h-32 w-48"}`}>
      <svg viewBox="0 0 160 110" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <ellipse cx="80" cy="92" rx="66" ry="13" className="fill-accent/10 transition-opacity duration-500 group-hover:fill-accent/20" />
        <ellipse cx="80" cy="92" rx="70" ry="14" className="race-aura fill-none stroke-accent/25" strokeWidth="1" />
        <path d="M68 70 L56 22 H104 L92 70 Z" className="fill-accent/[0.07] transition-opacity duration-500 group-hover:fill-accent/[0.15]" />
        {tech ? (
          <>
            <path d="M30 72 L55 60 H105 L130 72 L105 84 H55 Z" className="fill-raised stroke-accent/65" strokeWidth="1.2" />
            <path d="M30 72 V79 L55 91 H105 L130 79 V72 L105 84 H55 Z" className="fill-surface stroke-accent/35" strokeWidth="1" />
            <path d="M48 72 H66 L72 66 H92 M98 76 H114" className="fill-none stroke-accent/50" strokeWidth="1" />
            <circle cx="48" cy="72" r="1.6" className="fill-accent" />
            <circle cx="114" cy="76" r="1.6" className="fill-accent" />
          </>
        ) : (
          <>
            <path d="M28 72 Q28 86 80 90 Q132 86 132 72 V78 Q132 94 80 98 Q28 94 28 78 Z" className="fill-surface stroke-accent/35" strokeWidth="1" />
            <ellipse cx="80" cy="72" rx="52" ry="15" className="fill-raised stroke-accent/65" strokeWidth="1.2" />
            <path d="M50 72 Q65 66 80 72 T110 72" className="fill-none stroke-accent/50" strokeWidth="1" />
          </>
        )}
        <ellipse
          cx="80"
          cy="24"
          rx="26"
          ry="6"
          className="fill-none stroke-accent/40 transition-[stroke] duration-500 group-hover:stroke-accent/85"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      </svg>
      <div className="absolute left-1/2 top-[2%] -translate-x-1/2 animate-float" style={{ animationDuration: big ? "5s" : "6s" }}>
        <div
          className={`grid place-items-center rounded-2xl border border-accent/35 bg-azure/80 text-accent shadow-[0_0_24px_var(--color-glow)] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 ${
            big ? "h-16 w-16" : "h-12 w-12"
          }`}
        >
          <DomainIcon name={d.icon} width={big ? 30 : 24} height={big ? 30 : 24} />
        </div>
      </div>
    </div>
  );
}

function DomainPanel({ d, index, onClose }: { d: Domain; index: number; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    window.tcbLenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.tcbLenis?.start();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-canvas/75 backdrop-blur-md" />
      <motion.div
        layoutId={`sector-${d.title}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sector-title"
        transition={{ duration: 0.5, ease: EASE }}
        className="glass-strong ring-gradient relative w-full max-w-xl overflow-hidden rounded-[2rem] p-6 sm:p-8"
      >
        <button
          ref={close}
          type="button"
          onClick={onClose}
          aria-label="Close sector details"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-muted transition-colors hover:text-ink"
        >
          <IconClose />
        </button>
        <div className="group">
          <SectorPad d={d} big />
        </div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Sector {String(index + 1).padStart(2, "0")} of {domains.length} · {d.kind === "tech" ? "Tech Wing" : "Creative & Ops Wing"}
          </p>
          <h3 id="sector-title" className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {d.title}
          </h3>
          <p className="mt-3 leading-relaxed text-muted">{d.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {d.stack.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                setTimeout(() => scrollToId("events"), 60);
              }}
            >
              See club events <IconArrow className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                onClose();
                setTimeout(() => scrollToId("team"), 60);
              }}
            >
              Meet the crew
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Section 03: the club's 8 domains presented as interactive telemetry sectors. */
export default function TechArchipelago() {
  const [kind, setKind] = useState<"all" | "tech" | "non-tech">("all");
  const [open, setOpen] = useState<Domain | null>(null);
  const onClose = useCallback(() => setOpen(null), []);
  const list = domains.filter((d) => kind === "all" || d.kind === kind);

  return (
    <section id="domains" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <div className="flex flex-col items-start justify-between gap-x-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Sector 03 · Tech & Creative Wings"
          cmd="ls ./domains"
          title={
            <>
              Eight specialized <span className="text-gradient">club sectors.</span>
            </>
          }
          sub="Four engineering wings and four creative & operations divisions powering everything TCB builds. Click any sector to inspect its stack."
        />
        <Reveal className="mb-10 md:mb-16">
          <div className="glass flex rounded-full p-1 text-sm" role="group" aria-label="Filter domains">
            {(["all", "tech", "non-tech"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={`relative rounded-full px-4 py-1.5 capitalize transition-colors ${kind === k ? "text-canvas" : "text-muted hover:text-ink"}`}
              >
                {kind === k && (
                  <motion.span
                    layoutId="domain-pill"
                    className="absolute inset-0 -z-0 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{k === "all" ? "All" : k === "tech" ? "Tech" : "Creative & Ops"}</span>
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <motion.ul layout className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((d, i) => (
            <motion.li
              layout
              key={d.title}
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.55, delay: (i % 4) * 0.07, ease: EASE }}
            >
              <motion.button
                layoutId={`sector-${d.title}`}
                type="button"
                onClick={() => setOpen(d)}
                onPointerMove={spot}
                aria-haspopup="dialog"
                className="glass spotlight group relative flex h-full w-full flex-col rounded-3xl p-5 text-left transition-[translate] duration-300 hover:-translate-y-1"
              >
                <span className="absolute left-5 top-5 font-mono text-[10px] uppercase tracking-wider text-accent/70">
                  SEC {String(domains.indexOf(d) + 1).padStart(2, "0")}
                </span>
                <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-wider text-subtle">{d.kind}</span>
                <SectorPad d={d} />
                <span className="mt-3 font-display text-xl font-semibold tracking-tight">{d.title}</span>
                <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{d.blurb}</span>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {d.stack.slice(0, 3).map((s) => (
                    <span key={s} className="chip">{s}</span>
                  ))}
                </span>
                <span className="mt-auto flex items-center gap-1.5 pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent/80 transition-colors group-hover:text-accent">
                  Inspect sector <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </motion.button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>{open && <DomainPanel d={open} index={domains.indexOf(open)} onClose={onClose} />}</AnimatePresence>
    </section>
  );
}
