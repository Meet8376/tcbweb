"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { domains, type Domain } from "@/data/site";
import type { Member } from "@/lib/content/types";
import { scrollToId } from "@/lib/scroll";
import Avatar from "./ui/Avatar";
import { DomainIcon, IconArrow, IconClose } from "./ui/Icons";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

const EASE = [0.22, 1, 0.36, 1] as const;

function SectorPad({ d, big = false }: { d: Domain; big?: boolean }) {
  const isTech = d.id === "tech";
  return (
    <div className={`relative ${big ? "mx-auto h-40 w-60" : "h-28 w-40 shrink-0"}`}>
      <svg viewBox="0 0 160 110" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <ellipse cx="80" cy="92" rx="64" ry="12" className="fill-accent/10 transition-opacity duration-500 group-hover:fill-accent/20" />
        <ellipse cx="80" cy="92" rx="68" ry="13" className="race-aura fill-none stroke-accent/25" strokeWidth="1" />
        <path d="M68 70 L56 22 H104 L92 70 Z" className="fill-accent/[0.08] transition-opacity duration-500 group-hover:fill-accent/[0.16]" />
        {isTech ? (
          <>
            <path d="M30 72 L55 60 H105 L130 72 L105 84 H55 Z" className="fill-raised stroke-accent/70" strokeWidth="1.2" />
            <path d="M30 72 V79 L55 91 H105 L130 79 V72 L105 84 H55 Z" className="fill-surface stroke-accent/35" strokeWidth="1" />
            <path d="M48 72 H66 L72 66 H92 M98 76 H114" className="fill-none stroke-accent/55" strokeWidth="1" />
            <circle cx="48" cy="72" r="1.8" className="fill-accent" />
            <circle cx="114" cy="76" r="1.8" className="fill-accent" />
          </>
        ) : (
          <>
            <path d="M28 72 Q28 86 80 90 Q132 86 132 72 V78 Q132 94 80 98 Q28 94 28 78 Z" className="fill-surface stroke-accent/35" strokeWidth="1" />
            <ellipse cx="80" cy="72" rx="52" ry="15" className="fill-raised stroke-accent/70" strokeWidth="1.2" />
            <path d="M50 72 Q65 66 80 72 T110 72" className="fill-none stroke-accent/55" strokeWidth="1" />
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
          className={`grid place-items-center rounded-2xl border border-accent/35 bg-azure/85 text-accent shadow-[0_0_24px_var(--color-glow)] backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 ${
            big ? "h-16 w-16" : "h-12 w-12"
          }`}
        >
          <DomainIcon name={d.icon} width={big ? 30 : 24} height={big ? 30 : 24} />
        </div>
      </div>
    </div>
  );
}

function DomainPanel({
  d,
  index,
  leads,
  onClose,
}: {
  d: Domain;
  index: number;
  leads: Member[];
  onClose: () => void;
}) {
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
        layoutId={`domain-card-${d.id}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sector-title"
        transition={{ duration: 0.45, ease: EASE }}
        className="glass-strong ring-gradient relative max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 sm:p-8"
      >
        <button
          ref={close}
          type="button"
          onClick={onClose}
          aria-label="Close domain details"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-muted transition-colors hover:text-ink"
        >
          <IconClose />
        </button>

        <div className="group">
          <SectorPad d={d} big />
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.35 }}>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            Domain {String(index + 1).padStart(2, "0")} of {domains.length} · {d.tagline}
          </p>
          <h3 id="sector-title" className="mt-1.5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {d.title}
          </h3>
          <p className="mt-3 leading-relaxed text-muted">{d.blurb}</p>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {d.tracks.map((tr) => (
              <div key={tr.name} className="rounded-2xl border border-white/5 bg-white/[0.025] p-3.5">
                <div className="font-display text-sm font-semibold text-ink">{tr.name}</div>
                <div className="mt-1 text-xs leading-relaxed text-muted">{tr.detail}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {d.stack.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>

          {leads.length > 0 && (
            <div className="mt-6 border-t border-white/5 pt-5">
              <div className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-subtle">
                Domain Leads &amp; Co-Leads
              </div>
              <div className="flex flex-wrap gap-2.5">
                {leads.map((m) => (
                  <div key={m.id} className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-3">
                    <Avatar name={m.name} src={m.photo} className="h-7 w-7 text-[9px]" rounded="rounded-full" />
                    <div className="leading-tight">
                      <div className="text-xs font-medium text-ink">{m.name}</div>
                      <div className="text-[10px] text-accent">{m.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                setTimeout(() => scrollToId("events"), 60);
              }}
            >
              See Events Racetrack <IconArrow className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                onClose();
                setTimeout(() => scrollToId("team"), 60);
              }}
            >
              View Crew Profiles
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Section 03: GDG-inspired showcase of the four official club domains:
 * Tech, Graphics, Socials & Content, and Events & PR.
 */
export default function TechArchipelago({ members = [] }: { members?: Member[] }) {
  const [selected, setSelected] = useState<Domain | null>(null);
  const onClose = useCallback(() => setSelected(null), []);

  const leadsFor = useMemo(() => {
    const map = new Map<string, Member[]>();
    for (const d of domains) {
      map.set(
        d.id,
        members.filter((m) => m.group === "core" && d.leadKeywords.test(m.role)),
      );
    }
    return map;
  }, [members]);

  return (
    <section id="domains" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <div className="flex flex-col items-start justify-between gap-x-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Sector 03 · Club Domains"
          cmd="ls ./domains --official"
          title={
            <>
              Four pillars. <span className="text-gradient">Endless builds.</span>
            </>
          }
          sub="Everything at The CodeBreakers runs across four dedicated domains: Tech, Graphics, Socials & Content, and Events & PR."
        />
        <Reveal className="mb-10 hidden md:mb-16 md:block">
          <div className="glass flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Click any domain to inspect tracks &amp; leads
          </div>
        </Reveal>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {domains.map((d, i) => {
          const leads = leadsFor.get(d.id) ?? [];
          return (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: i * 0.08, ease: EASE }}
            >
              <motion.button
                layoutId={`domain-card-${d.id}`}
                type="button"
                data-cursor-label="INSPECT"
                onClick={() => setSelected(d)}
                onPointerMove={spot}
                aria-haspopup="dialog"
                className="glass spotlight ring-gradient group relative flex h-full w-full flex-col justify-between rounded-3xl p-6 text-left transition-[translate] duration-300 hover:-translate-y-1 sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-accent">
                        DOMAIN 0{i + 1} · {d.tagline}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{d.title}</h3>
                    </div>
                    <div className="hidden sm:block">
                      <SectorPad d={d} />
                    </div>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-muted">{d.blurb}</p>

                  {/* Sub-tracks mini bento */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {d.tracks.map((tr) => (
                      <div key={tr.name} className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2">
                        <div className="truncate font-mono text-[11px] font-semibold text-ink/90">{tr.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {d.stack.slice(0, 4).map((s) => (
                      <span key={s} className="chip">{s}</span>
                    ))}
                  </div>
                  <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                    {leads.length ? `${leads.length} leads · ` : ""}Explore{" "}
                    <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <DomainPanel
            d={selected}
            index={domains.findIndex((x) => x.id === selected.id)}
            leads={leadsFor.get(selected.id) ?? []}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
