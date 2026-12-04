"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { ClubLogoMark } from "./ui/Icons";

const BOOT_LOGS = [
  { code: "SYS.01", msg: "MOUNTING CLUB DOMAINS · TECH · GRAPHICS · SOCIALS&CONTENT · EVENTS&PR" },
  { code: "SYS.02", msg: "SYNCING 54 MEMBER PROFILES & CLUB TENURE ARCHIVE (2K22–2K26)" },
  { code: "SYS.03", msg: "CALIBRATING 3D MASCOT IK & TCB-01 2D RACETRACK TELEMETRY" },
  { code: "READY", msg: "LAUNCHING OFFICIAL TCB SHOWCASE · BREAKING CODES, CREATING MINDS" },
];

const FULL_MS = 2100;
const QUICK_MS = 650;
const EASE = [0.22, 1, 0.36, 1] as const;

type Mode = "pending" | "full" | "quick" | "still";

/**
 * Cyber-telemetry BIOS initial loading screen: displays the assembling {/} club emblem,
 * sweeping circuit traces, streaming initialization logs, and a digital velocity progress bar.
 */
export default function Loader() {
  const [mode, setMode] = useState<Mode>("pending");
  const [logCount, setLogCount] = useState(1);
  const [done, setDone] = useState(false);
  const pct = useMotionValue(0);
  const pctText = useTransform(pct, (v) => String(Math.round(v)).padStart(3, "0"));
  const barWidth = useTransform(pct, (v) => `${v}%`);

  const finish = useCallback(() => {
    setDone(true);
    sessionStorage.setItem("tcb-booted", "1");
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = Boolean(sessionStorage.getItem("tcb-booted"));
    const id = setTimeout(() => setMode(reduce ? "still" : seen ? "quick" : "full"), 0);
    return () => {
      clearTimeout(id);
      root.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (done) document.documentElement.style.overflow = "";
  }, [done]);

  useEffect(() => {
    if (mode === "pending") return;
    if (mode === "still") {
      const t = setTimeout(finish, 320);
      return () => clearTimeout(t);
    }
    const full = mode === "full";
    const total = full ? FULL_MS : QUICK_MS;
    const count = animate(pct, 100, { duration: total / 1000, ease: [0.25, 0.1, 0.25, 1] });
    const stepMs = total / BOOT_LOGS.length;
    const timers = full
      ? BOOT_LOGS.slice(1).map((_, i) => setTimeout(() => setLogCount(i + 2), Math.round(stepMs * (i + 1))))
      : [];
    const end = setTimeout(finish, total + 240);
    return () => {
      count.stop();
      timers.forEach(clearTimeout);
      clearTimeout(end);
    };
  }, [mode, finish, pct]);

  const showConsole = mode === "full" || mode === "quick";
  const visibleCount = mode === "full" ? logCount : BOOT_LOGS.length;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          id="tcb-loader"
          key="loader"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-canvas px-4"
          role="status"
          aria-live="polite"
          aria-label="Booting The CodeBreakers Showcase"
        >
          <noscript>
            <style>{"#tcb-loader{display:none!important}"}</style>
          </noscript>

          {/* Engineering dot-matrix grid & ambient glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(rgb(19 205 206 / 0.16) 1px, transparent 1px), linear-gradient(rgb(255 255 255 / 0.025) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.025) 1px, transparent 1px)",
              backgroundSize: "24px 24px, 72px 72px, 72px 72px",
              maskImage: "radial-gradient(ellipse at center, #000 28%, transparent 78%)",
              WebkitMaskImage: "radial-gradient(ellipse at center, #000 28%, transparent 78%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[64vmin] w-[64vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]"
          />

          {mode === "still" && (
            <div className="relative flex flex-col items-center gap-3">
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-accent/35 bg-azure p-2.5 shadow-[0_0_32px_rgb(19_205_206/0.4)]">
                <ClubLogoMark className="h-full w-full" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-subtle">The CodeBreakers</span>
            </div>
          )}

          {showConsole && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="glass-strong ring-gradient relative w-full max-w-xl overflow-hidden rounded-3xl p-6 sm:p-8"
            >
              {/* Top telemetry header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10.5px] uppercase tracking-[0.2em]">
                <span className="flex items-center gap-2 text-accent">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
                  TCB_SHOWCASE // KERNEL BOOT
                </span>
                <span className="text-subtle">RBU · NAGPUR</span>
              </div>

              {/* Center emblem + rotating telemetry rings */}
              <div className="relative my-7 flex flex-col items-center justify-center sm:my-9">
                <div className="relative grid h-32 w-32 place-items-center">
                  <svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
                    <circle
                      cx="70"
                      cy="70"
                      r="64"
                      fill="none"
                      stroke="rgb(19 205 206 / 0.35)"
                      strokeWidth="1.2"
                      strokeDasharray="16 10 4 10"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="rgb(255 255 255 / 0.14)"
                      strokeWidth="1"
                      strokeDasharray="3 6"
                    />
                  </svg>
                  <motion.div
                    initial={{ scale: 0.72, opacity: 0, rotate: -12 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className="grid h-20 w-20 place-items-center rounded-2xl border border-accent/40 bg-azure p-3 shadow-[0_0_40px_-4px_rgb(19_205_206/0.55)]"
                  >
                    <ClubLogoMark className="h-full w-full" />
                  </motion.div>
                </div>

                <div className="mt-4 text-center">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    TheCode<span className="text-accent">Breakers</span>
                  </h2>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.26em] text-muted">
                    Breaking Codes · Creating Minds
                  </p>
                </div>
              </div>

              {/* Streaming telemetry initialization log */}
              <div className="space-y-1.5 rounded-2xl border border-white/10 bg-canvas/70 p-4 font-mono text-[11px] leading-relaxed">
                {BOOT_LOGS.slice(0, visibleCount).map((entry, idx) => {
                  const isLast = idx === visibleCount - 1;
                  return (
                    <motion.div
                      key={entry.code}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-start gap-2.5"
                    >
                      <span className={`shrink-0 font-semibold ${entry.code === "READY" ? "text-accent" : "text-gold"}`}>
                        [{entry.code}]
                      </span>
                      <span className={isLast ? "text-ink" : "text-muted"}>{entry.msg}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Digital tachometer progress bar */}
              <div className="mt-5 flex items-center gap-4">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-azure-2 via-accent to-white"
                    style={{ width: barWidth }}
                  />
                </div>
                <div className="font-mono text-lg font-semibold tabular-nums text-ink">
                  <motion.span>{pctText}</motion.span>
                  <span className="text-accent">%</span>
                </div>
              </div>
            </motion.div>
          )}

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-6 right-6 rounded-full border border-white/10 bg-surface/60 px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted backdrop-blur transition hover:border-accent/40 hover:text-ink"
          >
            Skip boot →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
