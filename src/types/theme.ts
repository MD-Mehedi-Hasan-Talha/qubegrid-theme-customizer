export type HexColor = `#${string}`;

export type FontKey =
  "inter" | "poppins" | "playfair" | "dm-serif" | "space-grotesk";

export type SectionId =
  "general" | "header" | "hero" | "featuredProducts" | "footer";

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

// ---------------------------------------------------------------- pages

export type PageId = "home" | "shop" | "audio" | "power" | "desk" | "support";
export type Align = "left" | "center" | "right";

// Blocks: the typed building pieces of a custom content section.
interface BlockBase {
  id: string;
}
export interface HeadingBlock extends BlockBase {
  type: "heading";
  text: string;
  level: "h2" | "h3";
  align: Align;
}
export interface TextBlock extends BlockBase {
  type: "text";
  text: string;
  size: "sm" | "md" | "lg";
  align: Align;
}
export interface ButtonBlock extends BlockBase {
  type: "button";
  label: string;
  href: string;
  variant: "primary" | "secondary" | "outline";
  align: Align;
}
export type Block = HeadingBlock | TextBlock | ButtonBlock;
export type BlockType = Block["type"];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

// Sections: what a page is made of, in order.
interface SectionBase {
  id: string;
  enabled: boolean;
}
/** References to the singleton sections; their settings and visibility live at the root. */
export interface HeroSectionRef {
  id: "hero";
  type: "hero";
}
export interface FeaturedSectionRef {
  id: "featuredProducts";
  type: "featuredProducts";
}
export interface CustomSection extends SectionBase {
  type: "custom";
  background: "none" | "soft" | "primary" | "secondary";
  spacing: "sm" | "md" | "lg";
  width: "narrow" | "wide";
  blocks: Block[];
}
export interface CollectionBannerSection extends SectionBase {
  type: "collectionBanner";
}
export interface ProductGridSection extends SectionBase {
  type: "productGrid";
}
export interface FaqSection extends SectionBase {
  type: "faq";
  heading: string;
  items: FaqItem[];
}
export interface ContactSection extends SectionBase {
  type: "contact";
  heading: string;
  email: string;
  phone: string;
  hours: string;
  showForm: boolean;
}
export type PageSection =
  | HeroSectionRef
  | FeaturedSectionRef
  | CustomSection
  | CollectionBannerSection
  | ProductGridSection
  | FaqSection
  | ContactSection;
export type PageSectionType = PageSection["type"];
/** Sections users can add (and delete) themselves. */
export type AddableSection = CustomSection | FaqSection | ContactSection;
export type AddableSectionType = AddableSection["type"];

export interface CollectionConfig {
  handle: "all" | "audio" | "power" | "desk";
  title: string;
  description: string;
  bannerImageUrl: string;
  /** Product categories in this collection; empty means every product. */
  categories: Product["category"][];
}

export interface PageConfig {
  id: PageId;
  /** Shown in the page switcher and the browser tab. */
  title: string;
  /** Store path, e.g. "/", "/shop", "/collections/audio". */
  path: string;
  template: "home" | "collection" | "content";
  collection?: CollectionConfig;
  sections: PageSection[];
}

/** Shared by every collection page (Shop, Audio, Power, Desk Setup). */
export interface CollectionTemplateSettings {
  columnsDesktop: 3 | 4;
  showSort: boolean;
  /** Category chips; only shown on the all-products Shop page. */
  showCategoryFilter: boolean;
  /** How many more products "Load more" reveals. */
  pageSize: 8 | 12 | 16;
}

export interface ThemeSettings {
  general: GeneralSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  featuredProducts: FeaturedProductsSettings;
  footer: FooterSettings;
  pages: Record<PageId, PageConfig>;
  collectionTemplate: CollectionTemplateSettings;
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
