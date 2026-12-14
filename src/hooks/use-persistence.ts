"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { DEFAULT_THEME } from "@/config/defaults";
import { useEditorDispatch, useEditorState } from "@/state/theme-context";
import {
  loadThemes,
  writeDraft,
  writeSaved,
  type WriteResult,
} from "@/state/persistence";

export const AUTOSAVE_DELAY_MS = 400;

function reportWriteFailure(result: WriteResult) {
  if (result.ok) return;
  toast.error(
    result.reason === "quota"
      ? "Browser storage is full. Your changes are kept in this tab, but won't survive a reload. Try a smaller image."
      : "Browser storage is unavailable. Your changes won't survive a reload.",
    { id: "storage-write-failed" },
  );
}

/**
 * Reads the persisted theme after mount (so server and client render the same
 * defaults first), then autosaves the draft with a debounce and writes the saved
 * theme whenever the user clicks Save.
 */
export function usePersistence() {
  const dispatch = useEditorDispatch();
  const { history, saved, savedAt, hydrated } = useEditorState();
  const draft = history.present;

  useEffect(() => {
    const loaded = loadThemes(DEFAULT_THEME);
    dispatch({
      type: "editor/hydrate",
      draft: loaded.draft,
      saved: loaded.saved,
      savedAt: loaded.savedAt,
    });
    if (loaded.recovered) {
      toast.warning(
        "Your stored theme couldn't be read, so the defaults were loaded.",
        {
          id: "storage-recovered",
        },
      );
    }
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(
      () => reportWriteFailure(writeDraft(draft)),
      AUTOSAVE_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [draft, hydrated]);

  // Skip the first run after hydration: the saved theme was just read from storage.
  const lastWrittenSaved = useRef<unknown>(null);
  useEffect(() => {
    if (!hydrated) return;
    if (lastWrittenSaved.current === null) {
      lastWrittenSaved.current = saved;
      return;
    }
    if (lastWrittenSaved.current === saved) return;
    lastWrittenSaved.current = saved;
    reportWriteFailure(writeSaved(saved, savedAt));
  }, [saved, savedAt, hydrated]);
}
