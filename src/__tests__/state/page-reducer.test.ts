import { describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import { MAX_ADDABLE_SECTIONS, MAX_BLOCKS } from "@/config/limits";
import {
  selectSelection,
  createEditorState,
  editorReducer,
} from "@/state/editor-reducer";
import { pageReducer, type PageAction } from "@/state/page-reducer";
import type { CustomSection, ThemeSettings } from "@/types/theme";

const theme = DEFAULT_THEME;

function apply(start: ThemeSettings, ...actions: PageAction[]) {
  return actions.reduce(pageReducer, start);
}

const addCustom = (id: string, index?: number): PageAction => ({
  type: "section/add",
  pageId: "home",
  sectionType: "custom",
  id,
  index,
});

function custom(state: ThemeSettings, id: string): CustomSection {
  const section = state.pages.home.sections.find((s) => s.id === id);
  if (section?.type !== "custom") throw new Error(`no custom section ${id}`);
  return section;
}

describe("pageReducer: sections", () => {
  it("adds a custom section with starter blocks, at the end or an index", () => {
    const next = apply(theme, addCustom("a"), addCustom("b", 0));
    expect(next.pages.home.sections.map((s) => s.id)).toEqual([
      "b",
      "hero",
      "featuredProducts",
      "a",
    ]);
    expect(custom(next, "a").blocks.map((b) => b.type)).toEqual([
      "heading",
      "text",
    ]);
    // Other pages keep their identity.
    expect(next.pages.shop).toBe(theme.pages.shop);
  });

  it("enforces the per-page section limit", () => {
    let next = theme;
    for (let i = 0; i < MAX_ADDABLE_SECTIONS + 2; i++)
      next = apply(next, addCustom(`s${i}`));
    const added = next.pages.home.sections.filter((s) => s.type === "custom");
    expect(added).toHaveLength(MAX_ADDABLE_SECTIONS);
  });

  it("updates section settings", () => {
    const next = apply(theme, addCustom("a"), {
      type: "section/update",
      pageId: "home",
      sectionId: "a",
      patch: { background: "primary", width: "wide" },
    });
    expect(custom(next, "a")).toMatchObject({
      background: "primary",
      width: "wide",
    });
  });

  it("deletes custom sections but never Hero, Featured, banner or grid", () => {
    const withCustom = apply(theme, addCustom("a"));
    const removed = apply(withCustom, {
      type: "section/remove",
      pageId: "home",
      sectionId: "a",
    });
    expect(removed.pages.home.sections.map((s) => s.id)).toEqual([
      "hero",
      "featuredProducts",
    ]);

    for (const [pageId, sectionId] of [
      ["home", "hero"],
      ["shop", "shop-grid"],
    ] as const) {
      const same = apply(theme, { type: "section/remove", pageId, sectionId });
      expect(same).toBe(theme);
    }
  });

  it("toggles Hero through the root settings, and other sections in place", () => {
    const heroOff = apply(theme, {
      type: "section/toggle",
      pageId: "home",
      sectionId: "hero",
    });
    expect(heroOff.hero.enabled).toBe(false);
    expect(heroOff.pages).toBe(theme.pages);

    const faqOff = apply(theme, {
      type: "section/toggle",
      pageId: "support",
      sectionId: "support-faq",
    });
    const faq = faqOff.pages.support.sections.find(
      (s) => s.id === "support-faq",
    );
    expect(faq && "enabled" in faq && faq.enabled).toBe(false);
  });

  it("duplicates a section right after itself with fresh ids", () => {
    const next = apply(theme, addCustom("a"), {
      type: "section/duplicate",
      pageId: "home",
      sectionId: "a",
      id: "copy",
    });
    expect(next.pages.home.sections.map((s) => s.id)).toEqual([
      "hero",
      "featuredProducts",
      "a",
      "copy",
    ]);
    const copyIds = custom(next, "copy").blocks.map((b) => b.id);
    const originalIds = custom(next, "a").blocks.map((b) => b.id);
    expect(copyIds.some((id) => originalIds.includes(id))).toBe(false);
  });

  it("moves sections and ignores moves past the edges", () => {
    const moved = apply(theme, {
      type: "section/move",
      pageId: "home",
      from: 1,
      to: 0,
    });
    expect(moved.pages.home.sections.map((s) => s.id)).toEqual([
      "featuredProducts",
      "hero",
    ]);
    for (const [from, to] of [
      [0, 0],
      [0, 2],
      [-1, 0],
    ]) {
      expect(
        apply(theme, {
          type: "section/move",
          pageId: "home",
          from: from!,
          to: to!,
        }),
      ).toBe(theme);
    }
  });
});

describe("pageReducer: blocks", () => {
  const base = apply(theme, addCustom("a"));
  const target = { pageId: "home" as const, sectionId: "a" };

  it("adds, updates, duplicates, moves and removes blocks", () => {
    let next = apply(base, {
      type: "block/add",
      ...target,
      blockType: "button",
      id: "btn",
    });
    expect(custom(next, "a").blocks.at(-1)).toMatchObject({
      id: "btn",
      type: "button",
    });

    next = apply(next, {
      type: "block/update",
      ...target,
      blockId: "btn",
      patch: { label: "Learn more", variant: "outline" },
    });
    expect(custom(next, "a").blocks.at(-1)).toMatchObject({
      label: "Learn more",
      variant: "outline",
    });

    next = apply(next, {
      type: "block/duplicate",
      ...target,
      blockId: "btn",
      id: "btn2",
    });
    expect(
      custom(next, "a")
        .blocks.map((b) => b.id)
        .slice(-2),
    ).toEqual(["btn", "btn2"]);

    next = apply(next, { type: "block/move", ...target, from: 3, to: 0 });
    expect(custom(next, "a").blocks[0]?.id).toBe("btn2");

    next = apply(next, { type: "block/remove", ...target, blockId: "btn2" });
    expect(custom(next, "a").blocks.map((b) => b.id)).not.toContain("btn2");
  });

  it("enforces the block limit", () => {
    let next = base;
    for (let i = 0; i < MAX_BLOCKS + 3; i++) {
      next = apply(next, {
        type: "block/add",
        ...target,
        blockType: "text",
        id: `t${i}`,
      });
    }
    expect(custom(next, "a").blocks).toHaveLength(MAX_BLOCKS);
  });

  it("ignores block actions on sections that have no blocks", () => {
    const same = apply(theme, {
      type: "block/add",
      pageId: "support",
      sectionId: "support-faq",
      blockType: "text",
      id: "x",
    });
    expect(same).toBe(theme);
  });
});

describe("pageReducer: pages and collections", () => {
  it("updates page titles, collection copy and the shared template", () => {
    const next = apply(
      theme,
      { type: "page/update", pageId: "audio", patch: { title: "Sound" } },
      {
        type: "collection/update",
        pageId: "audio",
        patch: { description: "Loud." },
      },
      { type: "collectionTemplate/update", patch: { columnsDesktop: 3 } },
    );
    expect(next.pages.audio.title).toBe("Sound");
    expect(next.pages.audio.collection?.description).toBe("Loud.");
    expect(next.collectionTemplate.columnsDesktop).toBe(3);
  });
});

describe("history and selection with page actions", () => {
  it("undo restores a deleted section with its blocks", () => {
    let state = createEditorState(theme);
    state = editorReducer(state, addCustom("a"));
    const before = custom(state.history.present, "a");
    state = editorReducer(state, {
      type: "section/remove",
      pageId: "home",
      sectionId: "a",
    });
    state = editorReducer(state, { type: "history/undo" });
    expect(custom(state.history.present, "a")).toEqual(before);
  });

  it("falls back to the parent when undo removes the selected item", () => {
    let state = createEditorState(theme);
    state = editorReducer(state, addCustom("a"));
    state = editorReducer(state, {
      type: "ui/select",
      selection: { pageId: "home", sectionId: "a", blockId: "a-b1" },
    });
    expect(selectSelection(state)).toEqual({
      pageId: "home",
      sectionId: "a",
      blockId: "a-b1",
    });

    state = editorReducer(state, { type: "history/undo" });
    expect(selectSelection(state)).toEqual({ pageId: "home" });
  });

  it("keeps the preview path and selection in sync", () => {
    let state = createEditorState(theme);
    state = editorReducer(state, {
      type: "ui/navigate",
      path: "/collections/audio?x=1",
    });
    expect(state.ui.previewPath).toBe("/collections/audio");
    expect(state.ui.selection).toEqual({ pageId: "audio" });

    state = editorReducer(state, { type: "ui/navigate", path: "/nope" });
    expect(state.ui.previewPath).toBe("/nope");
    expect(state.ui.selection.pageId).toBe("audio");

    state = editorReducer(state, {
      type: "ui/select",
      selection: { pageId: "support" },
    });
    expect(state.ui.previewPath).toBe("/support");
  });
});
