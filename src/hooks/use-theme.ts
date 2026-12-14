"use client";

import { useMemo } from "react";
import {
  selectCanRedo,
  selectCanUndo,
  selectIsDirty,
  type Device,
} from "@/state/editor-reducer";
import { useEditorDispatch, useEditorState } from "@/state/theme-context";
import type {
  ItemListMap,
  ListAddAction,
  ListRemoveAction,
  ListUpdateItemAction,
  MovableList,
} from "@/state/theme-reducer";
import type { FieldUpdate, SectionId, ThemeSettings } from "@/types/theme";

/** One section of the live draft, typed by its id: `useThemeSection('hero')` → HeroSettings. */
export function useThemeSection<S extends SectionId>(
  section: S,
): ThemeSettings[S] {
  return useEditorState().history.present[section];
}

export function useDraftTheme(): ThemeSettings {
  return useEditorState().history.present;
}

export function useEditorUi() {
  return useEditorState().ui;
}

export function useEditorStatus() {
  const state = useEditorState();
  return {
    canUndo: selectCanUndo(state),
    canRedo: selectCanRedo(state),
    isDirty: selectIsDirty(state),
    lastSavedAt: state.savedAt,
    hydrated: state.hydrated,
  };
}

export interface UpdateFieldOptions {
  /** Merge rapid edits to this field into one undo step (use for typing). */
  coalesce?: boolean;
}

type ItemListSection = keyof ItemListMap;
type ItemListKey<S extends ItemListSection> = keyof ItemListMap[S];
type ItemOf<
  S extends ItemListSection,
  K extends ItemListKey<S>,
> = ItemListMap[S][K];

/**
 * Typed, memoised action creators. Anything impure (ids, timestamps) is produced here
 * and passed in the action, so the reducers stay pure and deterministic.
 */
export function useThemeActions() {
  const dispatch = useEditorDispatch();

  return useMemo(
    () => ({
      updateField<S extends SectionId, K extends keyof ThemeSettings[S]>(
        section: S,
        key: K,
        value: ThemeSettings[S][K],
        { coalesce = false }: UpdateFieldOptions = {},
      ) {
        // The generic signature guarantees the triple matches; FieldUpdate is the
        // distributed form of the same constraint, which TS cannot infer from generics.
        const action = {
          type: "field/update",
          section,
          key,
          value,
        } as FieldUpdate;
        dispatch(
          coalesce
            ? {
                ...action,
                meta: {
                  coalesceKey: `${section}.${String(key)}`,
                  at: Date.now(),
                },
              }
            : action,
        );
      },

      addListItem<S extends ItemListSection, K extends ItemListKey<S>>(
        section: S,
        key: K,
        item: Omit<ItemOf<S, K>, "id">,
      ) {
        dispatch({
          type: "list/add",
          section,
          key,
          item: { ...item, id: crypto.randomUUID() } as ItemOf<S, K>,
        } as ListAddAction);
      },

      updateListItem<S extends ItemListSection, K extends ItemListKey<S>>(
        section: S,
        key: K,
        id: string,
        patch: Partial<Omit<ItemOf<S, K>, "id">>,
      ) {
        dispatch({
          type: "list/update-item",
          section,
          key,
          id,
          patch,
          meta: {
            coalesceKey: `${section}.${String(key)}.${id}`,
            at: Date.now(),
          },
        } as ListUpdateItemAction);
      },

      removeListItem<S extends ItemListSection, K extends ItemListKey<S>>(
        section: S,
        key: K,
        id: string,
      ) {
        dispatch({ type: "list/remove", section, key, id } as ListRemoveAction);
      },

      moveListItem(list: MovableList, from: number, to: number) {
        dispatch({ type: "list/move", ...list, from, to });
      },

      reorderSections(from: number, to: number) {
        dispatch({ type: "sections/reorder", from, to });
      },

      replaceTheme(theme: ThemeSettings) {
        dispatch({ type: "theme/replace", theme });
      },

      undo: () => dispatch({ type: "history/undo" }),
      redo: () => dispatch({ type: "history/redo" }),
      save: () => dispatch({ type: "editor/save", at: Date.now() }),
      discard: () => dispatch({ type: "editor/discard" }),
      setTab: (tab: SectionId) => dispatch({ type: "ui/set-tab", tab }),
      setDevice: (device: Device) =>
        dispatch({ type: "ui/set-device", device }),
    }),
    [dispatch],
  );
}

export type ThemeActions = ReturnType<typeof useThemeActions>;
