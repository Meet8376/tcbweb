"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { domains, site, type Domain } from "@/data/site";
import { scrollToId } from "@/lib/scroll";
import { DomainIcon, IconArrow, IconClose } from "./ui/Icons";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A small floating island for one domain. Tech domains sit on hexagonal circuit platforms,
 * non-tech domains on rounded ones; the domain's icon hovers above as a hologram.
 */
function Isle({ d, big = false }: { d: Domain; big?: boolean }) {
  const tech = d.kind === "tech";
  return (
    <div className={`relative mx-auto ${big ? "h-44 w-64" : "h-32 w-48"}`}>
      <svg viewBox="0 0 160 110" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <ellipse cx="80" cy="92" rx="66" ry="13" className="fill-accent/10 transition-opacity duration-500 group-hover:fill-accent/20" />
        <ellipse cx="80" cy="92" rx="70" ry="14" className="voyage-ripple fill-none stroke-accent/25" strokeWidth="1" />
        {/* light beam from the platform to the hologram */}
        <path d="M68 70 L56 22 H104 L92 70 Z" className="fill-accent/[0.07] transition-opacity duration-500 group-hover:fill-accent/[0.14]" />
        {tech ? (
          <>
            <path d="M30 72 L55 60 H105 L130 72 L105 84 H55 Z" className="fill-raised stroke-accent/60" strokeWidth="1.2" />
            <path d="M30 72 V79 L55 91 H105 L130 79 V72 L105 84 H55 Z" className="fill-surface stroke-accent/30" strokeWidth="1" />
            <path d="M48 72 H66 L72 66 H92 M98 76 H114" className="fill-none stroke-accent/50" strokeWidth="1" />
            <circle cx="48" cy="72" r="1.6" className="fill-accent" />
            <circle cx="114" cy="76" r="1.6" className="fill-accent" />
          </>
        ) : (
          <>
            <path d="M28 72 Q28 86 80 90 Q132 86 132 72 V78 Q132 94 80 98 Q28 94 28 78 Z" className="fill-surface stroke-accent/30" strokeWidth="1" />
            <ellipse cx="80" cy="72" rx="52" ry="15" className="fill-raised stroke-accent/60" strokeWidth="1.2" />
            <path d="M50 72 Q65 66 80 72 T110 72" className="fill-none stroke-accent/50" strokeWidth="1" />
          </>
        )}
        {/* hologram disc */}
        <ellipse
          cx="80"
          cy="24"
          rx="26"
          ry="6"
          className="fill-none stroke-accent/40 transition-[stroke] duration-500 group-hover:stroke-accent/80"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      </svg>
      <div className="absolute left-1/2 top-[2%] -translate-x-1/2 animate-float" style={{ animationDuration: big ? "5s" : "6s" }}>
        <div
          className={`grid place-items-center rounded-2xl border border-accent/30 bg-azure/60 text-accent shadow-[0_0_24px_var(--color-glow)] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 ${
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
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-canvas/70 backdrop-blur-md" />
      <motion.div
        layoutId={`isle-${d.title}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="isle-title"
        transition={{ duration: 0.5, ease: EASE }}
        className="glass-strong ring-gradient relative w-full max-w-xl overflow-hidden rounded-[2rem] p-6 sm:p-8"
      >
        <button
          ref={close}
          type="button"
          onClick={onClose}
          aria-label="Close island"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-muted transition-colors hover:text-ink"
        >
          <IconClose />
        </button>
        <div className="group">
          <Isle d={d} big />
        </div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Island {String(index + 1).padStart(2, "0")} of {domains.length} · {d.kind === "tech" ? "Tech wing" : "Non-tech wing"}
          </p>
          <h3 id="isle-title" className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {d.title}
          </h3>
          <p className="mt-3 leading-relaxed text-muted">{d.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {d.stack.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={site.socials.instagram.href} target="_blank" rel="noreferrer" className="btn-primary">
              Join the crew <IconArrow className="h-4 w-4" />
            </a>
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

/** Section 03: the club's domains as an archipelago of small islands. Click one to step ashore. */
export default function TechArchipelago() {
  const [kind, setKind] = useState<"all" | "tech" | "non-tech">("all");
  const [open, setOpen] = useState<Domain | null>(null);
  const onClose = useCallback(() => setOpen(null), []);
  const list = domains.filter((d) => kind === "all" || d.kind === kind);

  return (
    <section id="domains" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <div className="flex flex-col items-start justify-between gap-x-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Island 03 · Tech Archipelago"
          cmd="ls ./domains"
          title={
            <>
              Find your <span className="text-gradient">island.</span>
            </>
          }
          sub="Eight domains, four tech and four non-tech. Hover an island to look closer, click to step ashore."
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
                    className="absolute inset-0 -z-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{k === "all" ? "All" : k === "tech" ? "Tech" : "Non-tech"}</span>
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
                layoutId={`isle-${d.title}`}
                type="button"
                onClick={() => setOpen(d)}
                onPointerMove={spot}
                aria-haspopup="dialog"
                className="glass spotlight group relative flex h-full w-full flex-col rounded-3xl p-5 text-left transition-[translate] duration-300 hover:-translate-y-1"
              >
                <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-wider text-subtle">{d.kind}</span>
                <Isle d={d} />
                <span className="mt-3 font-display text-xl font-semibold tracking-tight">{d.title}</span>
                <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{d.blurb}</span>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {d.stack.slice(0, 3).map((s) => (
                    <span key={s} className="chip">{s}</span>
                  ))}
                </span>
                <span className="mt-auto flex items-center gap-1.5 pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent/80 transition-colors group-hover:text-accent">
                  Step ashore <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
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
