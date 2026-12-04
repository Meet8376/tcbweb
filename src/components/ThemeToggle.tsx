"use client";

import { toggleTheme, useTheme } from "@/lib/theme";

/** Switches between the default Obsidian Cyan theme and the Pit Navy & Gold theme. */
export default function ThemeToggle({ className = "", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const theme = useTheme();
  const isGold = theme === "ink";
  const next = isGold ? "Circuit" : "Pit Gold";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to the ${next} theme`}
      title={`Switch to the ${next} theme`}
      className={`inline-flex items-center ${withLabel ? "gap-2.5" : "justify-center"} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 transition-transform duration-500 ease-out"
        style={{ transform: isGold ? "rotate(180deg)" : "rotate(0deg)" }}
        fill="none"
        aria-hidden
      >
        {/* Outer precision ring */}
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" className="text-muted/80" />
        {/* Split half-moon fill alternating Cyan and Gold */}
        <path d="M12 3a9 9 0 0 0 0 18V3Z" fill="#10c4cf" />
        <path d="M12 3a9 9 0 0 1 0 18V3Z" fill="#dfba72" fillOpacity="0.9" />
        <circle cx="12" cy="12" r="3" fill="var(--color-canvas)" />
      </svg>
      {withLabel && <span className="text-sm">Theme: {isGold ? "Pit Gold" : "Circuit"}</span>}
    </button>
  );
}
