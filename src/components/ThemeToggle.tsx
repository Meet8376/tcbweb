"use client";

import { toggleTheme, useTheme } from "@/lib/theme";

/** Clean contrast-circle toggle switching Obsidian Cyan and Pit Navy/Gold themes. */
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
      className={
        withLabel
          ? `flex items-center gap-2.5 ${className}`
          : `flex items-center justify-center p-0 ${className}`
      }
    >
      <svg
        viewBox="0 0 24 24"
        width={18}
        height={18}
        className="block shrink-0 transition-transform duration-500 ease-out"
        style={{ transform: isGold ? "rotate(180deg)" : "rotate(0deg)" }}
        fill="none"
        aria-hidden
      >
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.6" className="text-ink/75" />
        <path d="M12 3.75a8.25 8.25 0 0 0 0 16.5V3.75Z" fill={isGold ? "#dfba72" : "#10c4cf"} />
      </svg>
      {withLabel && <span className="text-sm">Theme: {isGold ? "Pit Gold" : "Circuit"}</span>}
    </button>
  );
}
