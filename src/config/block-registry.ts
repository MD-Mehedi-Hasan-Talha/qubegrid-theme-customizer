import {
  Heading,
  MousePointerClick,
  Pilcrow,
  type LucideIcon,
} from "lucide-react";
import type {
  FieldDefFor,
  SelectOption,
} from "@/components/customizer/form-renderer/types";
import { LINK_RULES } from "@/lib/validation";
import type { Block, BlockType } from "@/types/theme";

type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

export interface BlockDefinition<T extends BlockType> {
  label: string;
  icon: LucideIcon;
  /** Form fields, rendered by the same FieldList as every other editor form. */
  fields: FieldDefFor<BlockOf<T>>[];
  /** Short text for the block's row in the editor, e.g. "How can we help?". */
  summary: (block: BlockOf<T>) => string;
}

export const ALIGN_OPTIONS: SelectOption[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

const align = {
  type: "segmented",
  key: "align",
  label: "Alignment",
  options: ALIGN_OPTIONS,
} as const;

/** The only place that knows which block types exist and how they are edited. */
export const BLOCK_REGISTRY: { [T in BlockType]: BlockDefinition<T> } = {
  heading: {
    label: "Heading",
    icon: Heading,
    summary: (block) => block.text,
    fields: [
      { type: "text", key: "text", label: "Text", maxLength: 120 },
      {
        type: "segmented",
        key: "level",
        label: "Size",
        options: [
          { value: "h2", label: "Large (H2)" },
          { value: "h3", label: "Small (H3)" },
        ],
      },
      align,
    ],
  },
  text: {
    label: "Text",
    icon: Pilcrow,
    summary: (block) => block.text,
    fields: [
      {
        type: "textarea",
        key: "text",
        label: "Text",
        maxLength: 600,
        rows: 5,
        description: "Line breaks are kept.",
      },
      {
        type: "segmented",
        key: "size",
        label: "Size",
        options: [
          { value: "sm", label: "Small" },
          { value: "md", label: "Medium" },
          { value: "lg", label: "Large" },
        ],
      },
      align,
    ],
  },
  button: {
    label: "Button",
    icon: MousePointerClick,
    summary: (block) => block.label,
    fields: [
      { type: "text", key: "label", label: "Label", maxLength: 30 },
      {
        type: "url",
        key: "href",
        label: "Link",
        rules: LINK_RULES,
        placeholder: "/collections/audio",
        description: "Store paths like /shop open inside the store.",
      },
      {
        type: "segmented",
        key: "variant",
        label: "Style",
        options: [
          { value: "primary", label: "Primary" },
          { value: "secondary", label: "Secondary" },
          { value: "outline", label: "Outline" },
        ],
      },
      align,
    ],
  },
};

export const BLOCK_TYPES = Object.keys(BLOCK_REGISTRY) as BlockType[];

export function blockSummary(block: Block): string {
  const definition = BLOCK_REGISTRY[block.type] as BlockDefinition<BlockType>;
  return definition.summary(block as never).trim();
}
