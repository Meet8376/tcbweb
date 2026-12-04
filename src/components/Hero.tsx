"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import TorchReveal from "./TorchReveal";
import { ClubLogoMark, IconArrow, IconArrowDown } from "./ui/Icons";
import type { Pointer } from "./three/Mascot";

const HeroScene = dynamic(() => import("./three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-end pb-24 lg:place-items-center lg:pb-0 lg:pl-[45%]">
      <div className="h-40 w-40 animate-pulse rounded-full bg-accent/15 blur-2xl" />
    </div>
  ),
});

const lines = [
  "Breaking Codes, Creating Minds 🚀",
  "Tech · Graphics · Socials & Content · Events & PR",
  "Check the back of my hoodie for 2K23–2K26!",
  "Scroll to drive the 2D TCB-01 racetrack 🏎️",
  "54+ builders across RBU Nagpur",
  "Click me for a 360° spin!",
];

type ConsoleTab = "domains" | "telemetry" | "legacy";

const CONSOLE_DATA: Record<ConsoleTab, { label: string; cmd: string; rows: [string, string][] }> = {
  domains: {
    label: "Domains",
    cmd: "tcb domains --list",
    rows: [
      ["01 Tech", "Web · CP · ML/AI · Blockchain"],
      ["02 Graphics", "Brand Systems · UI/UX · 3D · Motion"],
      ["03 Socials & Content", "Editorial · Scripts · Reels · Campaigns"],
      ["04 Events & PR", "Hackathons · Carnivals · Outreach · Ops"],
    ],
  },
  telemetry: {
    label: "Telemetry",
    cmd: "tcb stats --live",
    rows: [
      ["Hackathons", "Hacksphere 2.0 (800+ devs, 279 teams)"],
      ["Workshops", "Code Construct AI · Git & Dev sessions"],
      ["Placements", "50+ LPA top offer · 16+ verified offers"],
      ["Chapter", "Ramdeobaba University · Nagpur"],
    ],
  },
  legacy: {
    label: "Hoodie Years",
    cmd: "git tag --sort=-v:refname",
    rows: [
      ["2K26", "3D Showcase · Code Construct AI"],
      ["2K25", "Hacksphere 2.0 · Carnival Carousel"],
      ["2K24", "Web3 · FizzBuzz 2.0 · 6 Companies Challenge"],
      ["2K23", "Founding Competitive Coding Cohort"],
    ],
  },
};

function InteractiveConsole() {
  const [tab, setTab] = useState<ConsoleTab>("domains");
  const cur = CONSOLE_DATA[tab];

  return (
    <div className="glass-strong ring-gradient w-full max-w-lg overflow-hidden rounded-2xl font-mono text-[12px]">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 text-[11px] text-subtle">~/tcb-cli</span>
        </div>
        <div className="flex gap-1">
          {(Object.keys(CONSOLE_DATA) as ConsoleTab[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-md px-2 py-0.5 text-[10.5px] transition-colors ${
                tab === k ? "bg-accent/20 text-accent" : "text-subtle hover:text-ink"
              }`}
            >
              {CONSOLE_DATA[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 px-4 py-3.5">
        <div className="text-ink/90">
          <span className="text-accent">➜</span> <span className="text-muted">~</span> {cur.cmd}
          <span className="ml-1 inline-block h-3.5 w-[7px] translate-y-0.5 animate-blink bg-accent" />
        </div>
        <div className="space-y-1 pt-0.5">
          {cur.rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 text-[11.5px]">
              <span className="shrink-0 font-semibold text-accent">{k}</span>
              <span className="truncate text-right text-muted">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Hero({ session }: { session: string }) {
  const ref = useRef<HTMLElement>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const [bubble, setBubble] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const t = setTimeout(() => setShowBubble(true), 1400);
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
    <section ref={ref} id="top" className="relative isolate w-full overflow-hidden lg:h-[100svh] lg:min-h-[680px]">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none relative z-10 mx-auto flex max-w-7xl flex-col justify-start px-5 pt-28 sm:px-8 lg:h-full lg:justify-center lg:pt-16">
        <div className="pointer-events-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-surface/75 py-1.5 pl-2 pr-3.5 text-xs text-muted backdrop-blur"
          >
            <ClubLogoMark className="h-5 w-5" />
            <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
              Session {session.replace("-", " – ")}
            </span>
            <span>{site.college}</span>
          </motion.div>

          <h1 className="section-title text-[12.5vw] leading-[0.92] sm:text-7xl lg:text-[5.25rem]">
            {["Breaking", "Codes,"].map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.22em] inline-block text-gradient-soft"
                initial={{ opacity: 0, y: 40, rotateX: -60 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            ))}
            <br />
            {["Creating", "Minds."].map((w, i) => (
              <motion.span
                key={w}
                className="mr-[0.22em] inline-block text-gradient"
                initial={{ opacity: 0, y: 40, rotateX: -60 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.9, delay: 0.46 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-5 max-w-lg text-base text-muted sm:text-lg"
          >
            Official showcase of {site.name} — uniting{" "}
            <span className="text-ink">Tech, Graphics, Socials &amp; Content, and Events &amp; PR</span> at RBU Nagpur.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a href="#domains" className="btn-primary">
              Explore 4 Domains <IconArrow className="h-4 w-4" />
            </a>
            <a href="#events" className="btn-ghost">
              Events Racetrack
            </a>
            <a href="#history" className="btn-ghost">
              Club History
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05 }}
            className="mt-8 hidden lg:block"
          >
            <InteractiveConsole />
          </motion.div>
        </div>
      </div>

      {/* Interactive 3D Mascot stage */}
      <div
        data-cursor-label={showBack ? "FRONT VIEW" : "POKE / SPIN"}
        className="relative mx-auto mt-2 h-[min(108vw,470px)] w-full max-w-md lg:absolute lg:inset-0 lg:mt-0 lg:h-auto lg:max-w-none"
      >
        <TorchReveal className="absolute inset-0 lg:left-[36%]" />
        <HeroScene pointer={pointer} onPoke={onPoke} showBack={showBack} />

        {/* Interactive toggle to inspect 2K23–2K26 legacy print on hoodie back */}
        <button
          type="button"
          onClick={() => setShowBack((b) => !b)}
          className="glass absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink transition hover:border-accent/50 hover:text-accent lg:bottom-8 lg:left-auto lg:right-[7%] lg:translate-x-0"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {showBack ? "Show Mascot Front ↻" : "Hoodie Back · 2K23–2K26 ↻"}
        </button>

        <AnimatePresence mode="wait">
          {showBubble && (
            <motion.div
              key={bubble}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="glass pointer-events-none absolute left-1/2 top-[2%] z-10 -translate-x-1/2 whitespace-nowrap rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm font-medium lg:left-auto lg:right-[7%] lg:top-[16%] lg:translate-x-0 xl:right-[9%]"
            >
              {lines[bubble]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-subtle lg:flex"
      >
        Scroll to start the lap
        <span className="grid h-9 w-6 place-items-start justify-center rounded-full border border-white/15 pt-1.5">
          <IconArrowDown className="h-3 w-3 animate-bounce" />
        </span>
      </a>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-canvas to-transparent lg:h-40" />
    </section>
  );
}
