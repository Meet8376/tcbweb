"use client";

import { motion, type HTMLMotionProps } from "motion/react";

export default function Reveal({
  delay = 0,
  y = 22,
  children,
  ...rest
}: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  return (
    <motion.div
      // Apple-style crisp glide: weighted easing without heavy blur/clip artifacts.
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.78, delay, ease: [0.16, 1, 0.3, 1] }}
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
