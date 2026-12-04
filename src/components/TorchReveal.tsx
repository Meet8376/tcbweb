"use client";

import { useEffect, useRef } from "react";

/** Language name, a tiny snippet, and a muted tint (no neon). */
const LANGS: [string, string, string][] = [
  ["Python", 'print("hello, TCB")', "#8fb0c9"],
  ["JavaScript", 'console.log("hi")', "#c9bb7f"],
  ["TypeScript", "let x: number = 42", "#7f9fc9"],
  ["C++", 'std::cout << "TCB";', "#8f9fc0"],
  ["Java", "System.out.println();", "#c99a80"],
  ["Rust", "fn main() {}", "#c7a18f"],
  ["Go", 'fmt.Println("go")', "#80bcc4"],
  ["C", 'printf("%d", n);', "#9fadbd"],
  ["Kotlin", "fun main() = println()", "#ab9bc9"],
  ["Swift", 'print("swift")', "#c99882"],
  ["C#", "Console.WriteLine();", "#a495c2"],
  ["Ruby", 'puts "ruby"', "#c48a8a"],
  ["SQL", "SELECT * FROM club;", "#9cb8a7"],
  ["Dart", "void main() {}", "#7fb4c4"],
  ["HTML", "<div>hello</div>", "#c9a083"],
  ["CSS", ".tcb { color: teal }", "#86a3c9"],
  ["PHP", "echo $tcb;", "#a3a6c9"],
  ["R", "summary(df)", "#8fa9c9"],
  ["Haskell", "main = putStrLn", "#ab9cc0"],
  ["Lua", 'print("lua")', "#8d97c4"],
  ["Julia", 'println("julia")', "#b39ac2"],
  ["Bash", "echo $PATH", "#9cbf98"],
  ["Scala", "val x = 1", "#c48f8f"],
  ["Elixir", 'IO.puts "hi"', "#a98fbd"],
  ["MATLAB", "plot(x, y)", "#c9a88a"],
  ["Solidity", "pragma solidity;", "#a7adb5"],
  ["Zig", "const std = @import", "#c9b07f"],
  ["Assembly", "mov eax, 1", "#9aa7b0"],
];

/** Small deterministic jitter so the layout looks scattered but renders the same on server and client. */
const jitter = (i: number, salt: number) => (((i * 9301 + salt * 49297) % 233280) / 233280) * 2 - 1;

/**
 * Programming languages hidden in the dark around the 3D mascot. They only show inside a soft
 * "torch" circle that follows the cursor, and fade away when the cursor leaves the area.
 * Sits behind the transparent 3D canvas so the mascot stays in front.
 */
export default function TorchReveal({ className = "" }: { className?: string }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const apply = () => {
      frame = 0;
      if (!last) return;
      const r = el.getBoundingClientRect();
      const x = last.clientX - r.left;
      const y = last.clientY - r.top;
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      el.style.setProperty("--tx", `${x}px`);
      el.style.setProperty("--ty", `${y}px`);
      el.dataset.on = inside ? "1" : "0";
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      clearTimeout(hideTimer);
      if (!frame) frame = requestAnimationFrame(apply);
    };
    // A finger lifting off a touch screen should switch the torch off again.
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") hideTimer = setTimeout(() => (el.dataset.on = "0"), 600);
    };
    const onLeave = () => (el.dataset.on = "0");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hideTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={layer} data-on="0" aria-hidden className={`torch-layer pointer-events-none select-none ${className}`}>
      <div className="grid h-full grid-cols-[repeat(auto-fill,minmax(150px,1fr))] content-evenly gap-y-2 px-4 py-10">
        {LANGS.map(([name, code, tint], i) => (
          <div
            key={name}
            className={`flex flex-col items-center text-center ${i >= 18 ? "max-sm:hidden" : ""}`}
            style={{ transform: `translate(${jitter(i, 1) * 18}px, ${jitter(i, 2) * 14}px) rotate(${jitter(i, 3) * 6}deg)` }}
          >
            <span className="font-display text-[15px] font-semibold brightness-125 sm:text-lg" style={{ color: tint }}>
              {name}
            </span>
            <span className="font-mono text-[10px] text-white/70 sm:text-[11px]">{code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
