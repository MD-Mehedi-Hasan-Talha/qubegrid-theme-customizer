import { deepEqual } from "@/lib/utils";
import type { SectionId, ThemeSettings } from "@/types/theme";
import {
  createHistory,
  withHistory,
  type History,
  type HistoryAction,
} from "./history";
import { themeReducer, type ThemeAction } from "./theme-reducer";

export type Device = "desktop" | "mobile";

export interface EditorState {
  /** `history.present` is the live draft shown in the preview. */
  history: History<ThemeSettings>;
  /** The theme as of the last explicit Save. Discard returns here. */
  saved: ThemeSettings;
  savedAt: number | null;
  /** False until the persisted theme has been read from storage after mount. */
  hydrated: boolean;
  /** UI state lives outside history: undo reverts content, not the active tab. */
  ui: { activeTab: SectionId; device: Device };
}

export type ThemeHistoryAction = HistoryAction<ThemeAction, ThemeSettings>;

export type EditorAction =
  | ThemeHistoryAction
  | { type: "editor/save"; at: number }
  | { type: "editor/discard" }
  | {
      type: "editor/hydrate";
      draft: ThemeSettings;
      saved: ThemeSettings;
      savedAt: number | null;
    }
  | { type: "ui/set-tab"; tab: SectionId }
  | { type: "ui/set-device"; device: Device };

const themeHistoryReducer = withHistory(themeReducer);

export function createEditorState(theme: ThemeSettings): EditorState {
  return {
    history: createHistory(theme),
    saved: theme,
    savedAt: null,
    hydrated: false,
    ui: { activeTab: "general", device: "desktop" },
  };
}

export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  switch (action.type) {
    case "editor/save":
      if (state.saved === state.history.present) return state;
      return { ...state, saved: state.history.present, savedAt: action.at };

    case "editor/discard": {
      // Discard is a normal edit, so an accidental discard can be undone.
      const history = themeHistoryReducer(state.history, {
        type: "theme/replace",
        theme: state.saved,
      });
      return history === state.history ? state : { ...state, history };
    }

    case "editor/hydrate":
      return {
        ...state,
        history: createHistory(action.draft),
        saved: action.saved,
        savedAt: action.savedAt,
        hydrated: true,
      };

    case "ui/set-tab":
      if (state.ui.activeTab === action.tab) return state;
      return { ...state, ui: { ...state.ui, activeTab: action.tab } };

    case "ui/set-device":
      if (state.ui.device === action.device) return state;
      return { ...state, ui: { ...state.ui, device: action.device } };

    default: {
      const history = themeHistoryReducer(state.history, action);
      return history === state.history ? state : { ...state, history };
    }
  }
}

export const selectDraft = (state: EditorState) => state.history.present;
export const selectCanUndo = (state: EditorState) =>
  state.history.past.length > 0;
export const selectCanRedo = (state: EditorState) =>
  state.history.future.length > 0;
export const selectIsDirty = (state: EditorState) =>
  state.history.present !== state.saved &&
  !deepEqual(state.history.present, state.saved);
