"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard } from "lucide-react";
import { useCallback, type MouseEvent, type ReactNode } from "react";
import { useDraftTheme, useThemeActions } from "@/hooks/use-theme";
import type { BodySectionId } from "@/types/theme";
import { AnnouncementBar } from "./sections/announcement-bar";
import { FeaturedProducts } from "./sections/featured-products";
import { HeroSection } from "./sections/hero-section";
import { StoreFooter } from "./sections/store-footer";
import { StoreHeader } from "./sections/store-header";

/** Links in the preview must never navigate away from the editor. */
function preventNavigation(event: MouseEvent<HTMLElement>) {
  if ((event.target as HTMLElement).closest("a[href]")) event.preventDefault();
}

/**
 * Composes the storefront from the draft theme: pinned header and footer, body
 * sections in `sectionOrder`, disabled sections removed with an exit animation.
 * Each section receives only its own slice, so it re-renders only when that changes.
 */
export function Storefront() {
  const theme = useDraftTheme();
  const { setTab } = useThemeActions();
  const { general, header, hero, featuredProducts, footer, sectionOrder } =
    theme;
  const openProductPicker = useCallback(
    () => setTab("featuredProducts"),
    [setTab],
  );

  const bodySections: Record<
    BodySectionId,
    { enabled: boolean; node: ReactNode }
  > = {
    hero: { enabled: hero.enabled, node: <HeroSection settings={hero} /> },
    featuredProducts: {
      enabled: featuredProducts.enabled,
      node: (
        <FeaturedProducts
          settings={featuredProducts}
          onChooseProducts={openProductPicker}
        />
      ),
    },
  };
  const visible = sectionOrder.filter((id) => bodySections[id].enabled);
  const announcement =
    header.showAnnouncement && header.announcementText.trim();

  return (
    <div
      className="flex min-h-full flex-col"
      onClickCapture={preventNavigation}
    >
      {announcement && <AnnouncementBar text={announcement} />}
      <StoreHeader settings={header} storeName={general.storeName} />

      {/* Not <main>: the storefront is content inside the editor's own <main>. */}
      <div className="flex-1">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((id) => (
            <motion.div
              key={id}
              layout="position"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {bodySections[id].node}
            </motion.div>
          ))}
        </AnimatePresence>
        {visible.length === 0 && <EmptyBody />}
      </div>

      <StoreFooter settings={footer} storeName={general.storeName} />
    </div>
  );
}

function EmptyBody() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-24 text-center">
      <LayoutDashboard className="size-8 text-neutral-400" aria-hidden />
      <p className="font-semibold">This page has no sections yet</p>
      <p className="text-sm text-neutral-500">
        Turn on the Hero or Featured products section to fill the page.
      </p>
    </div>
  );
}
