"use client";

import { useCallback, type ComponentType } from "react";
import {
  useThemeActions,
  useThemeSection,
  type UpdateFieldOptions,
} from "@/hooks/use-theme";
import type { SectionId, ThemeSettings } from "@/types/theme";
import { FIELD_REGISTRY } from "./field-registry";
import type {
  FieldDefFor,
  FieldProps,
  FieldType,
  SectionSchema,
} from "./types";

export type FieldChangeHandler = (
  key: string,
  value: unknown,
  options?: UpdateFieldOptions,
) => void;

/**
 * Renders typed field definitions against any values object: a theme section, a
 * block, a section's settings. Each field gets its value and one stable change
 * handler, so typing in one field re-renders only that field.
 */
export function FieldList<T extends object>({
  fields,
  values,
  onFieldChange,
  idPrefix,
}: {
  fields: readonly FieldDefFor<T>[];
  values: T;
  onFieldChange: FieldChangeHandler;
  /** Makes input ids unique when several forms are on screen. */
  idPrefix: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      {fields.map((field) => {
        if (field.visibleWhen && !field.visibleWhen(values)) return null;
        const Field = FIELD_REGISTRY[field.type] as ComponentType<
          FieldProps<FieldType>
        >;
        const key = String(field.key);
        return (
          <Field
            key={key}
            id={`field-${idPrefix}-${key}`}
            def={field as unknown as FieldProps<FieldType>["def"]}
            value={
              values[field.key as keyof T] as FieldProps<FieldType>["value"]
            }
            hint={field.hint?.(values)}
            onFieldChange={onFieldChange}
          />
        );
      })}
    </div>
  );
}

/** Renders one of the five theme sections from its schema. */
export function FormRenderer<S extends SectionId>({
  schema,
}: {
  schema: SectionSchema<S>;
}) {
  const section = schema.id;
  const values = useThemeSection(section);
  const { updateField } = useThemeActions();

  const onFieldChange = useCallback<FieldChangeHandler>(
    (key, value, options) => {
      // FieldDef already ties each key to a value type; the widened key is restored here.
      updateField(
        section,
        key as keyof ThemeSettings[S],
        value as ThemeSettings[S][keyof ThemeSettings[S]],
        options,
      );
    },
    [section, updateField],
  );

  return (
    <FieldList
      fields={schema.fields}
      values={values as ThemeSettings[S] & object}
      onFieldChange={onFieldChange}
      idPrefix={section}
    />
  );
}
