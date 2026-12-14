import { StoredThemeSchema, type StoredTheme } from "@/lib/schemas";
import type { ThemeSettings } from "@/types/theme";

export const STORAGE_VERSION = 1;
export const DRAFT_KEY = "qubegrid:theme:draft:v1";
export const SAVED_KEY = "qubegrid:theme:saved:v1";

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

function read(storage: Storage, key: string): ReadResult {
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { status: "missing" };
  }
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
  const payload: StoredTheme = { version: STORAGE_VERSION, savedAt, theme };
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
