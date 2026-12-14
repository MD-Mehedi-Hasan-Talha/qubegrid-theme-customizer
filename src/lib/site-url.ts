import { publicStoreHref } from "./store-routes";

/**
 * Where the app is served. Set NEXT_PUBLIC_SITE_URL to the real origin when hosting;
 * it defaults to the local dev server.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

/** Full public URL of a store path, e.g. `/shop` → `http://localhost:3000/store/shop`. */
export function storeUrl(path: string): string {
  return `${SITE_URL}${publicStoreHref(path)}`;
}

/** The same URL without the protocol, as a browser address bar shows it. */
export function displayStoreUrl(path: string): string {
  return storeUrl(path).replace(/^https?:\/\//, "");
}
