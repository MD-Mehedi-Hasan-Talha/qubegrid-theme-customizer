"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { SECTION_META } from "@/config/section-registry";
import { cn } from "@/lib/utils";
import type { PageConfig, PageSection, ThemeSettings } from "@/types/theme";
import { CollectionBanner, ProductGrid } from "./sections/collection-sections";
import { CustomSection } from "./sections/custom-section";
import { FeaturedProducts } from "./sections/featured-products";
import { HeroSection } from "./sections/hero-section";
import { ContactSection, FaqSection } from "./sections/support-sections";

/** Editor-only extras; the public site renders pages without them. */
export interface EditorOverlay {
  selectedSectionId?: string;
  onChooseProducts: () => void;
}

/** Hero and Featured visibility lives in their root settings; other sections carry it. */
export function isSectionVisible(
  theme: ThemeSettings,
  section: PageSection,
): boolean {
  switch (section.type) {
    case "hero":
      return theme.hero.enabled;
    case "featuredProducts":
      return theme.featuredProducts.enabled;
    default:
      return section.enabled;
  }
}

function renderSection(
  theme: ThemeSettings,
  page: PageConfig,
  section: PageSection,
  editor: EditorOverlay | undefined,
): ReactNode {
  switch (section.type) {
    case "hero":
      return <HeroSection settings={theme.hero} />;
    case "featuredProducts":
      return (
        <FeaturedProducts
          settings={theme.featuredProducts}
          onChooseProducts={editor?.onChooseProducts}
        />
      );
    case "custom":
      return <CustomSection section={section} editor={Boolean(editor)} />;
    case "collectionBanner":
      return page.collection ? (
        <CollectionBanner collection={page.collection} />
      ) : null;
    case "productGrid":
      return page.collection ? (
        <ProductGrid
          collection={page.collection}
          template={theme.collectionTemplate}
        />
      ) : null;
    case "faq":
      return <FaqSection section={section} />;
    case "contact":
      return <ContactSection section={section} />;
  }
}

/**
 * Turns a page's ordered sections into components. The editor preview and the public
 * /store routes both use it, so they always show the same thing.
 */
export function PageRenderer({
  theme,
  page,
  editor,
}: {
  theme: ThemeSettings;
  page: PageConfig;
  editor?: EditorOverlay;
}) {
  const visible = page.sections.filter((section) =>
    isSectionVisible(theme, section),
  );

  return (
    <>
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((section) => (
          <motion.div
            key={section.id}
            layout="position"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {editor ? (
              <SelectableSection
                label={SECTION_META[section.type].label}
                selected={editor.selectedSectionId === section.id}
              >
                {renderSection(theme, page, section, editor)}
              </SelectableSection>
            ) : (
              renderSection(theme, page, section, editor)
            )}
          </motion.div>
        ))}
      </AnimatePresence>
      {visible.length === 0 && <EmptyPage />}
    </>
  );
}

/** Outlines the section selected in the Pages tab and scrolls it into view. */
function SelectableSection({
  label,
  selected,
  children,
}: {
  label: string;
  selected: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected)
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  return (
    <div
      ref={ref}
      className={cn(
        "relative",
        selected && "outline-2 -outline-offset-2 outline-sky-600 outline-solid",
      )}
    >
      {selected && (
        <span className="absolute top-2 left-2 z-10 rounded-md bg-sky-700 px-2 py-0.5 text-xs font-medium text-white shadow">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

function EmptyPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-24 text-center">
      <LayoutDashboard className="size-8 text-neutral-400" aria-hidden />
      <p className="font-semibold">This page has no visible sections</p>
      <p className="text-sm text-neutral-500">
        Turn a section on, or add one from the Pages tab.
      </p>
    </div>
  );
}
