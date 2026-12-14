"use client";

import { MotionConfig } from "framer-motion";
import { useEditorStatus } from "@/hooks/use-theme";
import { useHistoryShortcuts } from "@/hooks/use-history-shortcuts";
import { usePersistence } from "@/hooks/use-persistence";
import { useUnsavedChangesGuard } from "@/hooks/use-unsaved-changes-guard";
import { EditorProvider } from "@/state/theme-context";
import { CustomizerShell } from "./customizer-shell";

/** Side effects that belong to the editor as a whole; renders nothing. */
function EditorEffects() {
  const { isDirty } = useEditorStatus();
  usePersistence();
  useHistoryShortcuts();
  useUnsavedChangesGuard(isDirty);
  return null;
}

/** Client root of the customizer. `reducedMotion="user"` honours the OS setting. */
export function Customizer() {
  return (
    <MotionConfig reducedMotion="user">
      <EditorProvider>
        <EditorEffects />
        <CustomizerShell />
      </EditorProvider>
    </MotionConfig>
  );
}
