"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { achievementsOf, categoryLabels, groupLabels, groupOrder, lpaText, positionText, sessionsOf, sortMembers } from "@/lib/content/derive";
import type { Achievement, Member, MemberGroup } from "@/lib/content/types";
import { OPEN_MEMBER, scrollToId } from "@/lib/scroll";
import Avatar from "./ui/Avatar";
import { IconGitHub, IconLinkedIn } from "./ui/Icons";
import SectionHeading from "./ui/SectionHeading";

function roleColor(role: string) {
  if (/president/i.test(role)) return "#e2b86b";
  if (/co-lead/i.test(role)) return "#5aa7c2";
  if (/lead/i.test(role)) return "#13cdce";
  return "#94a3b8";
}

function memberDomain(m: Member): string {
  const text = `${m.role} ${m.bio ?? ""}`;
  if (/president/i.test(m.role)) return "Leadership";
  if (/tech|cloud|devops|full-stack|developer|dsa/i.test(text)) return "Tech";
  if (/graphic|design/i.test(text)) return "Graphics";
  if (/content|social|author|debate/i.test(text)) return "Socials & Content";
  if (/event|publicity|pr|logistics/i.test(text)) return "Events & PR";
  return "TCB Crew";
}

function Trophy({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}

function MemberCard({ m, i, wins, onOpen }: { m: Member; i: number; wins: number; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };
  const c = roleColor(m.role);
  const dom = memberDomain(m);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.45, delay: Math.min(i * 0.015, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="[perspective:900px]"
    >
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        aria-label={`Open ${m.name}'s profile`}
        onClick={onOpen}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="group glass flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl p-2.5 transition-[transform,border-color] duration-200 ease-out will-change-transform hover:border-white/20"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" }}
      >
        <div className="relative overflow-hidden rounded-[18px]">
          <Avatar
            name={m.name}
            src={m.photo}
            className="aspect-[4/5] w-full text-2xl transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            rounded="rounded-[18px]"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: "radial-gradient(300px circle at var(--mx,50%) var(--my,50%), rgb(19 205 206 / 0.14), transparent 50%)" }}
          />
          {wins > 0 && (
            <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full border border-white/10 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-accent backdrop-blur">
              <Trophy className="h-3 w-3" /> {wins}
            </div>
          )}
          <div className="absolute right-2.5 top-2.5 rounded-full border border-white/10 bg-black/60 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-ink/85 backdrop-blur">
            {dom}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-3 pb-3 pt-12">
            <div className="truncate text-[15px] font-semibold leading-tight text-white">{m.name}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs" style={{ color: c }}>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c }} />
              <span className="truncate">{m.role}</span>
            </div>
          </div>
        </div>

        {/* Member bio snippet + direct social profile links */}
        <div className="flex flex-1 flex-col justify-between px-1.5 pb-1 pt-2.5">
          {m.bio && <p className="line-clamp-2 text-[11.5px] leading-snug text-muted">{m.bio}</p>}
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/5 pt-2">
            <div className="flex items-center gap-1.5">
              {m.github && (
                <a
                  href={m.github}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${m.name} on GitHub`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition hover:border-accent/50 hover:text-accent"
                >
                  <IconGitHub className="h-3.5 w-3.5" />
                </a>
              )}
              {m.linkedin && (
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${m.name} on LinkedIn`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition hover:border-accent/50 hover:text-accent"
                >
                  <IconLinkedIn className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent/80 transition group-hover:text-accent">
              Details →
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AchievementLine({ a }: { a: Achievement }) {
  const detail = a.category === "placement" ? lpaText(a) : positionText(a.position);
  return (
    <li className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5">
      <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">
          {a.title}
          {a.org && <span className="text-muted"> · {a.org}</span>}
        </div>
        <div className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wider text-subtle">
          {[categoryLabels[a.category], detail, a.year].filter(Boolean).join(" · ")}
        </div>
      </div>
    </li>
  );
}

function MemberModal({ m, items, current, onClose }: { m: Member; items: Achievement[]; current: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    window.tcbLenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.tcbLenis?.start();
    };
  }, [onClose]);
  const alumni = m.session !== current;

  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label={m.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} />
      <motion.div
        className="glass-strong ring-gradient relative grid w-full max-w-3xl overflow-hidden rounded-3xl md:grid-cols-[280px_1fr]"
        initial={{ y: 30, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      >
        <Avatar name={m.name} src={m.photo} className="aspect-[4/3] w-full text-4xl md:aspect-auto md:h-full" rounded="rounded-none" />
        <div data-lenis-prevent className="max-h-[70svh] overflow-y-auto overscroll-contain p-6 md:max-h-[560px] md:p-8">
          <button ref={closeRef} type="button" onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-sm text-white/80 backdrop-blur hover:text-white" aria-label="Close">
            ✕
          </button>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="rounded-md bg-azure px-2 py-0.5 text-accent">{groupLabels[m.group]}</span>
            <span className="rounded-md border border-accent/25 px-2 py-0.5 text-ink/80">{memberDomain(m)}</span>
            <span className="text-subtle">Session {m.session}</span>
            {alumni && <span className="rounded-md border border-white/10 px-2 py-0.5 text-muted">Alumni</span>}
          </div>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">{m.name}</h3>
          <div className="mt-1 text-sm" style={{ color: roleColor(m.role) }}>{m.role}</div>
          {m.bio && <p className="mt-4 text-sm leading-relaxed text-muted">{m.bio}</p>}
          {(m.github || m.linkedin) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {m.github && (
                <a href={m.github} target="_blank" rel="noreferrer" className="btn-ghost !px-3.5 !py-2 text-sm">
                  <IconGitHub className="h-4 w-4" /> GitHub
                </a>
              )}
              {m.linkedin && (
                <a href={m.linkedin} target="_blank" rel="noreferrer" className="btn-ghost !px-3.5 !py-2 text-sm">
                  <IconLinkedIn className="h-4 w-4" /> LinkedIn
                </a>
              )}
            </div>
          )}
          <div className="mt-7">
            <div className="eyebrow !text-[10.5px]">Achievements &amp; Wins</div>
            {items.length ? (
              <ul className="mt-3 space-y-2">
                {items.map((a) => (
                  <AchievementLine key={a.id} a={a} />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-subtle">Active TCB contributor for {m.session}.</p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Team({
  members,
  achievements,
  currentSession,
}: {
  members: Member[];
  achievements: Achievement[];
  currentSession: string;
}) {
  const sessions = useMemo(() => sessionsOf(members, currentSession), [members, currentSession]);
  const [session, setSession] = useState(currentSession);
  const inSession = useMemo(() => sortMembers(members.filter((m) => m.session === session)), [members, session]);
  const groups = groupOrder.filter((g) => inSession.some((m) => m.group === g));
  const [pick, setGroup] = useState<MemberGroup>("core");
  const group = groups.includes(pick) ? pick : groups[0] ?? "core";
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Member | null>(null);

  useEffect(() => {
    const onOpenMember = (e: Event) => {
      const m = members.find((x) => x.id === (e as CustomEvent<string>).detail);
      if (!m) return;
      setSession(m.session);
      setGroup(m.group);
      setQ("");
      scrollToId("team");
      setOpen(m);
    };
    window.addEventListener(OPEN_MEMBER, onOpenMember);
    return () => window.removeEventListener(OPEN_MEMBER, onOpenMember);
  }, [members]);

  const list = inSession.filter((m) =>
    q ? `${m.name} ${m.role} ${m.bio ?? ""} ${memberDomain(m)}`.toLowerCase().includes(q.toLowerCase()) : m.group === group,
  );
  const winsFor = (name: string) => achievementsOf(name, achievements).length;
  const isCurrent = session === currentSession;

  return (
    <section id="team" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <SectionHeading
        eyebrow={isCurrent ? `The Crew · ${session}` : `Alumni · ${session}`}
        title={
          <>
            The humans behind <span className="text-gradient">the code.</span>
          </>
        }
        sub="Core leads, executives, and members across all four wings. Click any card to view their bio, wins, and links."
      />

      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {!q &&
            groups.map((g) => {
              const count = inSession.filter((m) => m.group === g).length;
              return (
                <button
                  key={g}
                  onClick={() => setGroup(g)}
                  className={`relative flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                    group === g ? "border-transparent text-canvas" : "border-white/10 bg-white/[0.03] text-muted hover:text-ink"
                  }`}
                >
                  {group === g && <motion.span layoutId="team-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span className="relative">{groupLabels[g]}</span>
                  <span className={`relative rounded-full px-1.5 font-mono text-[10px] ${group === g ? "bg-canvas/15" : "bg-white/10"}`}>{count}</span>
                </button>
              );
            })}
          {q && <span className="text-sm text-muted">{list.length} match{list.length === 1 ? "" : "es"} in {session}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sessions.length > 1 && (
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1" role="tablist" aria-label="Session">
              {sessions.map((s) => (
                <button
                  key={s}
                  role="tab"
                  aria-selected={session === s}
                  onClick={() => setSession(s)}
                  className={`rounded-full px-3 py-1.5 font-mono text-xs transition ${session === s ? "bg-azure text-accent" : "text-muted hover:text-ink"}`}
                >
                  {s}
                  {s === currentSession && <span className="ml-1 text-[9px] uppercase tracking-wider opacity-70">now</span>}
                </button>
              ))}
            </div>
          )}
          <label className="relative">
            <span className="sr-only">Find a member or domain</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, role, domain…"
              className="w-52 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-4 pr-8 text-sm text-ink placeholder:text-subtle outline-none transition focus:w-64 focus:border-accent/50"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear team search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-subtle transition hover:text-ink"
              >
                ✕
              </button>
            )}
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        <AnimatePresence mode="sync">
          {list.map((m, i) => (
            <MemberCard key={`${session}-${m.id}`} m={m} i={i} wins={winsFor(m.name)} onOpen={() => setOpen(m)} />
          ))}
        </AnimatePresence>
      </div>
      {list.length === 0 && <p className="mt-6 text-center text-sm text-subtle">No one matches “{q}”.</p>}

      <AnimatePresence>
        {open && <MemberModal m={open} items={achievementsOf(open.name, achievements)} current={currentSession} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
}
