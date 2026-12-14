import { ThemeSettingsSchema } from "@/lib/schemas";
import type { ThemeSettings } from "@/types/theme";

export const THEME_FILE_FORMAT = "qubegrid-theme";
export const THEME_FILE_VERSION = 1;

export function serializeTheme(theme: ThemeSettings): string {
  return JSON.stringify(
    { format: THEME_FILE_FORMAT, version: THEME_FILE_VERSION, theme },
    null,
    2,
  );
}

export type ParseThemeResult =
  { ok: true; theme: ThemeSettings } | { ok: false; error: string };

/** Parses an exported theme file; accepts the wrapped format or a bare theme object. */
export function parseThemeFile(text: string): ParseThemeResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "The file isn't valid JSON." };
  }
  const candidate =
    typeof data === "object" && data !== null && "theme" in data
      ? (data as { theme: unknown }).theme
      : data;
  const parsed = ThemeSettingsSchema.safeParse(candidate);
  return parsed.success
    ? { ok: true, theme: parsed.data }
    : { ok: false, error: "This file doesn't contain a valid QubeGrid theme." };
}

export function themeFileName(storeName: string): string {
  const slug = storeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "theme"}.theme.json`;
}
