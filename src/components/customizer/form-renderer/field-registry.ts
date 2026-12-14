import type { FieldRegistry } from "./types";
import { SegmentedField } from "./fields/segmented-field";
import { ColorField } from "./fields/color-field";
import { NumberField, SelectField, ToggleField } from "./fields/choice-fields";
import { ImageField } from "./fields/image-field";
import { ListField } from "./fields/list-field";
import { ProductPickerField } from "./fields/product-picker-field";
import { TextField, TextareaField } from "./fields/text-field";
import { UrlField } from "./fields/url-field";

/** Maps each `field.type` to the component that edits it. */
export const FIELD_REGISTRY: FieldRegistry = {
  text: TextField,
  textarea: TextareaField,
  url: UrlField,
  image: ImageField,
  color: ColorField,
  toggle: ToggleField,
  number: NumberField,
  select: SelectField,
  segmented: SegmentedField,
  list: ListField,
  "product-picker": ProductPickerField,
};
