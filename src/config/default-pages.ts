import type {
  CollectionTemplateSettings,
  PageConfig,
  PageId,
} from "@/types/theme";

export const DEFAULT_COLLECTION_TEMPLATE: CollectionTemplateSettings = {
  columnsDesktop: 4,
  showSort: true,
  showCategoryFilter: true,
  pageSize: 8,
};

/** Collection pages start with a banner above the product grid. */
function collectionSections(pageId: PageId): PageConfig["sections"] {
  return [
    { id: `${pageId}-banner`, type: "collectionBanner", enabled: true },
    { id: `${pageId}-grid`, type: "productGrid", enabled: true },
  ];
}

export const DEFAULT_PAGES: Record<PageId, PageConfig> = {
  home: {
    id: "home",
    title: "Home",
    path: "/",
    template: "home",
    sections: [
      { id: "hero", type: "hero" },
      { id: "featuredProducts", type: "featuredProducts" },
    ],
  },
  shop: {
    id: "shop",
    title: "Shop",
    path: "/shop",
    template: "collection",
    collection: {
      handle: "all",
      title: "All products",
      description: "Everything we stock, from headphones to desk hubs.",
      bannerImageUrl: "",
      categories: [],
    },
    sections: collectionSections("shop"),
  },
  audio: {
    id: "audio",
    title: "Audio",
    path: "/collections/audio",
    template: "collection",
    collection: {
      handle: "audio",
      title: "Audio",
      description: "Headphones, earbuds and speakers.",
      bannerImageUrl: "",
      categories: ["Audio"],
    },
    sections: collectionSections("audio"),
  },
  power: {
    id: "power",
    title: "Power",
    path: "/collections/power",
    template: "collection",
    collection: {
      handle: "power",
      title: "Power",
      description: "Chargers, power banks and cables.",
      bannerImageUrl: "",
      categories: ["Power"],
    },
    sections: collectionSections("power"),
  },
  desk: {
    id: "desk",
    title: "Desk Setup",
    path: "/collections/desk",
    template: "collection",
    collection: {
      handle: "desk",
      title: "Desk Setup",
      description: "Keyboards, mice, stands and hubs.",
      bannerImageUrl: "",
      categories: ["Desk"],
    },
    sections: collectionSections("desk"),
  },
  support: {
    id: "support",
    title: "Support",
    path: "/support",
    template: "content",
    sections: [
      {
        id: "support-intro",
        type: "custom",
        enabled: true,
        background: "soft",
        spacing: "lg",
        width: "narrow",
        blocks: [
          {
            id: "support-intro-b1",
            type: "heading",
            text: "How can we help?",
            level: "h2",
            align: "center",
          },
          {
            id: "support-intro-b2",
            type: "text",
            text: "Everything we sell comes with a one-year warranty.\nOrders inside Dhaka arrive in 1–2 days; the rest of Bangladesh in 3–5.",
            size: "md",
            align: "center",
          },
        ],
      },
      {
        id: "support-faq",
        type: "faq",
        enabled: true,
        heading: "Frequently asked questions",
        items: [
          {
            id: "faq-delivery",
            question: "How long does delivery take?",
            answer:
              "1–2 working days inside Dhaka and 3–5 working days elsewhere in Bangladesh. You get a tracking link by SMS when the parcel leaves our warehouse.",
          },
          {
            id: "faq-warranty",
            question: "How do I claim the warranty?",
            answer:
              "Send us your order number and a short description or photo of the problem. We replace or repair faulty items within the one-year warranty at no cost.",
          },
          {
            id: "faq-returns",
            question: "Can I return something I don't need?",
            answer:
              "Yes. Unused items in their original packaging can be returned within 7 days of delivery for a full refund.",
          },
          {
            id: "faq-payment",
            question: "Which payment methods do you accept?",
            answer:
              "Cash on delivery, bKash, Nagad and all major debit and credit cards.",
          },
          {
            id: "faq-tracking",
            question: "How can I track my order?",
            answer:
              "Use the tracking link in your confirmation SMS, or contact us with your order number and we'll check it for you.",
          },
        ],
      },
      {
        id: "support-contact",
        type: "contact",
        enabled: true,
        heading: "Still need help?",
        email: "support@qubegrid.store",
        phone: "+880 1700-000000",
        hours: "Sat–Thu, 10 AM–7 PM",
        showForm: true,
      },
    ],
  },
};

export const PAGE_IDS = Object.keys(DEFAULT_PAGES) as PageId[];
