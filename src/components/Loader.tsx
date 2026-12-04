"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { ClubLogoMark } from "./ui/Icons";

const FULL_MS = 1150;
const QUICK_MS = 450;
const EASE = [0.22, 1, 0.36, 1] as const;

type Mode = "pending" | "full" | "quick" | "still";

/**
 * Minimal, editorial brand reveal curtain: shows the official {/} emblem, club name,
 * and a crisp loading hairline before sliding away smoothly.
 */
export default function Loader() {
  const [mode, setMode] = useState<Mode>("pending");
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0);
  const scaleX = useTransform(progress, (v) => v / 100);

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
      const t = setTimeout(finish, 260);
      return () => clearTimeout(t);
    }
    const total = mode === "full" ? FULL_MS : QUICK_MS;
    const anim = animate(progress, 100, { duration: total / 1000, ease: [0.22, 1, 0.36, 1] });
    const end = setTimeout(finish, total + 140);
    return () => {
      anim.stop();
      clearTimeout(end);
    };
  }, [mode, finish, progress]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          id="tcb-loader"
          key="loader"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-canvas px-6"
          role="status"
          aria-live="polite"
          aria-label="Loading The CodeBreakers Club"
        >
          <noscript>
            <style>{"#tcb-loader{display:none!important}"}</style>
          </noscript>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-surface p-2.5"
            >
              <ClubLogoMark className="h-full w-full" />
            </motion.div>

            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              The CodeBreakers
            </h2>
            <p className="mt-1.5 text-xs tracking-wide text-muted">
              Ramdeobaba University · Nagpur
            </p>

            {mode !== "still" && (
              <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full origin-left bg-accent"
                  style={{ scaleX }}
                />
              </div>
            )}
          </motion.div>

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-6 right-6 text-xs text-subtle transition-colors hover:text-ink"
          >
            Skip →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
