import { describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import {
  createEditorState,
  editorReducer,
  selectCanRedo,
  selectCanUndo,
  selectDraft,
  selectIsDirty,
  type EditorAction,
} from "@/state/editor-reducer";

const editHeading = (value: string): EditorAction => ({
  type: "field/update",
  section: "hero",
  key: "heading",
  value,
});

describe("editorReducer", () => {
  it("starts clean, with nothing to undo", () => {
    const state = createEditorState(DEFAULT_THEME);
    expect(selectIsDirty(state)).toBe(false);
    expect(selectCanUndo(state)).toBe(false);
    expect(selectCanRedo(state)).toBe(false);
  });

  it("becomes dirty after an edit and clean again after undo", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, editHeading("Summer Sale"));
    expect(selectIsDirty(state)).toBe(true);

    state = editorReducer(state, { type: "history/undo" });
    expect(selectIsDirty(state)).toBe(false);
  });

  it("is not dirty when an edit is reverted by hand", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, editHeading("Summer Sale"));
    state = editorReducer(state, editHeading(DEFAULT_THEME.hero.heading));
    expect(selectIsDirty(state)).toBe(false);
  });

  it("save marks the draft as saved but keeps history", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, editHeading("Summer Sale"));
    state = editorReducer(state, { type: "editor/save", at: 42 });

    expect(selectIsDirty(state)).toBe(false);
    expect(state.savedAt).toBe(42);
    expect(selectCanUndo(state)).toBe(true);

    state = editorReducer(state, { type: "history/undo" });
    expect(selectIsDirty(state)).toBe(true);
  });

  it("discard reverts to the saved theme and can be undone", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, editHeading("Summer Sale"));
    state = editorReducer(state, { type: "editor/discard" });

    expect(selectDraft(state).hero.heading).toBe(DEFAULT_THEME.hero.heading);
    expect(selectIsDirty(state)).toBe(false);

    state = editorReducer(state, { type: "history/undo" });
    expect(selectDraft(state).hero.heading).toBe("Summer Sale");
  });

  it("keeps UI state out of history", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, { type: "ui/set-tab", tab: "hero" });
    state = editorReducer(state, { type: "ui/set-device", device: "mobile" });
    expect(selectCanUndo(state)).toBe(false);

    state = editorReducer(state, editHeading("Summer Sale"));
    state = editorReducer(state, { type: "history/undo" });
    expect(state.ui).toMatchObject({ activeTab: "hero", device: "mobile" });
  });

  it("hydrate replaces draft and saved and clears history", () => {
    let state = createEditorState(DEFAULT_THEME);
    state = editorReducer(state, editHeading("Typed before hydrate"));
    const draft = {
      ...DEFAULT_THEME,
      hero: { ...DEFAULT_THEME.hero, heading: "Draft" },
    };
    state = editorReducer(state, {
      type: "editor/hydrate",
      draft,
      saved: DEFAULT_THEME,
      savedAt: 7,
    });
    expect(selectDraft(state)).toBe(draft);
    expect(selectIsDirty(state)).toBe(true);
    expect(selectCanUndo(state)).toBe(false);
  });
});
