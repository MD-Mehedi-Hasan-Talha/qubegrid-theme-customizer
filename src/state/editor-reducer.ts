import {
  matchStoreRoute,
  normalizeStorePath,
  pagePath,
} from "@/lib/store-routes";
import { deepEqual } from "@/lib/utils";
import type { PageId, SectionId, ThemeSettings } from "@/types/theme";
import {
  createHistory,
  withHistory,
  type History,
  type HistoryAction,
} from "./history";
import { themeReducer, type ThemeAction } from "./theme-reducer";

export type Device = "desktop" | "mobile";

/** The five brief tabs plus the Pages tab. */
export type TabId = SectionId | "pages";

/** What the Pages tab is drilled into. Missing ids mean "the level above". */
export interface Selection {
  pageId: PageId;
  sectionId?: string;
  blockId?: string;
}

export interface EditorUi {
  activeTab: TabId;
  device: Device;
  /** Store path shown in the preview, e.g. "/collections/audio". May be unknown (404). */
  previewPath: string;
  selection: Selection;
}

export interface EditorState {
  /** `history.present` is the live draft shown in the preview. */
  history: History<ThemeSettings>;
  /** The theme as of the last explicit Save. Discard returns here. */
  saved: ThemeSettings;
  savedAt: number | null;
  /** False until the persisted theme has been read from storage after mount. */
  hydrated: boolean;
  /** UI state lives outside history: undo reverts content, not the active tab. */
  ui: EditorUi;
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
  | { type: "ui/set-tab"; tab: TabId }
  | { type: "ui/set-device"; device: Device }
  /** Open a store path in the preview (nav links, page switcher). */
  | { type: "ui/navigate"; path: string }
  /** Drill into a page, section or block; also shows that page in the preview. */
  | { type: "ui/select"; selection: Selection };

const themeHistoryReducer = withHistory(themeReducer);

export function createEditorState(theme: ThemeSettings): EditorState {
  return {
    history: createHistory(theme),
    saved: theme,
    savedAt: null,
    hydrated: false,
    ui: {
      activeTab: "general",
      device: "desktop",
      previewPath: "/",
      selection: { pageId: "home" },
    },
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

    case "ui/set-tab": {
      if (state.ui.activeTab === action.tab) return state;
      const ui = { ...state.ui, activeTab: action.tab };
      // Hero and Featured live on Home: show it, so edits are visible.
      const home = action.tab === "hero" || action.tab === "featuredProducts";
      return { ...state, ui: home ? showPage(ui, "home") : ui };
    }

    case "ui/set-device":
      if (state.ui.device === action.device) return state;
      return { ...state, ui: { ...state.ui, device: action.device } };

    case "ui/navigate": {
      const previewPath = normalizeStorePath(action.path);
      const route = matchStoreRoute(previewPath);
      const samePage = !route || route.pageId === state.ui.selection.pageId;
      if (previewPath === state.ui.previewPath) return state;
      return {
        ...state,
        ui: {
          ...state.ui,
          previewPath,
          // A 404 keeps the panel on the last real page.
          selection: samePage ? state.ui.selection : { pageId: route.pageId },
        },
      };
    }

    case "ui/select": {
      const { selection } = action;
      const route = matchStoreRoute(state.ui.previewPath);
      const previewPath =
        route?.pageId === selection.pageId
          ? state.ui.previewPath
          : pagePath(selection.pageId);
      return { ...state, ui: { ...state.ui, previewPath, selection } };
    }

    default: {
      const history = themeHistoryReducer(state.history, action);
      if (history === state.history) return state;
      // An edit to a page that is not on screen brings that page into the preview.
      const pageId = editedPage(action);
      const ui = pageId ? showPage(state.ui, pageId) : state.ui;
      return { ...state, history, ui };
    }
  }
}

/** The page an edit changes, when it belongs to exactly one page. */
function editedPage(action: ThemeHistoryAction): PageId | null {
  switch (action.type) {
    case "field/update":
      return action.section === "hero" || action.section === "featuredProducts"
        ? "home"
        : null;
    case "list/move":
      return action.section === "featuredProducts" ? "home" : null;
    default:
      return "pageId" in action ? action.pageId : null;
  }
}

/** Shows `pageId` in the preview unless it is already there. */
function showPage(ui: EditorUi, pageId: PageId): EditorUi {
  if (matchStoreRoute(ui.previewPath)?.pageId === pageId) return ui;
  return {
    ...ui,
    previewPath: pagePath(pageId),
    selection: ui.selection.pageId === pageId ? ui.selection : { pageId },
  };
}

export const selectDraft = (state: EditorState) => state.history.present;
export const selectCanUndo = (state: EditorState) =>
  state.history.past.length > 0;
export const selectCanRedo = (state: EditorState) =>
  state.history.future.length > 0;
export const selectIsDirty = (state: EditorState) =>
  state.history.present !== state.saved &&
  !deepEqual(state.history.present, state.saved);

/**
 * The selection with dangling ids removed: if undo deleted the selected section or
 * block, the selection falls back to its parent instead of pointing at nothing.
 */
export function selectSelection(state: EditorState): Selection {
  const { selection } = state.ui;
  const page = state.history.present.pages[selection.pageId];
  const section = page.sections.find((s) => s.id === selection.sectionId);
  if (!section) return { pageId: selection.pageId };
  const hasBlock =
    section.type === "custom" &&
    section.blocks.some((block) => block.id === selection.blockId);
  return hasBlock
    ? selection
    : { pageId: selection.pageId, sectionId: section.id };
}
