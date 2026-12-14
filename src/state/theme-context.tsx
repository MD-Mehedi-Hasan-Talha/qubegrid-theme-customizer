"use client";

import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type PropsWithChildren,
} from "react";
import { DEFAULT_THEME } from "@/config/defaults";
import type { ThemeSettings } from "@/types/theme";
import {
  createEditorState,
  editorReducer,
  type EditorAction,
  type EditorState,
} from "./editor-reducer";

// State and dispatch live in separate contexts: `dispatch` from useReducer is stable,
// so components that only dispatch never re-render when the theme changes.
const EditorStateContext = createContext<EditorState | null>(null);
const EditorDispatchContext = createContext<Dispatch<EditorAction> | null>(
  null,
);

interface EditorProviderProps extends PropsWithChildren {
  /** Starting theme; tests pass their own. Storage hydration happens separately. */
  initialTheme?: ThemeSettings;
}

export function EditorProvider({
  initialTheme = DEFAULT_THEME,
  children,
}: EditorProviderProps) {
  const [state, dispatch] = useReducer(
    editorReducer,
    initialTheme,
    createEditorState,
  );
  return (
    <EditorDispatchContext.Provider value={dispatch}>
      <EditorStateContext.Provider value={state}>
        {children}
      </EditorStateContext.Provider>
    </EditorDispatchContext.Provider>
  );
}

export function useEditorState(): EditorState {
  const state = useContext(EditorStateContext);
  if (!state)
    throw new Error("useEditorState must be used inside <EditorProvider>");
  return state;
}

export function useEditorDispatch(): Dispatch<EditorAction> {
  const dispatch = useContext(EditorDispatchContext);
  if (!dispatch) {
    throw new Error("useEditorDispatch must be used inside <EditorProvider>");
  }
  return dispatch;
}
