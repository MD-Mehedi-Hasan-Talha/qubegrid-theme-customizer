export type HexColor = `#${string}`;

export type FontKey =
  "inter" | "poppins" | "playfair" | "dm-serif" | "space-grotesk";

export type SectionId =
  "general" | "header" | "hero" | "featuredProducts" | "footer";

/** Body sections can be reordered; header and footer stay pinned. */
export type BodySectionId = Extract<SectionId, "hero" | "featuredProducts">;

export interface Product {
  id: string;
  title: string;
  /** Price in BDT (whole taka). */
  price: number;
  imageUrl: string;
  category: string;
  badge?: "New" | "Sale";
}

export interface GeneralSettings {
  storeName: string;
  primaryColor: HexColor;
  secondaryColor: HexColor;
  fontFamily: FontKey;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface HeaderSettings {
  /** Remote URL or a data URL from a local upload. Empty string = text logo. */
  logoUrl: string;
  navItems: NavItem[];
  showAnnouncement: boolean;
  announcementText: string;
}

export interface Toggleable {
  enabled: boolean;
}

export interface HeroSettings extends Toggleable {
  heading: string;
  subheading: string;
  backgroundImageUrl: string;
  buttonText: string;
  buttonUrl: string;
}

export interface FeaturedProductsSettings extends Toggleable {
  heading: string;
  /** How many of the selected products to show (1–8). */
  productCount: number;
  /** Selected products; array order is display order. */
  productIds: Product["id"][];
}

export type SocialPlatform =
  "facebook" | "instagram" | "x" | "youtube" | "tiktok";

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
}

export interface FooterSettings {
  description: string;
  socialLinks: SocialLink[];
  /** Supports the `{year}` and `{store}` tokens. */
  copyright: string;
}

export interface ThemeSettings {
  general: GeneralSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  featuredProducts: FeaturedProductsSettings;
  footer: FooterSettings;
  sectionOrder: BodySectionId[];
}

/**
 * A field update whose `section`, `key` and `value` are checked against each other:
 * `{ section: 'hero', key: 'enabled', value: 'yes' }` does not compile.
 */
export type FieldUpdate = {
  [S in SectionId]: {
    [K in keyof ThemeSettings[S]]: {
      type: "field/update";
      section: S;
      key: K;
      value: ThemeSettings[S][K];
    };
  }[keyof ThemeSettings[S]];
}[SectionId];
