import { z } from "zod";
import type { HexColor, ThemeSettings } from "@/types/theme";
import { isHexColor } from "./color";

const hexColor = z.custom<HexColor>(
  (value) => typeof value === "string" && isHexColor(value),
  "Expected a hex colour",
);

const id = z.string().min(1);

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
  sectionOrder: z
    .array(z.enum(["hero", "featuredProducts"]))
    .length(2)
    .refine(
      (order) => new Set(order).size === order.length,
      "Duplicate section",
    ),
}) satisfies z.ZodType<ThemeSettings>;

export const StoredThemeSchema = z.object({
  version: z.literal(1),
  savedAt: z.number().nullable(),
  theme: ThemeSettingsSchema,
});

export type StoredTheme = z.infer<typeof StoredThemeSchema>;
