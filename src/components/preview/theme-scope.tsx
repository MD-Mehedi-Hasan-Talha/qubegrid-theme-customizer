"use client";

import { useMemo, type CSSProperties, type PropsWithChildren } from "react";
import { FONTS } from "@/config/fonts";
import { useThemeSection } from "@/hooks/use-theme";
import { mix, readableTextOn } from "@/lib/color";

/**
 * The only place store colours and fonts enter the preview: they become CSS
 * variables on one element, and every section reads them through Tailwind tokens
 * (`bg-store-primary`, `text-store-on-primary`, …). It is also the container for
 * container queries, so the storefront responds to the frame width, not the window.
 */
export function ThemeScope({ children }: PropsWithChildren) {
  const { primaryColor, secondaryColor, fontFamily } =
    useThemeSection("general");

  const style = useMemo(
    () =>
      ({
        "--store-primary": primaryColor,
        "--store-on-primary": readableTextOn(primaryColor),
        "--store-primary-soft": mix(primaryColor, "#FFFFFF", 0.88),
        "--store-secondary": secondaryColor,
        "--store-on-secondary": readableTextOn(secondaryColor),
        "--store-font": FONTS[fontFamily].cssVar,
      }) as CSSProperties,
    [primaryColor, secondaryColor, fontFamily],
  );

  return (
    <div
      style={style}
      className="@container min-h-full bg-white font-store text-neutral-900"
    >
      {children}
    </div>
  );
}
