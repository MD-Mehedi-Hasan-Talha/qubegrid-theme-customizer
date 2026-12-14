"use client";

import { memo } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FieldProps } from "../types";
import { CharCount, FieldShell, describedBy } from "../field-shell";

export const TextField = memo(function TextField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"text">) {
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
      aside={<CharCount value={value} max={def.maxLength} />}
    >
      <Input
        id={id}
        value={value}
        maxLength={def.maxLength}
        placeholder={def.placeholder}
        aria-describedby={describedBy(id, def)}
        onChange={(event) =>
          onFieldChange(def.key, event.target.value, { coalesce: true })
        }
      />
    </FieldShell>
  );
});

export const TextareaField = memo(function TextareaField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"textarea">) {
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
      aside={<CharCount value={value} max={def.maxLength} />}
    >
      <Textarea
        id={id}
        value={value}
        rows={def.rows ?? 3}
        maxLength={def.maxLength}
        placeholder={def.placeholder}
        aria-describedby={describedBy(id, def)}
        className="resize-none"
        onChange={(event) =>
          onFieldChange(def.key, event.target.value, { coalesce: true })
        }
      />
    </FieldShell>
  );
});
