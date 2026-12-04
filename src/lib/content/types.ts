/**
 * Everything the admin panel can edit. Stored as one JSON file per collection
 * in Vercel Blob (see store.ts); the seed in seed.ts is used until the first save.
 */

export type MemberGroup = "core" | "exec" | "member";

export type Member = {
  id: string;
  name: string;
  role: string;
  group: MemberGroup;
  /** Club session the member served in, e.g. "2025-26". Older sessions show as alumni. */
  session: string;
  photo?: string;
  github?: string;
  linkedin?: string;
  bio?: string;
  /** Lower numbers come first inside a group. */
  order?: number;
};

export type AchievementCategory = "placement" | "hackathon" | "competition" | "event" | "other";

export type Achievement = {
  id: string;
  /** Member name as shown on the site. Doesn't have to match a roster entry (alumni welcome). */
  name: string;
  category: AchievementCategory;
  /** What they achieved: "Software Engineer", "Winner", "Runner-up"… */
  title: string;
  /** Company, hackathon or event name. */
  org?: string;
  /** Placements: package in LPA (used for ranking). */
  lpa?: number;
  /** Shown instead of the raw LPA number, e.g. "50+". */
  lpaLabel?: string;
  /** Hackathons / competitions / events: 1, 2 or 3 for podium finishes. */
  position?: number;
  year?: string;
  note?: string;
};

export type Tenure = {
  id: string;
  session: string;
  president?: string;
  vicePresident?: string;
  teachersInCharge?: string[];
  highlight?: string;
};

export type ClubEvent = {
  id: string;
  title: string;
  date: string;
  year: string;
  description: string;
  stats: { label: string; value: string }[];
  image?: string;
  upcoming?: boolean;
};

export type Stat = { value: number; prefix?: string; suffix?: string; label: string; sub?: string };

export type Settings = {
  /** Session shown as "current" across the site, e.g. "2025-26". */
  currentSession: string;
  stats: Stat[];
};

export type Content = {
  settings: Settings;
  members: Member[];
  achievements: Achievement[];
  tenures: Tenure[];
  events: ClubEvent[];
};

export type CollectionName = Exclude<keyof Content, "settings">;
