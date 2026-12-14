"use client";

import { memo } from "react";
import { Input } from "@/components/ui/input";
import { useValidatedText } from "@/hooks/use-validated-text";
import { normalizeHex, readableTextOn } from "@/lib/color";
import type { HexColor } from "@/types/theme";
import type { FieldProps } from "../types";
import { FieldShell } from "../field-shell";

export const ColorField = memo(function ColorField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"color">) {
  const commit = (next: string) => {
    const hex = normalizeHex(next);
    if (hex && hex !== value) onFieldChange(def.key, hex, { coalesce: true });
    return hex ?? undefined;
  };
  const { text, error, onTextChange } = useValidatedText(
    value,
    (next) => (normalizeHex(next) ? null : "Use a hex colour like #0D9488."),
    commit,
  );
  const sample = readableTextOn(value as HexColor);

  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
      error={error}
    >
      <div className="flex items-center gap-2">
        <label
          className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-md border shadow-xs focus-within:ring-[3px] focus-within:ring-ring/50"
          style={{ backgroundColor: value }}
        >
          <span className="sr-only">{`${def.label} picker`}</span>
          <input
            type="color"
            value={(normalizeHex(value) ?? "#000000").toLowerCase()}
            onChange={(event) => commit(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          id={id}
          value={text}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          className="font-mono uppercase"
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [def.description && `${id}-description`, error && `${id}-error`]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(event) => onTextChange(event.target.value)}
        />
        <span
          className="flex h-9 shrink-0 items-center rounded-md px-2 text-[19px] leading-none font-bold"
          style={{ backgroundColor: value, color: sample }}
          title="Preview of text on this colour"
          aria-hidden
        >
          Aa
        </span>
      </div>
    </FieldShell>
  );
});
