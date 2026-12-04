"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * A section title that starts dim and gets "lit" by a beam of light as it scrolls up
 * through the screen (see .torch-title in globals.css). It also leans slightly with
 * scroll speed, like liquid catching up.
 */
export default function TorchTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.4"] });
  const beam = useTransform(scrollYProgress, [0, 1], ["100%", "0%"]);

  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), { damping: 40, stiffness: 260 });
  const skew = useTransform(speed, [-2500, 0, 2500], [2.5, 0, -2.5], { clamp: true });

  return (
    <motion.h2
      ref={ref}
      className={`torch-title ${className}`}
      style={reduce ? { backgroundPositionX: "0%" } : { backgroundPositionX: beam, skewY: skew }}
    >
      {children}
    </motion.h2>
  );
}
