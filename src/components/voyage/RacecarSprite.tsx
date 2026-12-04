/**
 * Top-down TCB-01 open-wheel racecar SVG sprite pointing right (+x) so the circuit
 * controller rotates it along the track tangent as the visitor scrolls.
 * Matches the club's deep navy + cyan + white livery and spiky-crested mascot driver.
 */
export default function RacecarSprite({ className = "", trail = true }: { className?: string; trail?: boolean }) {
  return (
    <svg viewBox="-86 -30 130 60" className={`overflow-visible ${className}`} aria-hidden>
      {/* ground-effect telemetry pulse */}
      <ellipse className="race-aura fill-none stroke-accent/35" cx="2" cy="0" rx="34" ry="16" strokeWidth="1" />
      <ellipse className="race-aura race-aura-2 fill-none stroke-accent/20" cx="2" cy="0" rx="34" ry="16" strokeWidth="1" />

      {/* aero slipstream + DRS exhaust plume */}
      {trail && (
        <g className="race-slipstream" strokeLinecap="round" fill="none">
          <path d="M-26 -14 L-82 -17" className="stroke-accent/40" strokeWidth="1.2" strokeDasharray="6 6" />
          <path d="M-26 14 L-82 17" className="stroke-accent/40" strokeWidth="1.2" strokeDasharray="6 6" />
          <path d="M-28 0 L-76 0" className="stroke-ink/25" strokeWidth="1.4" strokeDasharray="4 7" />
        </g>
      )}
      <path d="M-30 -3.2 L-47 0 L-30 3.2 Z" className="race-flame fill-accent/85" />

      {/* rear tires */}
      <rect x="-24" y="-20" width="14" height="7.5" rx="2.2" fill="#0d1117" stroke="#253447" strokeWidth="0.9" />
      <rect x="-24" y="12.5" width="14" height="7.5" rx="2.2" fill="#0d1117" stroke="#253447" strokeWidth="0.9" />
      <line x1="-19" y1="-20" x2="-15" y2="-20" className="stroke-accent" strokeWidth="1.4" />
      <line x1="-19" y1="20" x2="-15" y2="20" className="stroke-accent" strokeWidth="1.4" />

      {/* front tires */}
      <rect x="10" y="-19" width="12.5" height="6.8" rx="2" fill="#0d1117" stroke="#253447" strokeWidth="0.9" />
      <rect x="10" y="12.2" width="12.5" height="6.8" rx="2" fill="#0d1117" stroke="#253447" strokeWidth="0.9" />
      <line x1="14.5" y1="-19" x2="18" y2="-19" className="stroke-accent" strokeWidth="1.4" />
      <line x1="14.5" y1="19" x2="18" y2="19" className="stroke-accent" strokeWidth="1.4" />

      {/* suspension wishbones */}
      <path d="M16 -12.5 L12 -4 M16 12.5 L12 4 M-17 -12.5 L-13 -5 M-17 12.5 L-13 5" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />

      {/* rear wing */}
      <rect x="-30" y="-15" width="7" height="30" rx="1.8" className="fill-accent" />
      <rect x="-31" y="-16" width="8.5" height="2.4" rx="1" fill="#0b131f" />
      <rect x="-31" y="13.6" width="8.5" height="2.4" rx="1" fill="#0b131f" />
      {/* rear telemetry light */}
      <circle cx="-30.5" cy="0" r="1.5" className="fill-highlight" />

      {/* underfloor carbon tray */}
      <path d="M-22 -11.5 L8 -10.5 L12 -6 L12 6 L8 10.5 L-22 11.5 Z" fill="#0a1019" stroke="#1e293b" strokeWidth="0.8" />

      {/* cyan aero sidepods */}
      <path d="M-15 -11.5 Q0 -12.5 8 -8 L6 -4.5 L-15 -5 Z" fill="#10C4CF" />
      <path d="M-15 11.5 Q0 12.5 8 8 L6 4.5 L-15 5 Z" fill="#10C4CF" />

      {/* main deep-navy chassis & sculpted nose cone */}
      <path
        d="M34 0 C28 -3.8 14 -5.2 2 -5.8 L-23 -4.5 L-25 0 L-23 4.5 L2 5.8 C14 5.2 28 3.8 34 0 Z"
        fill="#071D30"
        stroke="#10C4CF"
        strokeWidth="1"
      />
      {/* crisp white center racing spine */}
      <path d="M31 0 L-22 0" stroke="#F4F8FA" strokeWidth="2.2" strokeLinecap="round" opacity="0.92" />

      {/* front wing */}
      <path d="M27 -17.5 L35.5 -14 L38 0 L35.5 14 L27 17.5 L25 14.5 L29 0 L25 -14.5 Z" fill="#10C4CF" stroke="#F4F8FA" strokeOpacity="0.45" strokeWidth="0.7" />
      <rect x="26.5" y="-18.2" width="10" height="2.2" rx="1" fill="#0b131f" />
      <rect x="26.5" y="16" width="10" height="2.2" rx="1" fill="#0b131f" />

      {/* cockpit, halo & spiky-teal-crested mascot helmet */}
      <ellipse cx="-2" cy="0" rx="5.5" ry="3.8" fill="#060c14" />
      <circle cx="-2" cy="0" r="3.2" fill="#F4F8FA" />
      {/* spiky teal crest on helmet */}
      <path d="M-5.5 -1.4 L-2.5 0 L-5.5 1.4 L-1.5 2 L1.5 0 L-1.5 -2 Z" fill="#25b6ac" />
      {/* dark visor + halo bar */}
      <path d="M0.3 -2.2 A2.8 2.8 0 0 1 0.3 2.2" fill="none" stroke="#0f2436" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M-4 -3.2 Q3 -3.8 6.5 0 Q3 3.8 -4 3.2" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}
