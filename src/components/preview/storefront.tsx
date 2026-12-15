"use client";

import { SearchX } from "lucide-react";
import { matchStoreRoute } from "@/lib/store-routes";
import type { ThemeSettings } from "@/types/theme";
import { PageRenderer, type EditorOverlay } from "./page-renderer";
import { AnnouncementBar } from "./sections/announcement-bar";
import { StoreFooter } from "./sections/store-footer";
import { StoreHeader } from "./sections/store-header";
import { StoreCartProvider } from "./store-cart";
import { StoreLink, useStoreNavigation } from "./store-navigation";

/**
 * The whole store page for `path`: pinned announcement, header and footer around the
 * page's own sections, or a store 404 for unknown paths. It only reads the theme it
 * is given (the draft in the editor, the saved theme on /store), and every section
 * receives only its own slice, so it re-renders only when that slice changes.
 */
export function Storefront({
  theme,
  path,
  editor,
}: {
  theme: ThemeSettings;
  path: string;
  editor?: EditorOverlay;
}) {
  const { general, header, footer } = theme;
  const { mode } = useStoreNavigation();
  const Content = mode === "public" ? "main" : "div";
  const route = matchStoreRoute(path);
  const announcement =
    header.showAnnouncement && header.announcementText.trim();

  return (
    <StoreCartProvider persist={mode === "public"}>
      {/* Focusing "header" scrolls the preview to the top, where the header is. */}
      <div data-section-id="header" className="flex min-h-full flex-col">
        {announcement && <AnnouncementBar text={announcement} />}
        <StoreHeader settings={header} storeName={general.storeName} />

        {/* <main> only on /store: in the editor the storefront sits inside the editor's own <main>. */}
        <Content className="flex-1">
          {route ? (
            <PageRenderer
              key={route.pageId}
              theme={theme}
              page={theme.pages[route.pageId]}
              editor={editor}
            />
          ) : (
            <StoreNotFound />
          )}
        </Content>

        <div data-section-id="footer">
          <StoreFooter settings={footer} storeName={general.storeName} />
        </div>
      </div>
    </StoreCartProvider>
  );
}

export function StoreNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-24 text-center">
      <SearchX className="size-8 text-neutral-400" aria-hidden />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-sm text-neutral-500">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <StoreLink
        href="/"
        className="mt-2 rounded-full bg-store-primary px-6 py-3 text-sm font-semibold text-store-on-primary"
      >
        Back to home
      </StoreLink>
    </div>
  );
}
