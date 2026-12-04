"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      anchors: { offset: -20 },
      smoothWheel: true,
    });
    window.tcbLenis = lenis;
    return () => {
      if (window.tcbLenis === lenis) delete window.tcbLenis;
      lenis.destroy();
    };
  }, []);
  return null;
}
