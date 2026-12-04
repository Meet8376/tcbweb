"use server";

import { put } from "@vercel/blob";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, passcodeMatches, requireAdmin, startSession } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content/get";
import { mutate, readContent } from "@/lib/content/store";
import type { CollectionName, Content } from "@/lib/content/types";
import {
  cleanAchievement,
  cleanEvent,
  cleanMember,
  cleanSettings,
  cleanTenure,
  ValidationError,
} from "@/lib/content/validate";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

async function run(fn: () => Promise<string | void>): Promise<ActionResult> {
  try {
    await requireAdmin();
    const message = await fn();
    updateTag(CONTENT_TAG);
    return { ok: true, message: message || undefined };
  } catch (err) {
    if (err instanceof ValidationError) return { ok: false, error: err.message };
    console.error("[admin]", err);
    return { ok: false, error: err instanceof Error ? err.message : "Something went wrong. Please try again." };
  }
}

/* ───────────── auth ───────────── */

export async function login(_prev: { error?: string } | undefined, form: FormData) {
  const input = String(form.get("passcode") ?? "");
  if (!passcodeMatches(input)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "That passcode isn't right." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ───────────── collections ───────────── */

const cleaners = {
  members: cleanMember,
  achievements: cleanAchievement,
  tenures: cleanTenure,
  events: cleanEvent,
} satisfies { [K in CollectionName]: (r: Record<string, unknown>) => Content[K][number] };

type Item = { id: string };

export async function saveItem(collection: CollectionName, input: Record<string, unknown>): Promise<ActionResult> {
  return run(async () => {
    const clean = cleaners[collection];
    if (!clean) throw new ValidationError("Unknown section.");
    const item = clean(input) as Item;
    let created = false;
    await mutate(collection, (list) => {
      const items = list as Item[];
      const i = items.findIndex((x) => x.id === item.id);
      if (i >= 0) items[i] = item;
      else {
        created = true;
        items.push(item);
      }
      return items as typeof list;
    });
    return created ? "Added." : "Saved.";
  });
}

export async function deleteItem(collection: CollectionName, id: string): Promise<ActionResult> {
  return run(async () => {
    if (!cleaners[collection]) throw new ValidationError("Unknown section.");
    await mutate(collection, (list) => (list as Item[]).filter((x) => x.id !== id) as typeof list);
    return "Deleted.";
  });
}

/** Move an event one step earlier/later on the race track. */
export async function moveEvent(id: string, dir: -1 | 1): Promise<ActionResult> {
  return run(async () => {
    await mutate("events", (list) => {
      const i = list.findIndex((e) => e.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return list;
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    });
  });
}

export async function saveSettings(input: Record<string, unknown>): Promise<ActionResult> {
  return run(async () => {
    const settings = cleanSettings(input);
    await mutate("settings", () => settings);
    return "Settings saved.";
  });
}

/**
 * Copies photos that still point at other websites (e.g. the old club site) into
 * this project's Blob store, so they keep working if that site goes away.
 */
export async function importExternalPhotos(): Promise<ActionResult> {
  return run(async () => {
    const isOurs = (url?: string) => !url || /\.blob\.vercel-storage\.com\//.test(url);
    const copy = async (url: string, folder: string, name: string) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      const type = res.headers.get("content-type") ?? "";
      if (!res.ok || !type.startsWith("image/")) return null;
      const body = await res.arrayBuffer();
      if (body.byteLength > 8 * 1024 * 1024) return null;
      const ext = type.split("/")[1]?.split(";")[0] || "img";
      const blob = await put(`photos/${folder}/${name}.${ext}`, body, {
        access: "public",
        contentType: type,
        addRandomSuffix: true,
      });
      return blob.url;
    };
    async function pool<T>(items: T[], worker: (t: T) => Promise<void>) {
      const queue = [...items];
      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (queue.length) await worker(queue.shift() as T);
        }),
      );
    }

    const current = await readContent();
    let copied = 0;
    let failed = 0;
    const memberUrls = new Map<string, string>();
    const eventUrls = new Map<string, string>();

    await pool(current.members.filter((m) => !isOurs(m.photo)), async (m) => {
      const url = await copy(m.photo as string, "members", m.id).catch(() => null);
      if (url) {
        memberUrls.set(m.id, url);
        copied++;
      } else failed++;
    });
    await pool(current.events.filter((e) => !isOurs(e.image)), async (e) => {
      const url = await copy(e.image as string, "events", e.id).catch(() => null);
      if (url) {
        eventUrls.set(e.id, url);
        copied++;
      } else failed++;
    });

    if (memberUrls.size) {
      await mutate("members", (list) => list.map((m) => (memberUrls.has(m.id) ? { ...m, photo: memberUrls.get(m.id) } : m)));
    }
    if (eventUrls.size) {
      await mutate("events", (list) => list.map((e) => (eventUrls.has(e.id) ? { ...e, image: eventUrls.get(e.id) } : e)));
    }

    if (!copied && !failed) return "All photos are already stored here.";
    return `Copied ${copied} photo${copied === 1 ? "" : "s"} into storage${failed ? `; ${failed} couldn't be fetched` : ""}.`;
  });
}
