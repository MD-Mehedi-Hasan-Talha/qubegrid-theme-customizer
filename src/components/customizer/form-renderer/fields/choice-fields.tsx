"use client";

import { memo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { FieldProps } from "../types";
import { FieldShell } from "../field-shell";

export const SelectField = memo(function SelectField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"select">) {
  const selected = def.options.find((option) => option.value === value);
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
    >
      <Select
        value={value}
        onValueChange={(next) => onFieldChange(def.key, next)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue>
            <span style={{ fontFamily: selected?.fontFamily }}>
              {selected?.label}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {def.options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <span style={{ fontFamily: option.fontFamily }}>
                {option.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
});

export const ToggleField = memo(function ToggleField({
  id,
  def,
  value,
  onFieldChange,
}: FieldProps<"toggle">) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2.5">
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={id}>{def.label}</Label>
        {def.description && (
          <p className="text-xs text-muted-foreground">{def.description}</p>
        )}
      </div>
      <Switch
        id={id}
        checked={value}
        onCheckedChange={(checked) => onFieldChange(def.key, checked)}
      />
    </div>
  );
});

export const NumberField = memo(function NumberField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"number">) {
  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
      aside={
        <span className="text-sm font-medium tabular-nums" aria-hidden>
          {value}
          {def.unit}
        </span>
      }
    >
      <Slider
        id={id}
        min={def.min}
        max={def.max}
        step={def.step ?? 1}
        value={[value]}
        aria-label={def.label}
        onValueChange={([next]) => {
          if (next !== undefined)
            onFieldChange(def.key, next, { coalesce: true });
        }}
        className="py-2"
      />
      <div
        className="flex justify-between text-xs text-muted-foreground"
        aria-hidden
      >
        <span>{def.min}</span>
        <span>{def.max}</span>
      </div>
    </FieldShell>
  );
});
