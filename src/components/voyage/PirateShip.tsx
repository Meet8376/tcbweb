/**
 * The one ship of the voyage, seen from above with the bow pointing right (+x), so a parent
 * can rotate it to the route's heading. Colours come from the theme tokens; the sail flutter,
 * wake and ripples are CSS animations (see .voyage-* in globals.css) that switch off with
 * prefers-reduced-motion. Byte stands at the helm.
 */
export default function PirateShip({ className = "", wake = true }: { className?: string; wake?: boolean }) {
  return (
    <svg viewBox="-82 -30 122 60" className={`overflow-visible ${className}`} aria-hidden>
      {/* water displacement */}
      <ellipse className="voyage-ripple fill-none stroke-accent/30" cx="0" cy="0" rx="34" ry="15" strokeWidth="1" />
      <ellipse className="voyage-ripple voyage-ripple-2 fill-none stroke-accent/20" cx="0" cy="0" rx="34" ry="15" strokeWidth="1" />

      {/* restrained wake: two fading foam lines off the stern */}
      {wake && (
        <g className="voyage-wake" strokeLinecap="round" fill="none">
          <path d="M-28 -6 L-80 -20" className="stroke-ink/30" strokeWidth="1.4" strokeDasharray="5 6" />
          <path d="M-28 6 L-80 20" className="stroke-ink/30" strokeWidth="1.4" strokeDasharray="5 6" />
          <path d="M-30 0 L-74 0" className="stroke-accent/25" strokeWidth="3" />
        </g>
      )}

      {/* hull with a glowing trim */}
      <path
        d="M32 0 C24 -12 8 -14 -22 -12 Q-31 -11 -31 0 Q-31 11 -22 12 C8 14 24 12 32 0 Z"
        className="fill-raised stroke-accent"
        strokeWidth="1.3"
      />
      <path
        d="M27 0 C20 -9 7 -10.5 -20 -9 Q-26 -8 -26 0 Q-26 8 -20 9 C7 10.5 20 9 27 0 Z"
        className="fill-surface"
      />
      {/* deck planks */}
      <g className="stroke-ink/10" strokeWidth="0.6">
        <path d="M-24 -4 H22 M-24 0 H25 M-24 4 H22" />
      </g>
      {/* bowsprit + bow lantern */}
      <path d="M31 0 H40" className="stroke-ink/60" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="26" cy="0" r="1.8" className="fill-highlight" />
      <circle cx="26" cy="0" r="5" className="fill-highlight/20" />

      {/* sails, seen from above as curved bands across the beam */}
      <g className="voyage-sail">
        <path d="M9 -15 Q18 0 9 15 L6 15 Q14 0 6 -15 Z" className="fill-ink/90" />
      </g>
      <g className="voyage-sail voyage-sail-2">
        <path d="M-9 -13 Q-1 0 -9 13 L-12 13 Q-4 0 -12 -13 Z" className="fill-ink/80" />
      </g>
      {/* masts */}
      <circle cx="7" cy="0" r="1.9" className="fill-canvas stroke-ink/70" strokeWidth="0.8" />
      <circle cx="-10.5" cy="0" r="1.6" className="fill-canvas stroke-ink/70" strokeWidth="0.8" />
      {/* the club flag on the main mast */}
      <path className="voyage-flag fill-canvas stroke-accent" strokeWidth="0.7" d="M7 -1.6 L-1 -3.6 L-1 1.6 L7 1.6 Z" />

      {/* Byte at the helm: teal helmet ring with cat ears */}
      <g transform="translate(-20 0)">
        <path d="M-2.6 -3.6 L-1.2 -6 L0 -3.8 Z M-2.6 3.6 L-1.2 6 L0 3.8 Z" className="fill-ink/80" />
        <circle r="3.6" className="fill-accent" />
        <circle r="2.3" className="fill-[#ffe3d3]" />
      </g>
    </svg>
  );
}
