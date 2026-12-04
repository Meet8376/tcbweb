"use client";

import { site } from "@/data/site";
import type { Stat } from "@/lib/content/types";
import CountUp from "./ui/CountUp";
import { ClubLogoMark } from "./ui/Icons";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

export default function About({ stats }: { stats: Stat[] }) {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <SectionHeading
        eyebrow="Sector 02 · Club Telemetry"
        cmd="whoami"
        title={
          <>
            Not just a club. <span className="text-gradient">A community that ships.</span>
          </>
        }
        sub={site.about}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Featured Club Identity Bento Card */}
        <Reveal className="lg:col-span-5">
          <div
            onPointerMove={spot}
            className="glass-strong spotlight ring-gradient relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 md:p-8"
          >
            <ClubLogoMark className="pointer-events-none -right-6 -top-6 absolute h-40 w-40 opacity-[0.07]" />
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/25 bg-azure p-1.5">
                  <ClubLogoMark className="h-full w-full" />
                </span>
                <div>
                  <div className="font-display text-lg font-semibold leading-tight">{site.name}</div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-accent">{site.college}</div>
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                Founded by student engineers and designers, TCB bridges classroom theory and production builds through
                flagship hackathons, hands-on workshops, competitive programming sprints, and collaborative design.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/5 pt-5">
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent">Tech Wing</div>
                <div className="mt-1 text-xs text-muted">Web · CP · ML · Blockchain</div>
              </div>
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-gold">Creative Wing</div>
                <div className="mt-1 text-xs text-muted">Design · Content · Events · Socials</div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 4 Live Telemetry Stat Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div
                onPointerMove={spot}
                className="glass spotlight group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 md:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                    METRIC {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h-1.5 w-8 rounded-full bg-accent/35 transition-colors group-hover:bg-accent" />
                </div>
                <div className="my-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
                  <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div>
                  <div className="text-sm font-medium text-ink/90">{s.label}</div>
                  {s.sub && <div className="mt-0.5 font-mono text-[11px] text-subtle">{s.sub}</div>}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
