/**
 * Server-only persistence for site content, in Vercel Blob.
 *
 * Public blob URLs are CDN-cached, and an overwritten file can be served stale for a
 * while, so content is never overwritten. Every save writes a new, numbered version:
 *   content/<production|preview|development>/<collection>/0000000042.json
 * Reads ask the Blob API (`list`, not cached) for the highest number and fetch that
 * file. A version file never changes, so whatever the CDN returns for it is current.
 *
 * Concurrency: a save reads version N, applies the change and writes N+1 without
 * overwrite. If another admin already wrote N+1, the write is refused and the change
 * is retried on top of their version, so concurrent edits never overwrite each other.
 *
 * Each environment has its own folder, so local development and preview deployments
 * never touch the live site's data.
 */

import { del, list, put } from "@vercel/blob";
import { seed } from "./seed";
import type { Content } from "./types";

type Key = keyof Content;
const KEYS: Key[] = ["settings", "members", "achievements", "tenures", "events"];
const KEEP_VERSIONS = 10;

const ENV = process.env.VERCEL_ENV ?? "development";
const ROOT = `content/${ENV}/`;
const folderFor = (key: Key) => `${ROOT}${key}/`;
const versionPath = (key: Key, n: number) => `${folderFor(key)}${String(n).padStart(10, "0")}.json`;
const VERSION_RE = /\/(\d{10})\.json$/;

type Version = { n: number; url: string; pathname: string };

export function storageConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Every stored version under `prefix`, grouped by collection, newest first. */
async function listVersions(prefix: string): Promise<Map<Key, Version[]>> {
  const out = new Map<Key, Version[]>();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) {
      const m = VERSION_RE.exec(b.pathname);
      const key = b.pathname.slice(ROOT.length).split("/")[0] as Key;
      if (!m || !KEYS.includes(key)) continue;
      const arr = out.get(key) ?? [];
      arr.push({ n: Number(m[1]), url: b.url, pathname: b.pathname });
      out.set(key, arr);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  for (const arr of out.values()) arr.sort((a, b) => b.n - a.n);
  return out;
}

async function fetchVersion<K extends Key>(key: K, v: Version): Promise<Content[K]> {
  const res = await fetch(v.url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Couldn't load ${key} (HTTP ${res.status}).`);
  return (await res.json()) as Content[K];
}

async function readKey<K extends Key>(key: K): Promise<{ data: Content[K]; n: number }> {
  const latest = (await listVersions(folderFor(key))).get(key)?.[0];
  if (!latest) return { data: structuredClone(seed[key]), n: 0 };
  return { data: await fetchVersion(key, latest), n: latest.n };
}

/** Latest content straight from storage. Use getContent() (cached) for public pages. */
export async function readContent(): Promise<Content> {
  if (!storageConfigured()) return structuredClone(seed);
  const versions = await listVersions(ROOT);
  const parts = await Promise.all(
    KEYS.map((k) => {
      const latest = versions.get(k)?.[0];
      return latest ? fetchVersion(k, latest) : Promise.resolve(structuredClone(seed[k]));
    }),
  );
  return Object.fromEntries(KEYS.map((k, i) => [k, parts[i]])) as Content;
}

/** Best-effort cleanup so each collection keeps only its recent history. */
async function prune(key: Key) {
  try {
    const old = ((await listVersions(folderFor(key))).get(key) ?? []).slice(KEEP_VERSIONS);
    if (old.length) await del(old.map((v) => v.url));
  } catch (err) {
    console.warn("[content] prune failed", err);
  }
}

/** Read-modify-write one collection; retries on top of a concurrent save. */
export async function mutate<K extends Key>(key: K, change: (current: Content[K]) => Content[K]): Promise<Content[K]> {
  if (!storageConfigured()) {
    throw new Error("Storage isn't connected: BLOB_READ_WRITE_TOKEN is missing.");
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, n } = await readKey(key);
    const next = change(data);
    try {
      await put(versionPath(key, n + 1), JSON.stringify(next), {
        access: "public",
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: false,
      });
      if ((n + 1) % 5 === 0) await prune(key);
      return next;
    } catch (err) {
      // Refused because version n+1 already exists: another admin saved first, so retry on theirs.
      const latest = (await listVersions(folderFor(key))).get(key)?.[0];
      if (latest && latest.n > n) continue;
      throw err;
    }
  }
  throw new Error("Another admin is saving at the same time. Please try again.");
}
