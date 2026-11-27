import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readContent } from "./store";

export const CONTENT_TAG = "portfolio-content";

/**
 * Cached content for the public site. It's prerendered into the static shell and
 * refreshed instantly whenever you hit "Save" in the admin panel (see updateTag in actions).
 */
export async function getContent() {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);
  return readContent();
}
