"use client";

import { useEffect, useRef } from "react";
import { useEditorStatus, useThemeActions } from "./use-theme";
import { notifySaved } from "@/lib/notify";

/**
 * Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo, Ctrl/Cmd+S save.
 * Ignored during IME composition so the shortcut never interrupts text being composed.
 */
export function useHistoryShortcuts() {
  const { undo, redo, save } = useThemeActions();
  const { isDirty } = useEditorStatus();
  const isDirtyRef = useRef(isDirty);

  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.isComposing) return;
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === "y" && event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        redo();
      } else if (key === "s" && !event.shiftKey) {
        event.preventDefault();
        if (isDirtyRef.current) {
          save();
          notifySaved();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, save]);
}
