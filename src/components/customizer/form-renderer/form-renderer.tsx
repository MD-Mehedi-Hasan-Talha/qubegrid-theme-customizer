"use client";

import { useCallback, type ComponentType } from "react";
import {
  useThemeActions,
  useThemeSection,
  type UpdateFieldOptions,
} from "@/hooks/use-theme";
import type { SectionId, ThemeSettings } from "@/types/theme";
import { FIELD_REGISTRY } from "./field-registry";
import type { FieldProps, FieldType, SectionSchema } from "./types";

/**
 * Renders a section's fields from its schema. Each field gets its value from the
 * section slice and one stable change handler, so typing in one field re-renders
 * only that field.
 */
export function FormRenderer<S extends SectionId>({
  schema,
}: {
  schema: SectionSchema<S>;
}) {
  const section = schema.id;
  const values = useThemeSection(section);
  const { updateField } = useThemeActions();

  const onFieldChange = useCallback(
    (key: string, value: unknown, options?: UpdateFieldOptions) => {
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
    <div className="flex flex-col gap-5">
      {schema.fields.map((field) => {
        if (field.visibleWhen && !field.visibleWhen(values)) return null;
        const Field = FIELD_REGISTRY[field.type] as ComponentType<
          FieldProps<FieldType>
        >;
        const key = String(field.key);
        return (
          <Field
            key={key}
            id={`field-${section}-${key}`}
            section={section}
            def={field as unknown as FieldProps<FieldType>["def"]}
            value={values[field.key] as FieldProps<FieldType>["value"]}
            hint={field.hint?.(values)}
            onFieldChange={onFieldChange}
          />
        );
      })}
    </div>
  );
}
