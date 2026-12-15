import { z } from "zod";
import type { HexColor, ThemeSettings } from "@/types/theme";
import { isHexColor } from "./color";

const hexColor = z.custom<HexColor>(
  (value) => typeof value === "string" && isHexColor(value),
  "Expected a hex colour",
);

const id = z.string().min(1);
const align = z.enum(["left", "center", "right"]);

const BlockSchema = z.discriminatedUnion("type", [
  z.object({
    id,
    type: z.literal("heading"),
    text: z.string(),
    level: z.enum(["h2", "h3"]),
    align,
  }),
  z.object({
    id,
    type: z.literal("text"),
    text: z.string(),
    size: z.enum(["sm", "md", "lg"]),
    align,
  }),
  z.object({
    id,
    type: z.literal("button"),
    label: z.string(),
    href: z.string(),
    variant: z.enum(["primary", "secondary", "outline"]),
    align,
  }),
]);

const enabled = z.boolean();

const PageSectionSchema = z.discriminatedUnion("type", [
  z.object({ id: z.literal("hero"), type: z.literal("hero") }),
  z.object({
    id: z.literal("featuredProducts"),
    type: z.literal("featuredProducts"),
  }),
  z.object({
    id,
    enabled,
    type: z.literal("custom"),
    background: z.enum(["none", "soft", "primary", "secondary"]),
    spacing: z.enum(["sm", "md", "lg"]),
    width: z.enum(["narrow", "wide"]),
    blocks: z.array(BlockSchema),
  }),
  z.object({ id, enabled, type: z.literal("collectionBanner") }),
  z.object({ id, enabled, type: z.literal("productGrid") }),
  z.object({
    id,
    enabled,
    type: z.literal("faq"),
    heading: z.string(),
    items: z.array(z.object({ id, question: z.string(), answer: z.string() })),
  }),
  z.object({
    id,
    enabled,
    type: z.literal("contact"),
    heading: z.string(),
    email: z.string(),
    phone: z.string(),
    hours: z.string(),
    showForm: z.boolean(),
  }),
]);

const pageId = z.enum(["home", "shop", "audio", "power", "desk", "support"]);

/** Page titles name the browser tab and the page switcher, so they can't be blank. */
export const PageTitleSchema = z
  .string()
  .max(40, "Use 40 characters or fewer")
  .refine((title) => title.trim().length > 0, "Required");

const PageSchema = z.object({
  id: pageId,
  title: PageTitleSchema,
  path: z.string(),
  template: z.enum(["home", "collection", "content"]),
  collection: z
    .object({
      handle: z.enum(["all", "audio", "power", "desk"]),
      title: z.string(),
      description: z.string(),
      bannerImageUrl: z.string(),
      categories: z.array(z.string()),
    })
    .optional(),
  sections: z.array(PageSectionSchema),
});

export const ThemeSettingsSchema = z.object({
  general: z.object({
    storeName: z.string(),
    primaryColor: hexColor,
    secondaryColor: hexColor,
    fontFamily: z.enum([
      "inter",
      "poppins",
      "playfair",
      "dm-serif",
      "space-grotesk",
    ]),
  }),
  header: z.object({
    logoUrl: z.string(),
    navItems: z.array(z.object({ id, label: z.string(), href: z.string() })),
    showAnnouncement: z.boolean(),
    announcementText: z.string(),
  }),
  hero: z.object({
    enabled: z.boolean(),
    heading: z.string(),
    subheading: z.string(),
    backgroundImageUrl: z.string(),
    buttonText: z.string(),
    buttonUrl: z.string(),
  }),
  featuredProducts: z.object({
    enabled: z.boolean(),
    heading: z.string(),
    productCount: z.number().int().min(1).max(8),
    productIds: z.array(id),
  }),
  footer: z.object({
    description: z.string(),
    socialLinks: z.array(
      z.object({
        id,
        platform: z.enum(["facebook", "instagram", "x", "youtube", "tiktok"]),
        url: z.string(),
      }),
    ),
    copyright: z.string(),
  }),
  pages: z.object({
    home: PageSchema,
    shop: PageSchema,
    audio: PageSchema,
    power: PageSchema,
    desk: PageSchema,
    support: PageSchema,
  }),
  collectionTemplate: z.object({
    columnsDesktop: z.union([z.literal(3), z.literal(4)]),
    showSort: z.boolean(),
    showCategoryFilter: z.boolean(),
    pageSize: z.union([z.literal(8), z.literal(12), z.literal(16)]),
  }),
}) satisfies z.ZodType<ThemeSettings>;

export const StoredThemeSchema = z.object({
  savedAt: z.number().nullable(),
  theme: ThemeSettingsSchema,
});

export type StoredTheme = z.infer<typeof StoredThemeSchema>;
