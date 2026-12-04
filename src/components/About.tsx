"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { domains, site } from "@/data/site";
import type { Stat } from "@/lib/content/types";
import CountUp from "./ui/CountUp";
import { DomainIcon } from "./ui/Icons";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

export default function About({ stats }: { stats: Stat[] }) {
  const [kind, setKind] = useState<"all" | "tech" | "non-tech">("all");
  const list = domains.filter((d) => kind === "all" || d.kind === kind);

  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <SectionHeading
        eyebrow="Who we are"
        cmd="whoami"
        title={
          <>
            Not just a club. <span className="text-gradient">A community that ships.</span>
          </>
        }
        sub={site.about}
      />

      {/* stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div onPointerMove={spot} className="glass spotlight group h-full rounded-3xl p-5 md:p-6">
              <div className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
                <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} />
              </div>
              <div className="mt-2 text-sm font-medium text-ink/90">{s.label}</div>
              <div className="mt-0.5 font-mono text-[11px] text-subtle">{s.sub}</div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* domains */}
      <div className="mt-24 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <Reveal>
          <span className="eyebrow">Domains</span>
          <h3 className="section-title mt-3 text-3xl text-gradient-soft md:text-4xl">Find your corner of TCB.</h3>
        </Reveal>
        <div className="glass flex rounded-full p-1 text-sm">
          {(["all", "tech", "non-tech"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`relative rounded-full px-4 py-1.5 capitalize transition-colors ${kind === k ? "text-canvas" : "text-muted hover:text-ink"}`}
            >
              {kind === k && (
                <motion.span layoutId="domain-pill" className="absolute inset-0 -z-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="relative">{k === "all" ? "All" : k === "tech" ? "Tech" : "Non-tech"}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="mt-8 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((d, i) => (
            <motion.div
              layout
              key={d.title}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
              onPointerMove={spot}
              className={`glass spotlight group relative overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 ${
                kind === "all" && (i === 0 || i === 5) ? "lg:col-span-2" : ""
              }`}
            >
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
                style={{ background: d.accent }}
              />
              <div
                className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10"
                style={{ background: `${d.accent}1f`, color: d.accent }}
              >
                <DomainIcon name={d.icon} />
              </div>
              <div className="mt-5 flex items-center gap-2">
                <h4 className="font-display text-xl font-semibold tracking-tight">{d.title}</h4>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d.blurb}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {d.stack.map((s) => (
                  <span key={s} className="chip">{s}</span>
                ))}
              </div>
              <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-wider text-subtle">{d.kind}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
