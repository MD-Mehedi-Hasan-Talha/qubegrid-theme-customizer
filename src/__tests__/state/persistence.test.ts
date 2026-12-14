import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import {
  DRAFT_KEY,
  SAVED_KEY,
  loadThemes,
  writeDraft,
  writeSaved,
} from "@/state/persistence";

const edited = {
  ...DEFAULT_THEME,
  hero: { ...DEFAULT_THEME.hero, heading: "Summer Sale" },
};

describe("persistence", () => {
  beforeEach(() => localStorage.clear());

  it("falls back to the defaults when nothing is stored", () => {
    const loaded = loadThemes(DEFAULT_THEME);
    expect(loaded.draft).toEqual(DEFAULT_THEME);
    expect(loaded.saved).toEqual(DEFAULT_THEME);
    expect(loaded.savedAt).toBeNull();
    expect(loaded.recovered).toBe(false);
  });

  it("round-trips a draft and a saved theme separately", () => {
    writeSaved(DEFAULT_THEME, 1234);
    writeDraft(edited);
    const loaded = loadThemes(DEFAULT_THEME);
    expect(loaded.saved).toEqual(DEFAULT_THEME);
    expect(loaded.savedAt).toBe(1234);
    expect(loaded.draft.hero.heading).toBe("Summer Sale");
  });

  it("uses the saved theme as the draft when there is no draft", () => {
    writeSaved(edited, 1);
    expect(loadThemes(DEFAULT_THEME).draft.hero.heading).toBe("Summer Sale");
  });

  it("recovers from corrupt JSON and from data with the wrong shape", () => {
    localStorage.setItem(SAVED_KEY, "{not json");
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ savedAt: null, theme: { general: {} } }),
    );
    const loaded = loadThemes(DEFAULT_THEME);
    expect(loaded.recovered).toBe(true);
    expect(loaded.draft).toEqual(DEFAULT_THEME);
  });

  it("rejects a theme stored in an older shape (no pages)", () => {
    const withoutPages: Partial<typeof edited> = { ...edited };
    delete withoutPages.pages;
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ savedAt: null, theme: withoutPages }),
    );
    const loaded = loadThemes(DEFAULT_THEME);
    expect(loaded.recovered).toBe(true);
    expect(loaded.draft).toEqual(DEFAULT_THEME);
  });

  it("reports a full storage quota instead of throwing", () => {
    const full: Storage = {
      ...localStorage,
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
    };
    expect(writeDraft(edited, full)).toEqual({ ok: false, reason: "quota" });
  });
});
