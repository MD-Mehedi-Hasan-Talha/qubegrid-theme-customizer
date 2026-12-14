import type { ThemeSettings } from "@/types/theme";
import { DEFAULT_COLLECTION_TEMPLATE, DEFAULT_PAGES } from "./default-pages";

export const DEFAULT_THEME: ThemeSettings = {
  general: {
    storeName: "QubeGrid Store",
    primaryColor: "#0D9488",
    secondaryColor: "#0F172A",
    fontFamily: "inter",
  },
  header: {
    logoUrl: "",
    navItems: [
      { id: "nav-shop", label: "Shop", href: "/shop" },
      { id: "nav-audio", label: "Audio", href: "/collections/audio" },
      { id: "nav-power", label: "Power", href: "/collections/power" },
      { id: "nav-desk", label: "Desk Setup", href: "/collections/desk" },
      { id: "nav-support", label: "Support", href: "/support" },
    ],
    showAnnouncement: true,
    announcementText: "Free delivery inside Dhaka on orders over ৳3,000",
  },
  hero: {
    enabled: true,
    heading: "Smart accessories for everyday tech",
    subheading:
      "Chargers, audio and desk gear picked to work together, with a one-year warranty on everything we sell.",
    backgroundImageUrl: "/hero/hero.webp",
    buttonText: "Shop now",
    buttonUrl: "/shop",
  },
  featuredProducts: {
    enabled: true,
    heading: "Featured products",
    productCount: 4,
    productIds: [
      "p-anc-headphones",
      "p-gan-charger",
      "p-smartwatch",
      "p-keyboard",
    ],
  },
  footer: {
    description:
      "QubeGrid Store sells tested, warranty-backed tech accessories, shipped from Dhaka to all of Bangladesh.",
    socialLinks: [
      {
        id: "social-facebook",
        platform: "facebook",
        url: "https://facebook.com/",
      },
      {
        id: "social-instagram",
        platform: "instagram",
        url: "https://instagram.com/",
      },
      {
        id: "social-youtube",
        platform: "youtube",
        url: "https://youtube.com/",
      },
    ],
    copyright: "© {year} {store}. All rights reserved.",
  },
  pages: DEFAULT_PAGES,
  collectionTemplate: DEFAULT_COLLECTION_TEMPLATE,
};
