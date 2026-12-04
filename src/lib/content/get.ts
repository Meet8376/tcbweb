import { cacheLife, cacheTag } from "next/cache";
import { readContent } from "./store";
import type { Content } from "./types";

export const CONTENT_TAG = "content";

/**
 * Site content for public pages. Cached until an admin saves (actions call updateTag),
 * so visitors get a static page and edits show up on the next request.
 */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);
  return readContent();
}
