"use client";

import { useMemo } from "react";
import {
  selectCanRedo,
  selectCanUndo,
  selectIsDirty,
  selectSelection,
  type Device,
  type Selection,
  type TabId,
} from "@/state/editor-reducer";
import type { BlockPatch, SectionPatch } from "@/state/page-reducer";
import { useEditorDispatch, useEditorState } from "@/state/theme-context";
import type {
  ItemListMap,
  ListAddAction,
  ListRemoveAction,
  ListUpdateItemAction,
  MovableList,
} from "@/state/theme-reducer";
import type {
  AddableSectionType,
  BlockType,
  CollectionConfig,
  CollectionTemplateSettings,
  FieldUpdate,
  PageId,
  SectionId,
  ThemeSettings,
} from "@/types/theme";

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

/** The Pages tab selection, with deleted sections or blocks resolved to their parent. */
export function useSelection(): Selection {
  return selectSelection(useEditorState());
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

      // ---- pages, sections and blocks ------------------------------------

      /** Adds a section and returns its id so the caller can select it. */
      addSection(
        pageId: PageId,
        sectionType: AddableSectionType,
        index?: number,
      ) {
        const id = crypto.randomUUID();
        dispatch({ type: "section/add", pageId, sectionType, id, index });
        return id;
      },

      updateSection(pageId: PageId, sectionId: string, patch: SectionPatch) {
        dispatch({
          type: "section/update",
          pageId,
          sectionId,
          patch,
          meta: {
            coalesceKey: `section.${sectionId}.${Object.keys(patch).join(",")}`,
            at: Date.now(),
          },
        });
      },

      removeSection(pageId: PageId, sectionId: string) {
        dispatch({ type: "section/remove", pageId, sectionId });
      },

      toggleSection(pageId: PageId, sectionId: string) {
        dispatch({ type: "section/toggle", pageId, sectionId });
      },

      duplicateSection(pageId: PageId, sectionId: string) {
        const id = crypto.randomUUID();
        dispatch({ type: "section/duplicate", pageId, sectionId, id });
        return id;
      },

      moveSection(pageId: PageId, from: number, to: number) {
        dispatch({ type: "section/move", pageId, from, to });
      },

      addBlock(pageId: PageId, sectionId: string, blockType: BlockType) {
        const id = crypto.randomUUID();
        dispatch({ type: "block/add", pageId, sectionId, blockType, id });
        return id;
      },

      updateBlock(
        pageId: PageId,
        sectionId: string,
        blockId: string,
        patch: BlockPatch,
      ) {
        dispatch({
          type: "block/update",
          pageId,
          sectionId,
          blockId,
          patch,
          meta: {
            coalesceKey: `block.${blockId}.${Object.keys(patch).join(",")}`,
            at: Date.now(),
          },
        });
      },

      removeBlock(pageId: PageId, sectionId: string, blockId: string) {
        dispatch({ type: "block/remove", pageId, sectionId, blockId });
      },

      duplicateBlock(pageId: PageId, sectionId: string, blockId: string) {
        const id = crypto.randomUUID();
        dispatch({ type: "block/duplicate", pageId, sectionId, blockId, id });
        return id;
      },

      moveBlock(pageId: PageId, sectionId: string, from: number, to: number) {
        dispatch({ type: "block/move", pageId, sectionId, from, to });
      },

      updatePage(pageId: PageId, patch: { title?: string }) {
        dispatch({
          type: "page/update",
          pageId,
          patch,
          meta: { coalesceKey: `page.${pageId}.title`, at: Date.now() },
        });
      },

      updateCollection(
        pageId: PageId,
        patch: Partial<
          Pick<CollectionConfig, "title" | "description" | "bannerImageUrl">
        >,
      ) {
        dispatch({
          type: "collection/update",
          pageId,
          patch,
          meta: {
            coalesceKey: `collection.${pageId}.${Object.keys(patch).join(",")}`,
            at: Date.now(),
          },
        });
      },

      updateCollectionTemplate(patch: Partial<CollectionTemplateSettings>) {
        dispatch({ type: "collectionTemplate/update", patch });
      },

      navigate: (path: string) => dispatch({ type: "ui/navigate", path }),
      select: (selection: Selection) =>
        dispatch({ type: "ui/select", selection }),

      replaceTheme(theme: ThemeSettings) {
        dispatch({ type: "theme/replace", theme });
      },

      undo: () => dispatch({ type: "history/undo" }),
      redo: () => dispatch({ type: "history/redo" }),
      save: () => dispatch({ type: "editor/save", at: Date.now() }),
      discard: () => dispatch({ type: "editor/discard" }),
      setTab: (tab: TabId) => dispatch({ type: "ui/set-tab", tab }),
      setDevice: (device: Device) =>
        dispatch({ type: "ui/set-device", device }),
    }),
    [dispatch],
  );
}

export type ThemeActions = ReturnType<typeof useThemeActions>;
