"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { domains, site } from "@/data/site";
import TorchReveal from "./TorchReveal";
import { ClubLogoMark, IconArrow, IconArrowDown } from "./ui/Icons";
import type { Pointer } from "./three/Mascot";

const HeroScene = dynamic(() => import("./three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-end pb-24 lg:place-items-center lg:pb-0 lg:pl-[45%]">
      <div className="h-36 w-36 animate-pulse rounded-full bg-accent/10 blur-2xl" />
    </div>
  ),
});

const lines = [
  "Hey! I'm TCB's mascot.",
  "Click me to spin around.",
  "Check the 2K23–2K26 years on the back of my hoodie.",
  "Scroll down for the 3D Events Grand Prix.",
  "Tech · Graphics · Socials & Content · Events & PR",
];

export default function Hero({ session }: { session: string }) {
  const ref = useRef<HTMLElement>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const [bubble, setBubble] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const [showBack, setShowBack] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -26]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const t = setTimeout(() => setShowBubble(true), 1200);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearTimeout(t);
    };
  }, []);

  const onPoke = useCallback(() => {
    setShowBubble(true);
    setBubble((b) => (b + 1) % lines.length);
  }, []);

  return (
    <section ref={ref} id="top" className="relative isolate w-full overflow-hidden lg:h-[100svh] lg:min-h-[660px]">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="pointer-events-none relative z-10 mx-auto flex max-w-7xl flex-col justify-start px-5 pt-28 sm:px-8 lg:h-full lg:justify-center lg:pt-16"
      >
        <div className="pointer-events-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass mb-6 inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-3.5 text-xs text-muted"
          >
            <ClubLogoMark className="h-5 w-5" />
            <span>{site.college}</span>
            <span className="text-white/20">·</span>
            <span className="font-mono text-[11px] text-accent">{session.replace("-", "–")}</span>
          </motion.div>

          <h1 className="section-title text-[12.5vw] leading-[0.95] tracking-[-0.038em] sm:text-7xl lg:text-[5.4rem]">
            {["Breaking", "Codes,"].map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.2em] inline-block text-gradient-soft"
                initial={{ opacity: 0, y: 26, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.14 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                {w}
              </motion.span>
            ))}
            <br />
            {["Creating", "Minds."].map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.2em] inline-block text-gradient"
                initial={{ opacity: 0, y: 26, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.28 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                {w}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-[1.12rem]"
          >
            A student-led community at RBU Nagpur building software, hosting hackathons, and creating across Tech,
            Graphics, Socials &amp; Content, and Events &amp; PR.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a href="#domains" className="btn-primary">
              Explore domains <IconArrow className="h-4 w-4" />
            </a>
            <a href="#events" className="btn-ghost">
              Events Grand Prix
            </a>
            <a href="#team" className="btn-ghost">
              Meet the team
            </a>
          </motion.div>

          {/* Understated domains + eras quick reference strip */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 hidden max-w-xl flex-wrap items-center gap-2 border-t border-white/8 pt-6 lg:flex"
          >
            {domains.map((d) => (
              <a
                key={d.id}
                href="#domains"
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-muted transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06] hover:text-ink"
              >
                {d.title}
              </a>
            ))}
            <span className="mx-1 text-white/15">|</span>
            {site.hoodieYears.map((yr) => (
              <a
                key={yr}
                href="#history"
                className="font-mono text-[11px] text-subtle transition duration-200 hover:text-accent"
              >
                {yr}
              </a>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Interactive 3D Mascot */}
      <motion.div
        style={{ y: stageY, scale: stageScale }}
        className="relative mx-auto mt-2 h-[min(108vw,470px)] w-full max-w-md lg:absolute lg:inset-0 lg:mt-0 lg:h-auto lg:max-w-none"
      >
        <TorchReveal className="absolute inset-0 lg:left-[36%]" />
        <HeroScene pointer={pointer} onPoke={onPoke} showBack={showBack} />

        <motion.button
          type="button"
          onClick={() => setShowBack((b) => !b)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className="glass absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-muted transition hover:border-white/25 hover:text-ink lg:bottom-8 lg:left-auto lg:right-[7%] lg:translate-x-0"
        >
          {showBack ? "Show front ↻" : "View 2K23–2K26 hoodie back ↻"}
        </motion.button>

        <AnimatePresence mode="wait">
          {showBubble && (
            <motion.div
              key={bubble}
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="glass-strong pointer-events-none absolute left-1/2 top-[2%] z-10 -translate-x-1/2 whitespace-nowrap rounded-2xl rounded-bl-sm px-4 py-2 text-xs font-medium sm:text-sm lg:left-auto lg:right-[4%] lg:top-[10%] lg:translate-x-0 xl:right-[6%]"
            >
              {lines[bubble]}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <a
        href="#about"
        className="group absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-subtle transition hover:text-muted lg:flex"
      >
        Scroll to explore
        <span className="grid h-9 w-6 place-items-start justify-center rounded-full border border-white/15 pt-1.5 transition group-hover:border-accent/40">
          <motion.span
            animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          >
            <IconArrowDown className="h-3 w-3" />
          </motion.span>
        </span>
      </a>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-canvas to-transparent lg:h-36" />
    </section>
  );
}
