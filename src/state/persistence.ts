import { StoredThemeSchema, type StoredTheme } from "@/lib/schemas";
import type { ThemeSettings } from "@/types/theme";

export const DRAFT_KEY = "qubegrid:theme:draft";
export const SAVED_KEY = "qubegrid:theme:saved";

export interface LoadedThemes {
  draft: ThemeSettings;
  saved: ThemeSettings;
  savedAt: number | null;
  /** True when something was stored but could not be read and defaults were used. */
  recovered: boolean;
}

type ReadResult =
  | { status: "missing" }
  | { status: "invalid" }
  | { status: "ok"; value: StoredTheme };

function readRaw(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function parse(raw: string | null): ReadResult {
  if (raw === null) return { status: "missing" };
  try {
    const parsed = StoredThemeSchema.safeParse(JSON.parse(raw));
    return parsed.success
      ? { status: "ok", value: parsed.data }
      : { status: "invalid" };
  } catch {
    return { status: "invalid" };
  }
}

function read(storage: Storage, key: string): ReadResult {
  return parse(readRaw(storage, key));
}

let savedCache: { raw: string | null; theme: ThemeSettings | null } = {
  raw: null,
  theme: null,
};

/**
 * The last saved theme, or null when nothing valid is saved. Memoised on the raw
 * string so repeated calls return the same object, as useSyncExternalStore requires.
 */
export function readSavedTheme(
  storage: Storage = window.localStorage,
): ThemeSettings | null {
  const raw = readRaw(storage, SAVED_KEY);
  if (raw !== savedCache.raw || savedCache.theme === null) {
    const result = parse(raw);
    savedCache = {
      raw,
      theme: result.status === "ok" ? result.value.theme : null,
    };
  }
  return savedCache.theme;
}

/**
 * Reads the saved theme and the autosaved draft. Each is validated with zod, so
 * corrupt or outdated storage falls back to `fallback` instead of crashing the editor.
 */
export function loadThemes(
  fallback: ThemeSettings,
  storage: Storage = window.localStorage,
): LoadedThemes {
  const saved = read(storage, SAVED_KEY);
  const draft = read(storage, DRAFT_KEY);

  const savedTheme = saved.status === "ok" ? saved.value.theme : fallback;
  return {
    saved: savedTheme,
    savedAt: saved.status === "ok" ? saved.value.savedAt : null,
    draft: draft.status === "ok" ? draft.value.theme : savedTheme,
    recovered: saved.status === "invalid" || draft.status === "invalid",
  };
}

export type WriteResult =
  { ok: true } | { ok: false; reason: "quota" | "unavailable" };

function write(
  storage: Storage,
  key: string,
  theme: ThemeSettings,
  savedAt: number | null,
): WriteResult {
  const payload: StoredTheme = { savedAt, theme };
  try {
    storage.setItem(key, JSON.stringify(payload));
    return { ok: true };
  } catch (error) {
    const isQuota =
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return { ok: false, reason: isQuota ? "quota" : "unavailable" };
  }
}

export function writeDraft(
  theme: ThemeSettings,
  storage: Storage = window.localStorage,
): WriteResult {
  return write(storage, DRAFT_KEY, theme, null);
}

export function writeSaved(
  theme: ThemeSettings,
  savedAt: number | null,
  storage: Storage = window.localStorage,
): WriteResult {
  return write(storage, SAVED_KEY, theme, savedAt);
}
