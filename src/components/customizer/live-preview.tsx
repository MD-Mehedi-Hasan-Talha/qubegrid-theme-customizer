"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PreviewFrame } from "@/components/preview/preview-frame";
import {
  StoreNavigationProvider,
  type StoreNavigation,
} from "@/components/preview/store-navigation";
import { Storefront } from "@/components/preview/storefront";
import { ThemeScope } from "@/components/preview/theme-scope";
import { PAGE_IDS } from "@/config/default-pages";
import {
  useDraftTheme,
  useEditorUi,
  useSelection,
  useThemeActions,
} from "@/hooks/use-theme";
import { matchStoreRoute } from "@/lib/store-routes";
import type { EditorUi } from "@/state/editor-reducer";
import type { PageId } from "@/types/theme";

/** The preview element each tab edits; the Pages tab follows its selection. */
function focusedSectionId(ui: EditorUi): string | undefined {
  switch (ui.activeTab) {
    case "pages":
      return ui.selection.sectionId;
    case "general":
      return undefined;
    default:
      return ui.activeTab;
  }
}

/** The right-hand pane: page switcher plus the device frame showing the draft store. */
export function LivePreview({ hydrated }: { hydrated: boolean }) {
  const theme = useDraftTheme();
  const ui = useEditorUi();
  const { device, previewPath, activeTab } = ui;
  const selection = useSelection();
  const container = useRef<HTMLDivElement>(null);
  const focusId = focusedSectionId({ ...ui, selection });

  // Bring the section being edited into view when the tab, selection or page changes.
  useEffect(() => {
    if (!focusId || !hydrated) return;
    container.current
      ?.querySelector(`[data-section-id="${focusId}"]`)
      ?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [focusId, previewPath, hydrated]);
  const { navigate, setTab } = useThemeActions();

  const navigation = useMemo<StoreNavigation>(
    () => ({ mode: "preview", path: previewPath, navigate }),
    [previewPath, navigate],
  );
  const onChooseProducts = useCallback(
    () => setTab("featuredProducts"),
    [setTab],
  );
  const editor = useMemo(
    () => ({
      // The outline only makes sense while the Pages tab is open.
      selectedSectionId:
        activeTab === "pages" ? selection.sectionId : undefined,
      onChooseProducts,
    }),
    [activeTab, selection.sectionId, onChooseProducts],
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageSwitcher />
      <div ref={container} className="min-h-0 flex-1">
        <PreviewFrame device={device} path={previewPath}>
          {hydrated ? (
            <StoreNavigationProvider value={navigation}>
              <ThemeScope general={theme.general} scrollKey={previewPath}>
                <Storefront theme={theme} path={previewPath} editor={editor} />
              </ThemeScope>
            </StoreNavigationProvider>
          ) : (
            <PreviewSkeleton />
          )}
        </PreviewFrame>
      </div>
    </div>
  );
}

/** "Page: Home" select; shares `previewPath` with nav clicks and the Pages tab. */
function PageSwitcher() {
  const theme = useDraftTheme();
  const { previewPath } = useEditorUi();
  const { select } = useThemeActions();
  const current = matchStoreRoute(previewPath)?.pageId;

  return (
    <div className="flex items-center gap-2 border-b bg-background/60 px-4 py-2 lg:px-6">
      <label
        htmlFor="preview-page"
        className="text-xs font-medium text-muted-foreground"
      >
        Page
      </label>
      <Select
        value={current ?? ""}
        onValueChange={(pageId) => select({ pageId: pageId as PageId })}
      >
        <SelectTrigger id="preview-page" size="sm" className="w-44">
          <SelectValue placeholder="Page not found" />
        </SelectTrigger>
        <SelectContent>
          {PAGE_IDS.map((id) => (
            <SelectItem key={id} value={id}>
              {theme.pages[id].title || id}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function PreviewSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 p-4"
      aria-busy="true"
      aria-label="Loading preview"
    >
      <div className="h-16 animate-pulse rounded bg-neutral-100" />
      <div className="h-80 animate-pulse rounded bg-neutral-100" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded bg-neutral-100"
          />
        ))}
      </div>
    </div>
  );
}
