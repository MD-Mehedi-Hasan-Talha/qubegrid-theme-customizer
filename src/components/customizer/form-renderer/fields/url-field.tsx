"use client";

import { memo } from "react";
import { Input } from "@/components/ui/input";
import { useValidatedText } from "@/hooks/use-validated-text";
import { validateUrl, type UrlRules } from "@/lib/validation";
import type { FieldProps } from "../types";
import { FieldShell, describedBy } from "../field-shell";

/** A URL input that only commits valid values; shared by url, image and list fields. */
export function UrlInput({
  id,
  value,
  rules,
  placeholder,
  ariaLabel,
  describedById,
  onCommit,
}: {
  id: string;
  value: string;
  rules: UrlRules;
  placeholder?: string;
  ariaLabel?: string;
  describedById?: string;
  onCommit: (value: string) => void;
}) {
  const { text, error, onTextChange } = useValidatedText(
    value,
    (next) => validateUrl(next, rules),
    onCommit,
  );
  return (
    <>
      <Input
        id={id}
        type="text"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        value={text}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [describedById, error && `${id}-error`].filter(Boolean).join(" ") ||
          undefined
        }
        onChange={(event) => onTextChange(event.target.value)}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

export const UrlField = memo(function UrlField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"url">) {
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
    >
      <UrlInput
        id={id}
        value={value}
        rules={def.rules}
        placeholder={def.placeholder}
        describedById={describedBy(id, { description: def.description })}
        onCommit={(next) => onFieldChange(def.key, next, { coalesce: true })}
      />
    </FieldShell>
  );
});
