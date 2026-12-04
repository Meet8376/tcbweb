import type Lenis from "lenis";

declare global {
  interface Window {
    /** Set by <SmoothScroll /> so other components can scroll through Lenis. */
    tcbLenis?: Lenis;
  }
}

/** Smoothly scroll to a section by id, through Lenis when it's running. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.tcbLenis) window.tcbLenis.scrollTo(el, { offset: -20 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Ask the Team section to open a member's profile card. */
export const OPEN_MEMBER = "tcb:open-member";
/** Ask the command palette to open. */
export const OPEN_PALETTE = "tcb:open-palette";
