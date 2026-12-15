import {
  LayoutTemplate,
  PanelBottom,
  PanelTop,
  Settings2,
  Sparkles,
} from "lucide-react";
import type {
  AnySectionSchema,
  SectionSchema,
  SelectOption,
} from "@/components/customizer/form-renderer/types";
import { SectionOrderList } from "@/components/customizer/section-order-list";
import { FONTS } from "@/config/fonts";
import { MAX_IMAGE_BYTES } from "@/config/limits";
import { SOCIAL_PLATFORM_LABELS, nextSocialLink } from "@/config/social";
import { LINK_RULES, SOCIAL_RULES } from "@/lib/validation";
import type { FontKey, SectionId, SocialPlatform } from "@/types/theme";

export const MAX_FEATURED_PRODUCTS = 8;

/** Identity helper so each schema infers its own section type. */
function defineSection<S extends SectionId>(schema: SectionSchema<S>) {
  return schema;
}

const FONT_OPTIONS: SelectOption[] = (Object.keys(FONTS) as FontKey[]).map(
  (key) => ({
    value: key,
    label: FONTS[key].label,
    fontFamily: FONTS[key].cssVar,
  }),
);

const SOCIAL_OPTIONS: SelectOption[] = (
  Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]
).map((value) => ({ value, label: SOCIAL_PLATFORM_LABELS[value] }));

const general = defineSection({
  id: "general",
  label: "General",
  tabLabel: "General",
  description: "Store name, brand colours, typography and page layout.",
  icon: Settings2,
  fields: [
    { type: "text", key: "storeName", label: "Store name", maxLength: 40 },
    {
      type: "color",
      key: "primaryColor",
      label: "Primary colour",
      description:
        "Buttons and links. Text on it switches between light and dark automatically.",
    },
    {
      type: "color",
      key: "secondaryColor",
      label: "Secondary colour",
      description: "Announcement bar, badges and footer.",
    },
    { type: "select", key: "fontFamily", label: "Font", options: FONT_OPTIONS },
  ],
  addon: SectionOrderList,
});

const header = defineSection({
  id: "header",
  label: "Header",
  tabLabel: "Header",
  description: "Logo, navigation and the announcement bar.",
  icon: PanelTop,
  fields: [
    {
      type: "image",
      key: "logoUrl",
      label: "Logo",
      description: "Leave empty to show the store name as a text logo.",
      maxBytes: MAX_IMAGE_BYTES,
      placeholder: "https://example.com/logo.png",
    },
    {
      type: "list",
      key: "navItems",
      label: "Navigation",
      listSection: "header",
      itemNoun: "link",
      maxItems: 6,
      newItem: { label: "New link", href: "/" },
      itemFields: [
        { key: "label", label: "Label", type: "text", maxLength: 24 },
        {
          key: "href",
          label: "Link",
          type: "url",
          rules: LINK_RULES,
          placeholder: "/collections/new",
        },
      ],
    },
    { type: "toggle", key: "showAnnouncement", label: "Show announcement bar" },
    {
      type: "text",
      key: "announcementText",
      label: "Announcement text",
      maxLength: 90,
      visibleWhen: (header) => header.showAnnouncement,
    },
  ],
});

const hero = defineSection({
  id: "hero",
  label: "Hero",
  tabLabel: "Hero",
  description: "The large banner at the top of the page.",
  icon: LayoutTemplate,
  toggleKey: "enabled",
  fields: [
    { type: "text", key: "heading", label: "Heading", maxLength: 80 },
    {
      type: "textarea",
      key: "subheading",
      label: "Subheading",
      maxLength: 200,
      rows: 3,
    },
    {
      type: "image",
      key: "backgroundImageUrl",
      label: "Background image",
      maxBytes: MAX_IMAGE_BYTES,
      placeholder: "https://example.com/banner.jpg",
    },
    { type: "text", key: "buttonText", label: "Button text", maxLength: 30 },
    {
      type: "url",
      key: "buttonUrl",
      label: "Button link",
      rules: LINK_RULES,
      placeholder: "/shop",
    },
  ],
});

const featuredProducts = defineSection({
  id: "featuredProducts",
  label: "Featured products",
  tabLabel: "Featured",
  description: "A grid of hand-picked products.",
  icon: Sparkles,
  toggleKey: "enabled",
  fields: [
    { type: "text", key: "heading", label: "Heading", maxLength: 60 },
    {
      type: "number",
      key: "productCount",
      label: "Products to show",
      min: 1,
      max: MAX_FEATURED_PRODUCTS,
      hint: ({ productCount, productIds }) =>
        productIds.length < productCount
          ? `${productIds.length} of ${productCount} selected. Only selected products are shown.`
          : undefined,
    },
    {
      type: "product-picker",
      key: "productIds",
      label: "Products",
      description: "Drag to set the display order.",
      max: MAX_FEATURED_PRODUCTS,
    },
  ],
});

const footer = defineSection({
  id: "footer",
  label: "Footer",
  tabLabel: "Footer",
  description: "About text, social links and copyright.",
  icon: PanelBottom,
  fields: [
    {
      type: "textarea",
      key: "description",
      label: "Description",
      maxLength: 240,
      rows: 3,
    },
    {
      type: "list",
      key: "socialLinks",
      label: "Social links",
      listSection: "footer",
      itemNoun: "social link",
      maxItems: 5,
      // Each platform once: a new link takes the first unused platform.
      newItem: nextSocialLink,
      uniqueBy: "platform",
      itemFields: [
        {
          key: "platform",
          label: "Platform",
          type: "select",
          options: SOCIAL_OPTIONS,
        },
        {
          key: "url",
          label: "URL",
          type: "url",
          rules: SOCIAL_RULES,
          placeholder: "https://…",
        },
      ],
    },
    {
      type: "text",
      key: "copyright",
      label: "Copyright text",
      description:
        "{year} becomes the current year and {store} the store name.",
      maxLength: 100,
    },
  ],
});

/** The editor's tabs, in order. Adding a field is one line in the section above. */
export const SECTION_SCHEMAS: readonly AnySectionSchema[] = [
  general,
  header,
  hero,
  featuredProducts,
  footer,
];
