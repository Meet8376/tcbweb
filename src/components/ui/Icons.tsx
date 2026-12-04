import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = {
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IconArrow = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconArrowDown = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M12 5v14M6 13l6 6 6-6" /></svg>
);
export const IconChevron = (p: P & { dir?: "left" | "right" }) => {
  const { dir = "right", ...rest } = p;
  return (
    <svg viewBox="0 0 24 24" {...base} {...rest}>
      <path d={dir === "right" ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
    </svg>
  );
};
export const IconMenu = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const IconClose = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export const IconInstagram = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
export const IconLinkedIn = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={20} height={20} {...p}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9z" />
  </svg>
);
export const IconX = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={20} height={20} {...p}>
    <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z" />
  </svg>
);
export const IconGitHub = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width={20} height={20} {...p}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);

/* Domain icons */
export function DomainIcon({ name, ...p }: P & { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    web: (<><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01M9 14l-2 2 2 2M15 14l2 2-2 2" /></>),
    cp: (<><path d="M4 17l6-6-6-6M12 19h8" /></>),
    ml: (<><circle cx="6" cy="6" r="2.2" /><circle cx="18" cy="6" r="2.2" /><circle cx="12" cy="18" r="2.2" /><circle cx="12" cy="10" r="2.2" /><path d="M7.8 7.2l2.4 1.6M16.2 7.2l-2.4 1.6M12 12.2v3.6" /></>),
    chain: (<><rect x="2.5" y="8" width="9" height="8" rx="4" /><rect x="12.5" y="8" width="9" height="8" rx="4" /></>),
    design: (<><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></>),
    content: (<><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>),
    events: (<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M8 15h3" /></>),
    social: (<><path d="M3 11l15-6v14L3 13z" /><path d="M7 13v4a2 2 0 0 0 4 0v-3" /></>),
  };
  return (
    <svg viewBox="0 0 24 24" {...base} width={24} height={24} {...p}>
      {paths[name] ?? paths.web}
    </svg>
  );
}

/** Official TCB `{/}` split-badge club logo mark. */
export function ClubLogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden>
      <path
        d="M20 10H59L36 82H20C15.5817 82 12 78.4183 12 74V18C12 13.5817 15.5817 10 20 10Z"
        fill="#10C4CF"
      />
      <path
        d="M40.5 24.5H36C31.5 24.5 29.5 27 29.5 31.5V39.5C29.5 43.2 27.6 45.2 23.5 46C27.6 46.8 29.5 48.8 29.5 52.5V60.5C29.5 65 31.5 67.5 36 67.5H38.5"
        stroke="#F4F8FA"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M65 18H80C84.4183 18 88 21.5817 88 26V82C88 86.4183 84.4183 90 80 90H42L65 18Z"
        fill="#071D30"
        stroke="rgb(255 255 255 / 0.24)"
        strokeWidth="2"
      />
      <path
        d="M59.5 32.5H64C68.5 32.5 70.5 35 70.5 39.5V47.5C70.5 51.2 72.4 53.2 76.5 54C72.4 54.8 70.5 56.8 70.5 60.5V68.5C70.5 73 68.5 75.5 64 75.5H57.5"
        stroke="#F4F8FA"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className = "", showSub = false }: { className?: string; showSub?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] p-1 shadow-[0_0_24px_-6px_rgb(19_205_206/0.45)]">
        <ClubLogoMark className="h-full w-full" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
          TheCode<span className="text-accent">Breakers</span>
        </span>
        {showSub && (
          <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-subtle">
            RBU Nagpur
          </span>
        )}
      </span>
    </span>
  );
}
