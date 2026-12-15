import { describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import { nextSocialLink } from "@/config/social";
import { PageTitleSchema } from "@/lib/schemas";
import {
  createEditorState,
  editorReducer,
  type EditorState,
} from "@/state/editor-reducer";

function onDesk(): EditorState {
  return editorReducer(createEditorState(DEFAULT_THEME), {
    type: "ui/navigate",
    path: "/collections/desk",
  });
}

describe("preview follows the edit", () => {
  it("opening the Hero or Featured tab shows Home", () => {
    for (const tab of ["hero", "featuredProducts"] as const) {
      const state = editorReducer(onDesk(), { type: "ui/set-tab", tab });
      expect(state.ui.previewPath).toBe("/");
      expect(state.ui.selection).toEqual({ pageId: "home" });
    }
  });

  it("Header, Footer and General keep the current page", () => {
    for (const tab of ["header", "footer", "general"] as const) {
      const state = editorReducer(onDesk(), { type: "ui/set-tab", tab });
      expect(state.ui.previewPath).toBe("/collections/desk");
    }
  });

  it("editing Hero or reordering the Home layout shows Home", () => {
    const edited = editorReducer(onDesk(), {
      type: "field/update",
      section: "hero",
      key: "heading",
      value: "Winter sale",
    });
    expect(edited.ui.previewPath).toBe("/");

    const moved = editorReducer(onDesk(), {
      type: "section/move",
      pageId: "home",
      from: 0,
      to: 1,
    });
    expect(moved.ui.previewPath).toBe("/");
  });

  it("keeps the page for edits to it, and ignores no-op edits", () => {
    const state = onDesk();
    const renamed = editorReducer(state, {
      type: "page/update",
      pageId: "desk",
      patch: { title: "Desk" },
    });
    expect(renamed.ui).toBe(state.ui);
    const noop = editorReducer(state, {
      type: "section/move",
      pageId: "home",
      from: 0,
      to: 0,
    });
    expect(noop).toBe(state);
  });
});

describe("social link defaults", () => {
  it("picks the first unused platform, then null when all are used", () => {
    expect(nextSocialLink([])?.platform).toBe("facebook");
    expect(
      nextSocialLink([{ platform: "facebook" }, { platform: "instagram" }]),
    ).toEqual({ platform: "x", url: "https://x.com/" });
    const all = ["facebook", "instagram", "x", "youtube", "tiktok"].map(
      (platform) => ({ platform }),
    );
    expect(nextSocialLink(all)).toBeNull();
  });
});

describe("page title", () => {
  it("is required and limited to 40 characters", () => {
    expect(PageTitleSchema.safeParse("Desk Setup").success).toBe(true);
    expect(PageTitleSchema.safeParse("").success).toBe(false);
    expect(PageTitleSchema.safeParse("   ").success).toBe(false);
    expect(PageTitleSchema.safeParse("x".repeat(41)).success).toBe(false);
  });
});
