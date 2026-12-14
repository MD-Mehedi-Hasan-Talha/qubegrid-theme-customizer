import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import type { UpdateFieldOptions } from "@/hooks/use-theme";
import type { UrlRules } from "@/lib/validation";
import type { HexColor, SectionId, ThemeSettings } from "@/types/theme";

/** Keys of `T` whose values are assignable to `V`. */
export type KeysOfType<T, V> = {
  [K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T];

export interface SelectOption {
  value: string;
  label: string;
  /** Optional CSS font-family used to render this option (font picker). */
  fontFamily?: string;
}

/** A sub-field inside one item of a list field (e.g. a nav item's label). */
export interface ListItemField {
  key: string;
  label: string;
  type: "text" | "url" | "select";
  placeholder?: string;
  maxLength?: number;
  options?: SelectOption[];
  rules?: UrlRules;
}

/** The value each field type edits. */
export interface FieldValueMap {
  text: string;
  textarea: string;
  url: string;
  image: string;
  color: HexColor;
  toggle: boolean;
  number: number;
  select: string;
  list: { id: string }[];
  "product-picker": string[];
}

export type FieldType = keyof FieldValueMap;

/** Options specific to each field type. */
export interface FieldOptionsMap {
  text: { maxLength?: number; placeholder?: string };
  textarea: { maxLength?: number; placeholder?: string; rows?: number };
  url: { placeholder?: string; rules: UrlRules };
  image: { maxBytes: number; placeholder?: string };
  color: object;
  toggle: object;
  number: { min: number; max: number; step?: number; unit?: string };
  select: { options: SelectOption[] };
  list: {
    /** Which section owns the list; list edits use the list actions, not field/update. */
    listSection: "header" | "footer";
    itemFields: ListItemField[];
    /** Values for a newly added item (without its id). */
    newItem: Record<string, string>;
    /** Singular noun for the "Add …" button and screen-reader labels. */
    itemNoun: string;
    maxItems: number;
  };
  "product-picker": { max: number };
}

interface FieldBase<T> {
  label: string;
  description?: string;
  /** Extra guidance computed from the section's current values. */
  hint?: (values: T) => string | undefined;
  /** Hide the field unless this returns true. */
  visibleWhen?: (values: T) => boolean;
}

/**
 * A field definition for section `S`. The `key` must point at a property of that
 * section whose type matches what the field edits, so a colour picker cannot be
 * bound to a boolean, and a typo in a key is a compile error.
 */
export type FieldDef<S extends SectionId> = {
  [F in FieldType]: FieldBase<ThemeSettings[S]> & {
    type: F;
    key: KeysOfType<ThemeSettings[S], FieldValueMap[F]>;
  } & FieldOptionsMap[F];
}[FieldType];

/** The definition as a field component sees it: key widened to string. */
export type FieldConfig<F extends FieldType> = {
  type: F;
  key: string;
  label: string;
  description?: string;
} & FieldOptionsMap[F];

export interface FieldProps<F extends FieldType> {
  /** DOM id for the input, so labels can point at it. */
  id: string;
  section: SectionId;
  def: FieldConfig<F>;
  value: FieldValueMap[F];
  hint?: string;
  /** Stable across renders, so memoised fields only re-render when their value changes. */
  onFieldChange: (
    key: string,
    value: FieldValueMap[F],
    options?: UpdateFieldOptions,
  ) => void;
}

export type FieldRegistry = {
  [F in FieldType]: ComponentType<FieldProps<F>>;
};

export interface SectionSchema<S extends SectionId> {
  id: S;
  label: string;
  /** Short label for the tab grid. */
  tabLabel: string;
  description: string;
  icon: LucideIcon;
  /** Boolean key that shows the section's enable switch in the tab header. */
  toggleKey?: KeysOfType<ThemeSettings[S], boolean>;
  fields: FieldDef<S>[];
  /** Extra panel content rendered after the fields (e.g. the Layout card). */
  addon?: ComponentType;
}

export type AnySectionSchema = {
  [S in SectionId]: SectionSchema<S>;
}[SectionId];
