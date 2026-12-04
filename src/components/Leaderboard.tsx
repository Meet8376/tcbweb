"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  categoryLabels,
  findMember,
  lpaText,
  positionText,
  yearsOf,
} from "@/lib/content/derive";
import type { Achievement, AchievementCategory, Member } from "@/lib/content/types";
import Avatar from "./ui/Avatar";
import { spot } from "./ui/Reveal";
import SectionHeading from "./ui/SectionHeading";

type Tab = "all" | AchievementCategory;
const allCategories: AchievementCategory[] = ["hackathon", "competition", "placement", "event", "other"];
const EASE = [0.16, 1, 0.3, 1] as const;

type MemberAchievements = {
  key: string;
  name: string;
  role?: string;
  photo?: string;
  items: Achievement[];
};

function achievementBadge(a: Achievement): string {
  if (a.category === "placement") return lpaText(a);
  return positionText(a.position) || (a.year ?? "");
}

function sortChronological(list: Achievement[]): Achievement[] {
  return [...list].sort(
    (a, b) =>
      (parseInt(b.year ?? "0", 10) || 0) - (parseInt(a.year ?? "0", 10) || 0) ||
      a.name.localeCompare(b.name) ||
      a.title.localeCompare(b.title),
  );
}

function MemberAchievementCard({ group, index }: { group: MemberAchievements; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.025, 0.25), ease: EASE }}
      whileHover={{ y: -3 }}
      onPointerMove={spot}
      className="glass spotlight flex h-full flex-col rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center gap-3.5">
        <Avatar name={group.name} src={group.photo} className="h-12 w-12 shrink-0 text-xs" rounded="rounded-2xl" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold tracking-tight text-ink">{group.name}</h3>
          <div className="truncate text-xs text-muted">{group.role ?? "TCB Contributor"}</div>
        </div>
        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-accent">
          {group.items.length} {group.items.length === 1 ? "win" : "wins"}
        </span>
      </div>

      <ul className="mt-4 flex-1 space-y-2 border-t border-white/8 pt-4">
        {group.items.map((a) => {
          const badge = achievementBadge(a);
          return (
            <li key={a.id} className="rounded-2xl border border-white/6 bg-white/[0.025] px-3.5 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-medium leading-snug text-ink">{a.title}</div>
                {badge && (
                  <span className="shrink-0 rounded-md bg-azure px-2 py-0.5 font-mono text-[10.5px] font-medium text-accent">
                    {badge}
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-subtle">
                <span>{categoryLabels[a.category]}</span>
                {a.org && (
                  <>
                    <span>·</span>
                    <span className="normal-case tracking-normal text-muted">{a.org}</span>
                  </>
                )}
                {a.year && (
                  <>
                    <span>·</span>
                    <span>{a.year}</span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </motion.article>
  );
}

function SingleAchievementCard({ item, member, index }: { item: Achievement; member?: Member; index: number }) {
  const badge = achievementBadge(item);
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.02, 0.24), ease: EASE }}
      whileHover={{ y: -3 }}
      onPointerMove={spot}
      className="glass spotlight flex h-full flex-col justify-between rounded-3xl p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-wider">
          <span className="rounded-md bg-azure px-2 py-0.5 text-accent">{categoryLabels[item.category]}</span>
          {badge && <span className="text-muted">{badge}</span>}
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-ink">{item.title}</h3>
        {item.org && <p className="mt-1 text-xs text-muted">{item.org}</p>}
        {item.note && <p className="mt-2 text-xs text-subtle">{item.note}</p>}
      </div>

      <div className="mt-5 flex items-center gap-2.5 border-t border-white/8 pt-3.5">
        <Avatar name={item.name} src={member?.photo} className="h-8 w-8 shrink-0 text-[9px]" rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-ink">{item.name}</div>
          {member?.role && <div className="truncate text-[11px] text-subtle">{member.role}</div>}
        </div>
        {item.year && <span className="font-mono text-[11px] text-subtle">{item.year}</span>}
      </div>
    </motion.article>
  );
}

/**
 * Achievements showcase: celebrates member wins, hackathon finishes, competitions,
 * and placements without assigning competitive ranks or point scores between people.
 */
export default function Leaderboard({ achievements, members }: { achievements: Achievement[]; members: Member[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const [year, setYear] = useState("all");
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);

  const tabs = useMemo<{ id: Tab; label: string; count: number }[]>(
    () => [
      { id: "all", label: "All", count: achievements.length },
      ...allCategories
        .map((c) => ({ id: c as Tab, label: categoryLabels[c], count: achievements.filter((a) => a.category === c).length }))
        .filter((t) => t.count > 0),
    ],
    [achievements],
  );
  const years = useMemo(() => yearsOf(achievements), [achievements]);

  const scoped = useMemo(() => {
    const byYear = year === "all" ? achievements : achievements.filter((a) => a.year === year);
    const byTab = tab === "all" ? byYear : byYear.filter((a) => a.category === tab);
    const needle = q.trim().toLowerCase();
    if (!needle) return sortChronological(byTab);
    return sortChronological(
      byTab.filter((a) => `${a.name} ${a.title} ${a.org ?? ""} ${a.note ?? ""} ${a.year ?? ""}`.toLowerCase().includes(needle)),
    );
  }, [achievements, tab, year, q]);

  const groupedByMember = useMemo<MemberAchievements[]>(() => {
    const map = new Map<string, MemberAchievements>();
    for (const a of scoped) {
      const key = a.name.toLowerCase().replace(/[^a-z]/g, "");
      const m = findMember(a.name, members);
      const entry = map.get(key) ?? { key, name: a.name, role: m?.role, photo: m?.photo, items: [] };
      entry.items.push(a);
      map.set(key, entry);
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [scoped, members]);

  const needle = q.trim();
  const isFiltered = Boolean(needle) || year !== "all" || showAll;
  const visibleGroups = tab === "all" ? (isFiltered ? groupedByMember : groupedByMember.slice(0, 9)) : [];
  const visibleSingles = tab !== "all" ? (isFiltered ? scoped : scoped.slice(0, 12)) : [];
  const hasMore =
    tab === "all" ? !isFiltered && groupedByMember.length > 9 : !isFiltered && scoped.length > 12;

  return (
    <section id="achievements" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 md:py-36">
      <SectionHeading
        eyebrow="Achievements"
        align="center"
        title={
          <>
            Milestones built across <span className="text-gradient">campus &amp; beyond.</span>
          </>
        }
        sub="Hackathon finishes, coding contests, speaking wins, and placements from TCB members—celebrated side by side."
      />

      <div className="mb-12 flex flex-col items-center gap-4">
        <div
          className="glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1 text-sm [scrollbar-width:none]"
          role="tablist"
          aria-label="Achievement category"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setShowAll(false);
              }}
              className={`relative shrink-0 rounded-full px-4 py-1.5 transition-colors ${tab === t.id ? "text-[#04191f]" : "text-muted hover:text-ink"}`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="ach-pill"
                  className="absolute inset-0 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">
                {t.label} <span className="font-mono text-[10px] opacity-60">{t.count}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {years.length > 1 && (
            <label className="relative">
              <span className="sr-only">Filter by year</span>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="appearance-none rounded-full border border-white/10 bg-white/[0.03] py-2 pl-4 pr-9 font-mono text-xs text-ink outline-none transition focus:border-accent/50"
              >
                <option value="all" className="bg-surface">All years</option>
                {years.map((y) => (
                  <option key={y} value={y} className="bg-surface">{y}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-subtle">▾</span>
            </label>
          )}
          <label className="relative">
            <span className="sr-only">Search achievements</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, company, event…"
              className="w-60 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-4 pr-8 text-sm text-ink outline-none transition placeholder:text-subtle focus:border-accent/50"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear achievements search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-subtle transition hover:text-ink"
              >
                ✕
              </button>
            )}
          </label>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={`${tab}-${year}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          {scoped.length === 0 ? (
            <p className="py-16 text-center text-sm text-subtle">
              {needle ? `No achievements match “${q}”.` : `Nothing recorded yet for ${year}.`}
            </p>
          ) : tab === "all" ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleGroups.map((g, i) => (
                <MemberAchievementCard key={g.key} group={g} index={i} />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSingles.map((item, i) => (
                <SingleAchievementCard key={item.id} item={item} member={findMember(item.name, members)} index={i} />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="mt-10 flex justify-center">
              <button type="button" onClick={() => setShowAll(true)} className="btn-ghost">
                {tab === "all"
                  ? `Show all ${groupedByMember.length} contributors`
                  : `Show all ${scoped.length} achievements`}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
