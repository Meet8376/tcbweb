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

const EASE = [0.16, 1, 0.3, 1] as const;

function DomainPanel({
  d,
  leads,
  onClose,
}: {
  d: Domain;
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
      transition={{ duration: 0.22 }}
    >
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-canvas/80 backdrop-blur-md" />
      <motion.div
        layoutId={`domain-card-${d.id}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="domain-title"
        data-lenis-prevent
        transition={{ duration: 0.42, ease: EASE }}
        className="glass-strong relative max-h-[88svh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl p-6 sm:p-8"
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

        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/25 bg-azure text-accent">
            <DomainIcon name={d.icon} width={24} height={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-accent">{d.tagline}</p>
            <h3 id="domain-title" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {d.title}
            </h3>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.3 }}>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{d.blurb}</p>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {d.tracks.map((tr, idx) => (
              <motion.div
                key={tr.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 + idx * 0.05, ease: EASE }}
                className="rounded-2xl border border-white/8 bg-white/[0.025] p-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.04]"
              >
                <div className="font-display text-sm font-semibold text-ink">{tr.name}</div>
                <div className="mt-1 text-xs leading-relaxed text-muted">{tr.detail}</div>
              </motion.div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {d.stack.map((s) => (
              <span key={s} className="chip">{s}</span>
            ))}
          </div>

          {leads.length > 0 && (
            <div className="mt-6 border-t border-white/8 pt-5">
              <div className="mb-3 text-xs font-medium text-subtle">Leads &amp; Co-Leads</div>
              <div className="flex flex-wrap gap-2">
                {leads.map((m) => (
                  <div key={m.id} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-3">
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
              See events <IconArrow className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                onClose();
                setTimeout(() => scrollToId("team"), 60);
              }}
            >
              Meet the team
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/**
 * GDG-inspired showcase of the four club domains:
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
          eyebrow="Domains"
          title={
            <>
              Four wings. <span className="text-gradient">One community.</span>
            </>
          }
          sub="Four student-run wings—Tech, Graphics, Socials & Content, and Events & PR—working side by side on everything we put out."
        />
        <Reveal className="mb-10 hidden md:mb-16 md:block">
          <span className="text-xs text-subtle">Select a domain to view tracks &amp; leads</span>
        </Reveal>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {domains.map((d, i) => {
          const leads = leadsFor.get(d.id) ?? [];
          return (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
            >
              <motion.button
                layoutId={`domain-card-${d.id}`}
                type="button"
                onClick={() => setSelected(d)}
                onPointerMove={spot}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                aria-haspopup="dialog"
                className="glass spotlight group relative flex h-full w-full flex-col justify-between rounded-3xl p-6 text-left transition-colors duration-300 hover:border-white/22 sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-medium text-accent">{d.tagline}</span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{d.title}</h3>
                    </div>
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-accent transition-colors group-hover:border-accent/40 group-hover:bg-azure">
                      <DomainIcon name={d.icon} width={22} height={22} />
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted">{d.blurb}</p>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {d.tracks.map((tr) => (
                      <div key={tr.name} className="rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
                        <div className="truncate text-xs font-medium text-ink/90">{tr.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                  <div className="flex -space-x-2">
                    {leads.slice(0, 4).map((m) => (
                      <Avatar
                        key={m.id}
                        name={m.name}
                        src={m.photo}
                        className="h-7 w-7 border-2 border-surface text-[8px]"
                        rounded="rounded-full"
                      />
                    ))}
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-accent">
                    Explore domain <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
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
            leads={leadsFor.get(selected.id) ?? []}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
