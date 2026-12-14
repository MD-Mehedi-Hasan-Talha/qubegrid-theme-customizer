"use client";

import { useState } from "react";

/**
 * Local text state for an input whose value must pass validation before it reaches
 * the theme. Invalid text stays in the input with an error; the theme (and preview)
 * keep the last valid value. If the committed value changes from outside, e.g. undo,
 * the input resets to it.
 */
export function useValidatedText(
  value: string,
  validate: (text: string) => string | null,
  commit: (text: string) => void,
) {
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [syncedValue, setSyncedValue] = useState(value);

  // Adjust state during render when the prop changes (React's recommended pattern).
  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value);
    setError(null);
  }

  function onTextChange(next: string) {
    setText(next);
    const message = validate(next);
    setError(message);
    if (message === null && next !== value) commit(next);
  }

  return { text, error, onTextChange };
}
