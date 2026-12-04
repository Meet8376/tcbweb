"use client";

import { motion, type HTMLMotionProps } from "motion/react";

export default function Reveal({
  delay = 0,
  y = 28,
  children,
  ...rest
}: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      // Liquid entrance: rises out of a rounded "droplet" mask while un-blurring, then the
      // mask is removed entirely so shadows and popovers are never clipped afterwards.
      initial={{ opacity: 0, y, scaleY: 0.96, filter: "blur(10px)", clipPath: "inset(16% 5% 0% 5% round 64px)" }}
      whileInView={{
        opacity: 1,
        y: 0,
        scaleY: 1,
        filter: "blur(0px)",
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        transitionEnd: { clipPath: "none", filter: "none" },
      }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Sets --mx/--my CSS vars so `.spotlight` glows under the cursor. */
export function spot(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}
