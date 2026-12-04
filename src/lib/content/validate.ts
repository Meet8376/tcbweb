/**
 * Turns untrusted form input from the admin panel into clean records.
 * Everything is trimmed and length-capped; links must be http(s) so nothing like
 * `javascript:` can end up in an href on the public site.
 */

import type { Achievement, AchievementCategory, ClubEvent, Member, MemberGroup, Settings, Stat, Tenure } from "./types";

export class ValidationError extends Error {}

type Raw = Record<string, unknown>;

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");
const opt = (v: unknown, max = 200) => str(v, max) || undefined;

function required(v: unknown, label: string, max = 120) {
  const t = str(v, max);
  if (!t) throw new ValidationError(`${label} is required.`);
  return t;
}

function link(v: unknown, label: string, prefix?: string): string | undefined {
  const t = str(v, 600);
  if (!t) return undefined;
  if (/^https?:\/\/[^\s]+$/i.test(t)) return t;
  if (prefix && /^[a-z0-9_.-]{1,60}$/i.test(t.replace(/^@/, ""))) return `${prefix}${t.replace(/^@/, "")}`;
  throw new ValidationError(`${label} must be a full link starting with https://`);
}

function session(v: unknown) {
  const t = str(v, 20).replace(/\s/g, "").replace("–", "-");
  if (!/^\d{4}-\d{2}$/.test(t)) throw new ValidationError("Session must look like 2025-26.");
  return t;
}

function num(v: unknown, label: string, { min = 0, max = 10_000 } = {}): number | undefined {
  const t = str(v, 20);
  if (!t) return undefined;
  const n = Number(t);
  if (!Number.isFinite(n) || n < min || n > max) throw new ValidationError(`${label} must be a number between ${min} and ${max}.`);
  return n;
}

function year(v: unknown) {
  const t = str(v, 10);
  if (!t) return undefined;
  if (!/^\d{4}$/.test(t)) throw new ValidationError("Year must be four digits, like 2025.");
  return t;
}

const id = (v: unknown, prefix: string) => {
  const t = str(v, 80);
  return /^[a-z0-9-]{3,80}$/i.test(t) ? t : `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
};

const groups: MemberGroup[] = ["core", "exec", "member"];
const categories: AchievementCategory[] = ["placement", "hackathon", "competition", "event", "other"];

export function cleanMember(r: Raw): Member {
  const group = groups.includes(r.group as MemberGroup) ? (r.group as MemberGroup) : "member";
  return {
    id: id(r.id, "m"),
    name: required(r.name, "Name"),
    role: required(r.role, "Role"),
    group,
    session: session(r.session),
    photo: link(r.photo, "Photo"),
    github: link(r.github, "GitHub", "https://github.com/"),
    linkedin: link(r.linkedin, "LinkedIn", "https://www.linkedin.com/in/"),
    bio: opt(r.bio, 280),
    order: num(r.order, "Order", { max: 999 }),
  };
}

export function cleanAchievement(r: Raw): Achievement {
  const category = categories.includes(r.category as AchievementCategory) ? (r.category as AchievementCategory) : "other";
  const position = num(r.position, "Position", { min: 1, max: 50 });
  return {
    id: id(r.id, "a"),
    name: required(r.name, "Name"),
    category,
    title: required(r.title, "Title"),
    org: opt(r.org, 120),
    lpa: category === "placement" ? num(r.lpa, "Package (LPA)", { max: 1000 }) : undefined,
    lpaLabel: category === "placement" ? opt(r.lpaLabel, 12) : undefined,
    position: category === "placement" ? undefined : position,
    year: year(r.year),
    note: opt(r.note, 280),
  };
}

export function cleanTenure(r: Raw): Tenure {
  const tics = Array.isArray(r.teachersInCharge)
    ? r.teachersInCharge
    : str(r.teachersInCharge, 400).split(",");
  return {
    id: id(r.id, "t"),
    session: session(r.session),
    president: opt(r.president, 80),
    vicePresident: opt(r.vicePresident, 80),
    teachersInCharge: tics.map((t) => str(t, 80)).filter(Boolean).slice(0, 6),
    highlight: opt(r.highlight, 280),
  };
}

export function cleanEvent(r: Raw): ClubEvent {
  const stats = Array.isArray(r.stats) ? (r.stats as Raw[]) : [];
  return {
    id: id(r.id, "e"),
    title: required(r.title, "Title", 80),
    date: required(r.date, "Date", 40),
    year: year(r.year) ?? new Date().getFullYear().toString(),
    description: required(r.description, "Description", 400),
    stats: stats
      .map((s) => ({ label: str(s.label, 40), value: str(s.value, 24) }))
      .filter((s) => s.label && s.value)
      .slice(0, 3),
    image: link(r.image, "Image"),
    upcoming: r.upcoming === true || r.upcoming === "on" || r.upcoming === "true",
  };
}

export function cleanSettings(r: Raw): Settings {
  const stats = Array.isArray(r.stats) ? (r.stats as Raw[]) : [];
  return {
    currentSession: session(r.currentSession),
    stats: stats
      .map(
        (s): Stat => ({
          value: num(s.value, "Stat value", { max: 1_000_000 }) ?? 0,
          prefix: opt(s.prefix, 4),
          suffix: opt(s.suffix, 6),
          label: str(s.label, 40),
          sub: opt(s.sub, 60),
        }),
      )
      .filter((s) => s.label)
      .slice(0, 4),
  };
}
