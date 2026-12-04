"use client";

import { domains, site } from "@/data/site";
import type { Stat } from "@/lib/content/types";
import CountUp from "./ui/CountUp";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

export default function About({ stats }: { stats: Stat[] }) {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <SectionHeading
        eyebrow="Who We Are"
        title={
          <>
            Not just a club. <span className="text-gradient">A community that ships.</span>
          </>
        }
        sub={site.about}
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Authentic club photo + mission card */}
        <Reveal className="lg:col-span-5">
          <div
            onPointerMove={spot}
            className="glass spotlight relative flex h-full flex-col overflow-hidden rounded-3xl"
          >
            <div className="relative h-52 w-full overflow-hidden sm:h-60">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://thecodebreakers2k25.vercel.app/carousel/tcb_7.webp"
                alt="The CodeBreakers Club community on campus"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">Built by students, for campus</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  From coding competitions and open-source builds to hands-on AI workshops and technical support across
                  campus, TCB brings builders and creators together.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
                {domains.map((d) => (
                  <a
                    key={d.id}
                    href="#domains"
                    className="chip transition hover:border-accent/40 hover:text-ink"
                  >
                    {d.title}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Clean telemetry stat grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07}>
              <div
                onPointerMove={spot}
                className="glass spotlight group flex h-full flex-col justify-between rounded-3xl p-5 md:p-7"
              >
                <div className="h-1 w-8 rounded-full bg-accent/50 transition-all duration-300 group-hover:w-12 group-hover:bg-accent" />
                <div className="my-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
                  <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div>
                  <div className="text-sm font-medium text-ink/90">{s.label}</div>
                  {s.sub && <div className="mt-0.5 text-xs text-subtle">{s.sub}</div>}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
