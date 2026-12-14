import { DEFAULT_PAGES, PAGE_IDS } from "@/config/default-pages";
import type { PageId } from "@/types/theme";

/** The store's fixed route table: path → page. Pages are not user-created. */
export const STORE_ROUTES: ReadonlyMap<string, PageId> = new Map(
  PAGE_IDS.map((id) => [DEFAULT_PAGES[id].path, id]),
);

export function pagePath(pageId: PageId): string {
  return DEFAULT_PAGES[pageId].path;
}

/** True for site-relative links such as `/shop` (not `//cdn…` or `https://…`). */
export function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/**
 * Normalises an internal href to a store path: drops the query string and hash and
 * any trailing slash, so `/shop/?sort=x#top` becomes `/shop`.
 */
export function normalizeStorePath(href: string): string {
  const path = href.split(/[?#]/, 1)[0] ?? "/";
  const trimmed = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return trimmed || "/";
}

/** The page an href points at, or null for external links and unknown paths. */
export function matchStoreRoute(
  href: string,
): { pageId: PageId; path: string } | null {
  if (!isInternalHref(href)) return null;
  const path = normalizeStorePath(href);
  const pageId = STORE_ROUTES.get(path);
  return pageId ? { pageId, path } : null;
}

/** Public URL for a store path, e.g. `/shop` → `/store/shop`. */
export function publicStoreHref(path: string): string {
  return path === "/" ? "/store" : `/store${path}`;
}
