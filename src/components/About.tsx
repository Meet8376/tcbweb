"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { domains, site } from "@/data/site";
import type { Stat } from "@/lib/content/types";
import CountUp from "./ui/CountUp";
import Reveal, { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

const highlights = [
  {
    src: "https://thecodebreakers2k25.vercel.app/carousel/tcb_1.webp",
    tag: "Workshops & Hackathons",
    title: "24-hour coding sprints & technical workshops",
  },
  {
    src: "https://thecodebreakers2k25.vercel.app/carousel/tcb_11.webp",
    tag: "Campus Community",
    title: "Cross-domain teams shipping projects together",
  },
];

export default function About({ stats }: { stats: Stat[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const photoScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.03, 1]);
  const photoY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  return (
    <section ref={sectionRef} id="about" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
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
        {/* Hero Bento card with scroll-scrubbed campus photograph */}
        <Reveal className="lg:col-span-5">
          <motion.div
            onPointerMove={spot}
            whileHover={{ y: -3 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="glass spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl"
          >
            <div className="relative h-60 w-full overflow-hidden sm:h-72">
              <motion.img
                style={{ scale: photoScale, y: photoY }}
                src="https://thecodebreakers2k25.vercel.app/carousel/tcb_7.webp"
                alt="The CodeBreakers Club community on campus"
                className="h-full w-full object-cover will-change-transform"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/35 to-transparent" />
              <div className="glass absolute left-4 top-4 rounded-full px-3 py-1 font-mono text-[11px] text-ink/90">
                RBU Nagpur · Campus Community
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Built by students, for campus
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  From coding competitions and open-source builds to hands-on AI workshops and technical support across
                  campus, TCB brings builders and creators together.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
                {domains.map((d) => (
                  <a
                    key={d.id}
                    href="#domains"
                    className="chip transition duration-200 hover:border-accent/45 hover:bg-white/[0.08] hover:text-ink"
                  >
                    {d.title}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </Reveal>

        {/* Right Bento grid: 4 telemetry stat cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <motion.div
                onPointerMove={spot}
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="glass spotlight group flex h-full flex-col justify-between rounded-3xl p-5 md:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="h-1 w-8 rounded-full bg-accent/55 transition-all duration-500 group-hover:w-14 group-hover:bg-accent" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">0{i + 1}</span>
                </div>
                <div className="my-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
                  <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div>
                  <div className="text-sm font-medium text-ink/95">{s.label}</div>
                  {s.sub && <div className="mt-0.5 text-xs text-subtle">{s.sub}</div>}
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>

        {/* Bottom 2-up Apple-style Bento visual strip */}
        {highlights.map((h, i) => (
          <Reveal key={h.src} delay={0.12 + i * 0.08} className="lg:col-span-6">
            <motion.div
              onPointerMove={spot}
              whileHover={{ y: -3 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="glass spotlight group relative h-52 overflow-hidden rounded-3xl sm:h-60"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={h.src}
                alt={h.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">{h.tag}</div>
                <div className="mt-1 font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
                  {h.title}
                </div>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
