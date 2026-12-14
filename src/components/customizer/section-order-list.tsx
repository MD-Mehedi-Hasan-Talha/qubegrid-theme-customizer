"use client";

import { SectionList } from "./pages-tab/section-list";

/**
 * The General tab's "Page layout" card: the Home page's section list, the same
 * component the Pages tab uses, framed by the pinned header and footer.
 */
export function SectionOrderList() {
  return (
    <section
      aria-labelledby="layout-heading"
      className="flex flex-col gap-3 border-t pt-5"
    >
      <div>
        <h3 id="layout-heading" className="text-sm font-medium">
          Home page layout
        </h3>
        <p className="text-xs text-muted-foreground">
          Drag to reorder. Header and footer stay in place. Other pages are in
          the Pages tab.
        </p>
      </div>
      <SectionList pageId="home" showPinned />
    </section>
  );
}
