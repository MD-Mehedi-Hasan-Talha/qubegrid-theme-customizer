"use client";

import { EyeOff, Lock } from "lucide-react";
import { useDraftTheme, useThemeActions } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import type { BodySectionId, SectionId } from "@/types/theme";
import { SortableList } from "./sortable-list";

const SECTION_LABELS: Record<SectionId, string> = {
  general: "General",
  header: "Header",
  hero: "Hero banner",
  featuredProducts: "Featured products",
  footer: "Footer",
};

/** The page layout: header and footer are pinned, body sections can be dragged. */
export function SectionOrderList() {
  const theme = useDraftTheme();
  const { reorderSections, setTab } = useThemeActions();
  const items = theme.sectionOrder.map((id) => ({
    id,
    enabled: theme[id].enabled,
  }));

  return (
    <section
      aria-labelledby="layout-heading"
      className="flex flex-col gap-3 border-t pt-5"
    >
      <div>
        <h3 id="layout-heading" className="text-sm font-medium">
          Page layout
        </h3>
        <p className="text-xs text-muted-foreground">
          Drag to reorder the page body. Header and footer stay in place.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <PinnedRow
          label={SECTION_LABELS.header}
          onOpen={() => setTab("header")}
        />
        <SortableList
          items={items}
          getItemLabel={(item) => SECTION_LABELS[item.id]}
          onMove={reorderSections}
          renderItem={(item, handle) => (
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border bg-card p-1.5 pr-3",
                !item.enabled && "border-dashed",
              )}
            >
              {handle}
              <SectionLink id={item.id} onOpen={setTab} />
              {!item.enabled && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <EyeOff className="size-3.5" aria-hidden /> Hidden
                </span>
              )}
            </div>
          )}
        />
        <PinnedRow
          label={SECTION_LABELS.footer}
          onOpen={() => setTab("footer")}
        />
      </div>
    </section>
  );
}

function SectionLink({
  id,
  onOpen,
}: {
  id: BodySectionId;
  onOpen: (tab: SectionId) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      className="flex-1 text-left text-sm hover:underline"
    >
      {SECTION_LABELS[id]}
    </button>
  );
}

function PinnedRow({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-1.5 pr-3 text-muted-foreground">
      <span className="flex size-7 items-center justify-center" aria-hidden>
        <Lock className="size-3.5" />
      </span>
      <button
        type="button"
        onClick={onOpen}
        className="flex-1 text-left text-sm hover:underline"
      >
        {label}
      </button>
      <span className="text-xs">Pinned</span>
    </div>
  );
}
