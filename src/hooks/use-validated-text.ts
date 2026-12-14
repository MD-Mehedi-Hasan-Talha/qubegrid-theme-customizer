"use client";

import { useState } from "react";

/**
 * Local text state for an input whose value must pass validation before it reaches
 * the theme. Invalid text stays in the input with an error; the theme (and preview)
 * keep the last valid value. If the committed value changes from outside, e.g. undo,
 * the input resets to it.
 *
 * `commit` may return the value it actually stored (e.g. `#fde` → `#FFDDEE`). When
 * that value comes back as the prop, the input keeps what the user is typing instead
 * of jumping to the normalised form mid-word.
 */
export function useValidatedText(
  value: string,
  validate: (text: string) => string | null,
  commit: (text: string) => string | void,
) {
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [syncedValue, setSyncedValue] = useState(value);
  const [ownCommit, setOwnCommit] = useState<string | null>(null);

  // Adjust state during render when the prop changes (React's recommended pattern).
  if (value !== syncedValue) {
    setSyncedValue(value);
    setOwnCommit(null);
    if (value !== ownCommit) {
      setText(value);
      setError(null);
    }
  }

  function onTextChange(next: string) {
    setText(next);
    const message = validate(next);
    setError(message);
    if (message === null && next !== value) {
      const stored = commit(next);
      setOwnCommit(typeof stored === "string" ? stored : next);
    }
  }

  return { text, error, onTextChange };
}
