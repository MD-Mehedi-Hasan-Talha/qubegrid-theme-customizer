"use client";

import { memo } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { FieldProps } from "../types";
import { FieldShell } from "../field-shell";

/** A segmented control for a handful of options (alignment, size, style, …). */
export const SegmentedField = memo(function SegmentedField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"segmented">) {
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
    >
      <ToggleGroup
        id={id}
        type="single"
        variant="outline"
        size="sm"
        value={value}
        // Radix sends "" when the active item is clicked again; keep the selection.
        onValueChange={(next) => next && onFieldChange(def.key, next)}
        aria-label={def.label}
        className="w-full"
      >
        {def.options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="flex-1 data-[state=on]:bg-foreground data-[state=on]:text-background"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FieldShell>
  );
});
