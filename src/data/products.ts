import type { Product } from "@/types/theme";

export const PRODUCTS: readonly Product[] = [
  {
    id: "p-anc-headphones",
    title: "Pulse ANC Wireless Headphones",
    price: 8990,
    imageUrl: "/products/anc-headphones.webp",
    category: "Audio",
    badge: "New",
  },
  {
    id: "p-earbuds",
    title: "AirLite True Wireless Earbuds",
    price: 3490,
    imageUrl: "/products/earbuds.webp",
    category: "Audio",
  },
  {
    id: "p-speaker",
    title: "Boom Mini Bluetooth Speaker",
    price: 2790,
    imageUrl: "/products/speaker.webp",
    category: "Audio",
    badge: "Sale",
  },
  {
    id: "p-gan-charger",
    title: "65W GaN Fast Charger",
    price: 2490,
    imageUrl: "/products/gan-charger.webp",
    category: "Power",
  },
  {
    id: "p-power-bank",
    title: "20,000 mAh Power Bank",
    price: 3290,
    imageUrl: "/products/power-bank.webp",
    category: "Power",
    badge: "Sale",
  },
  {
    id: "p-usb-c-cable",
    title: "Braided USB-C Cable (2 m)",
    price: 690,
    imageUrl: "/products/usb-c-cable.webp",
    category: "Power",
  },
  {
    id: "p-smartwatch",
    title: "Orbit Fitness Smartwatch",
    price: 6490,
    imageUrl: "/products/smartwatch.webp",
    category: "Wearables",
    badge: "New",
  },
  {
    id: "p-keyboard",
    title: "Tactile Mechanical Keyboard",
    price: 5990,
    imageUrl: "/products/keyboard.webp",
    category: "Desk",
  },
  {
    id: "p-mouse",
    title: "Silent Wireless Mouse",
    price: 1490,
    imageUrl: "/products/mouse.webp",
    category: "Desk",
  },
  {
    id: "p-laptop-stand",
    title: "Aluminium Laptop Stand",
    price: 2190,
    imageUrl: "/products/laptop-stand.webp",
    category: "Desk",
  },
  {
    id: "p-phone-case",
    title: "Clear MagSafe Phone Case",
    price: 990,
    imageUrl: "/products/phone-case.webp",
    category: "Mobile",
  },
  {
    id: "p-usb-hub",
    title: "7-in-1 USB-C Hub",
    price: 3990,
    imageUrl: "/products/usb-hub.webp",
    category: "Desk",
    badge: "New",
  },
];

export const PRODUCTS_BY_ID: ReadonlyMap<Product["id"], Product> = new Map(
  PRODUCTS.map((product) => [product.id, product]),
);

const bdt = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number): string {
  return bdt.format(price);
}
