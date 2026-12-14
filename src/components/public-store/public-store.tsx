"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import {
  CatalogQueryContext,
  type CatalogQuery,
} from "@/components/preview/catalog-query";
import {
  StoreNavigationProvider,
  type StoreNavigation,
} from "@/components/preview/store-navigation";
import { Storefront } from "@/components/preview/storefront";
import { ThemeScope } from "@/components/preview/theme-scope";
import { DEFAULT_THEME } from "@/config/defaults";
import { isSortKey, type SortKey } from "@/lib/catalog";
import {
  matchStoreRoute,
  normalizeStorePath,
  publicStoreHref,
} from "@/lib/store-routes";
import { readSavedTheme, SAVED_KEY } from "@/state/persistence";
import type { ThemeSettings } from "@/types/theme";

/** Re-reads when another tab (the editor) saves. */
function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === SAVED_KEY) onChange();
  }
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

const NOT_LOADED = "not-loaded" as const;

/**
 * The saved theme (never the draft), validated by the persistence layer. The server
 * render and hydration see NOT_LOADED, so there is no mismatch and no flash of the
 * default theme before the real one appears.
 */
function useSavedTheme(): ThemeSettings | typeof NOT_LOADED {
  return useSyncExternalStore<ThemeSettings | typeof NOT_LOADED>(
    subscribe,
    () => readSavedTheme() ?? DEFAULT_THEME,
    () => NOT_LOADED,
  );
}

/** The live store at /store/…: the same Storefront as the editor, in public mode. */
export function PublicStore() {
  const theme = useSavedTheme();
  const router = useRouter();
  const pathname = usePathname();
  const path = normalizeStorePath(pathname.replace(/^\/store/, "") || "/");

  const navigation = useMemo<StoreNavigation>(
    () => ({
      mode: "public",
      path,
      navigate: (href) =>
        router.push(publicStoreHref(normalizeStorePath(href))),
    }),
    [path, router],
  );

  const pageTitle =
    theme === NOT_LOADED
      ? null
      : (() => {
          const route = matchStoreRoute(path);
          const store = theme.general.storeName.trim() || "Store";
          return route
            ? `${theme.pages[route.pageId].title} · ${store}`
            : `Not found · ${store}`;
        })();

  // Next.js re-applies the route's metadata title after every navigation, so the
  // editable "Page · Store" title is re-asserted whenever <title> changes.
  useEffect(() => {
    if (!pageTitle) return;
    const apply = () => {
      if (document.title !== pageTitle) document.title = pageTitle;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [pageTitle]);

  if (theme === NOT_LOADED) return <StoreSkeleton />;

  return (
    <div className="h-dvh">
      <StoreNavigationProvider value={navigation}>
        <ThemeScope general={theme.general} scrollKey={path}>
          <Suspense fallback={<Storefront theme={theme} path={path} />}>
            <UrlCatalogQuery>
              <Storefront theme={theme} path={path} />
            </UrlCatalogQuery>
          </Suspense>
        </ThemeScope>
      </StoreNavigationProvider>
    </div>
  );
}

/**
 * Sort and category live in the URL on the public site (?sort=price-asc&category=audio),
 * so filtered views can be shared and Back works.
 */
function UrlCatalogQuery({ children }: PropsWithChildren) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const query = useMemo<CatalogQuery>(() => {
    const sortParam = params.get("sort");
    const sort: SortKey = isSortKey(sortParam) ? sortParam : "featured";
    const categoryParam = params.get("category");
    const category = categoryParam
      ? categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1)
      : null;

    function update(key: "sort" | "category", value: string | null) {
      const next = new URLSearchParams(params.toString());
      if (value === null || (key === "sort" && value === "featured"))
        next.delete(key);
      else next.set(key, value);
      const search = next.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, {
        scroll: false,
      });
    }

    return {
      sort,
      category,
      setSort: (value) => update("sort", value),
      setCategory: (value) => update("category", value && value.toLowerCase()),
    };
  }, [params, router, pathname]);

  return (
    <CatalogQueryContext.Provider value={query}>
      {children}
    </CatalogQueryContext.Provider>
  );
}

function StoreSkeleton() {
  return (
    <div
      className="flex h-dvh flex-col gap-4 p-4"
      aria-busy="true"
      aria-label="Loading store"
    >
      <div className="h-16 animate-pulse rounded bg-neutral-100" />
      <div className="h-72 animate-pulse rounded bg-neutral-100" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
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
