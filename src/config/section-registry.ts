import {
  HelpCircle,
  Image as ImageIcon,
  LayoutGrid,
  LayoutTemplate,
  Mail,
  Rows3,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { FieldDefFor } from "@/components/customizer/form-renderer/types";
import type {
  AddableSectionType,
  ContactSection,
  CustomSection,
  FaqSection,
  PageSection,
  PageSectionType,
} from "@/types/theme";
import { blockSummary } from "./block-registry";

export interface SectionMeta {
  label: string;
  icon: LucideIcon;
  /** Custom, FAQ and Contact can be deleted and duplicated; the rest only hidden. */
  removable: boolean;
}

export const SECTION_META: Record<PageSectionType, SectionMeta> = {
  hero: { label: "Hero banner", icon: LayoutTemplate, removable: false },
  featuredProducts: {
    label: "Featured products",
    icon: Sparkles,
    removable: false,
  },
  custom: { label: "Custom content", icon: Rows3, removable: true },
  collectionBanner: {
    label: "Collection banner",
    icon: ImageIcon,
    removable: false,
  },
  productGrid: { label: "Product grid", icon: LayoutGrid, removable: false },
  faq: { label: "FAQ", icon: HelpCircle, removable: true },
  contact: { label: "Contact", icon: Mail, removable: true },
};

/** What the "Add section" menu offers, in order. */
export const ADDABLE_SECTIONS: {
  type: AddableSectionType;
  description: string;
}[] = [
  { type: "custom", description: "Heading, text and button blocks" },
  { type: "faq", description: "Questions in an accordion" },
  { type: "contact", description: "Email, phone, hours and a form" },
];

/** A short description of a section's content for its row in the editor. */
export function sectionSummary(section: PageSection): string {
  switch (section.type) {
    case "custom": {
      const first = section.blocks[0];
      return first ? blockSummary(first) : "Empty";
    }
    case "faq":
      return `${section.items.length} ${section.items.length === 1 ? "question" : "questions"}`;
    case "contact":
      return section.heading;
    default:
      return "";
  }
}

export const CUSTOM_SECTION_FIELDS: FieldDefFor<CustomSection>[] = [
  {
    type: "segmented",
    key: "background",
    label: "Background",
    options: [
      { value: "none", label: "None" },
      { value: "soft", label: "Soft" },
      { value: "primary", label: "Primary" },
      { value: "secondary", label: "Secondary" },
    ],
  },
  {
    type: "segmented",
    key: "spacing",
    label: "Spacing",
    options: [
      { value: "sm", label: "Small" },
      { value: "md", label: "Medium" },
      { value: "lg", label: "Large" },
    ],
  },
  {
    type: "segmented",
    key: "width",
    label: "Width",
    options: [
      { value: "narrow", label: "Narrow" },
      { value: "wide", label: "Wide" },
    ],
  },
];

export const FAQ_SECTION_FIELDS: FieldDefFor<FaqSection>[] = [
  { type: "text", key: "heading", label: "Heading", maxLength: 80 },
];

export const CONTACT_SECTION_FIELDS: FieldDefFor<ContactSection>[] = [
  { type: "text", key: "heading", label: "Heading", maxLength: 80 },
  { type: "text", key: "email", label: "Email", maxLength: 80 },
  { type: "text", key: "phone", label: "Phone", maxLength: 30 },
  {
    type: "text",
    key: "hours",
    label: "Opening hours",
    maxLength: 60,
    placeholder: "Sat–Thu, 10 AM–7 PM",
  },
  { type: "toggle", key: "showForm", label: "Show contact form" },
];
