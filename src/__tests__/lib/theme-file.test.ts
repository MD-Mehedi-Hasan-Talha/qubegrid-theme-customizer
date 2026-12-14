import { describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import {
  parseThemeFile,
  serializeTheme,
  themeFileName,
} from "@/lib/theme-file";
import { formatCopyright } from "@/components/preview/sections/store-footer";

describe("theme file", () => {
  it("round-trips an exported theme", () => {
    const result = parseThemeFile(serializeTheme(DEFAULT_THEME));
    expect(result).toEqual({ ok: true, theme: DEFAULT_THEME });
  });

  it("accepts a bare theme object", () => {
    expect(parseThemeFile(JSON.stringify(DEFAULT_THEME)).ok).toBe(true);
  });

  it("rejects invalid JSON and invalid themes", () => {
    expect(parseThemeFile("nope")).toMatchObject({ ok: false });
    const bad = {
      ...DEFAULT_THEME,
      general: { ...DEFAULT_THEME.general, primaryColor: "red" },
    };
    expect(parseThemeFile(JSON.stringify(bad))).toMatchObject({ ok: false });
  });

  it("names the file after the store", () => {
    expect(themeFileName("QubeGrid Store!")).toBe("qubegrid-store.theme.json");
    expect(themeFileName("   ")).toBe("theme.theme.json");
  });
});

describe("formatCopyright", () => {
  it("replaces the {year} and {store} tokens", () => {
    expect(formatCopyright("© {year} {store}. {store}", "Volt", 2026)).toBe(
      "© 2026 Volt. Volt",
    );
  });
});
