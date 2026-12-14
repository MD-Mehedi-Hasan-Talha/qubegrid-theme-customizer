"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type PropsWithChildren,
} from "react";
import { FONTS } from "@/config/fonts";
import { inkOn, mix, readableTextOn } from "@/lib/color";
import type { GeneralSettings } from "@/types/theme";

/**
 * The only place store colours and fonts enter the preview: they become CSS
 * variables on one element, and every section reads them through Tailwind tokens
 * (`bg-store-primary`, `text-store-on-primary`, …). It is also the container for
 * container queries, so the storefront responds to the frame width, not the window.
 */
export function ThemeScope({
  general,
  scrollKey,
  children,
}: PropsWithChildren<{
  general: GeneralSettings;
  /** Scrolls back to the top whenever this changes (e.g. the previewed page). */
  scrollKey?: string;
}>) {
  const { primaryColor, secondaryColor, fontFamily } = general;
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [scrollKey]);

  const style = useMemo(
    () =>
      ({
        "--store-primary": primaryColor,
        "--store-on-primary": readableTextOn(primaryColor),
        "--store-primary-ink": inkOn(primaryColor),
        "--store-primary-soft": mix(primaryColor, "#FFFFFF", 0.88),
        "--store-secondary": secondaryColor,
        "--store-on-secondary": readableTextOn(secondaryColor),
        "--store-font": FONTS[fontFamily].cssVar,
      }) as CSSProperties,
    [primaryColor, secondaryColor, fontFamily],
  );

  return (
    // `contain: layout paint` makes this element the containing block for `fixed`
    // descendants, so the mobile menu covers the frame, not the window. It doesn't
    // scroll itself (the inner element does), so the menu stays in view.
    <div
      style={style}
      className="@container relative h-full bg-white font-store text-neutral-900 [contain:layout_paint]"
    >
      <div ref={scroller} className="h-full overflow-y-auto overscroll-contain">
        {children}
      </div>
    </div>
  );
}
