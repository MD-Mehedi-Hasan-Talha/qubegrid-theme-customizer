import {
  DM_Serif_Display,
  Inter,
  Playfair_Display,
  Poppins,
  Space_Grotesk,
} from "next/font/google";
import type { FontKey } from "@/types/theme";

// Every store font loads once at build time and exposes a CSS variable, so switching
// fonts in the editor only changes `--store-font` and never triggers a network request.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export interface StoreFont {
  label: string;
  /** `var(--font-…)`, ready to use as a font-family value. */
  cssVar: string;
}

export const FONTS: Record<FontKey, StoreFont> = {
  inter: { label: "Inter", cssVar: "var(--font-inter)" },
  poppins: { label: "Poppins", cssVar: "var(--font-poppins)" },
  playfair: { label: "Playfair Display", cssVar: "var(--font-playfair)" },
  "dm-serif": { label: "DM Serif Display", cssVar: "var(--font-dm-serif)" },
  "space-grotesk": {
    label: "Space Grotesk",
    cssVar: "var(--font-space-grotesk)",
  },
};

/** Class names that define every store font variable; applied once on <html>. */
export const STORE_FONT_VARIABLES = [
  inter,
  poppins,
  playfair,
  dmSerif,
  spaceGrotesk,
]
  .map((font) => font.variable)
  .join(" ");
