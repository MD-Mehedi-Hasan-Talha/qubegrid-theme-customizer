"use client";

import { Menu, Search, ShoppingBag } from "lucide-react";
import { memo, useCallback, useState } from "react";
import type { HeaderSettings } from "@/types/theme";
import { CartDrawer, SearchDrawer } from "../cart-and-search";
import { SafeImage } from "../safe-image";
import { useStoreCart } from "../store-cart";
import { StoreDrawer } from "../store-drawer";
import { StoreLink } from "../store-navigation";

interface StoreHeaderProps {
  settings: HeaderSettings;
  storeName: string;
}

export const StoreHeader = memo(function StoreHeader({
  settings,
  storeName,
}: StoreHeaderProps) {
  const [panel, setPanel] = useState<"menu" | "search" | "cart" | null>(null);
  const closePanel = useCallback(() => setPanel(null), []);
  const { count } = useStoreCart();
  const { logoUrl, navItems } = settings;
  const name = storeName.trim() || "Your store";
  const hasNav = navItems.length > 0;

  const textLogo = (
    <span className="truncate text-lg font-bold tracking-tight @2xl:text-xl">
      {name}
    </span>
  );

  // The menu sits outside <header>: the header's backdrop-blur would otherwise become
  // the containing block for the menu's `fixed` overlay.
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 @2xl:px-8">
          {hasNav && (
            <button
              type="button"
              className="-ml-2 flex size-9 items-center justify-center rounded-md hover:bg-neutral-100 @3xl:hidden"
              aria-label="Open menu"
              aria-expanded={panel === "menu"}
              onClick={() => setPanel("menu")}
            >
              <Menu className="size-5" aria-hidden />
            </button>
          )}

          <StoreLink
            href="/"
            className="flex min-w-0 items-center"
            aria-label={`${name} home`}
          >
            {logoUrl ? (
              <SafeImage
                src={logoUrl}
                alt={name}
                className="h-9 max-w-40 object-contain"
                fallback={textLogo}
              />
            ) : (
              textLogo
            )}
          </StoreLink>

          {hasNav && (
            <nav aria-label="Main" className="ml-6 hidden flex-1 @3xl:block">
              <ul className="flex items-center gap-6">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <StoreLink
                      href={item.href}
                      className="text-sm font-medium text-neutral-700 transition-colors hover:text-store-primary-ink"
                    >
                      {item.label || "Untitled"}
                    </StoreLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              aria-label="Search"
              aria-haspopup="dialog"
              onClick={() => setPanel("search")}
              className="flex size-9 items-center justify-center rounded-md text-neutral-700 hover:bg-neutral-100"
            >
              <Search className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={
                count > 0
                  ? `Cart, ${count} ${count === 1 ? "item" : "items"}`
                  : "Cart, empty"
              }
              aria-haspopup="dialog"
              onClick={() => setPanel("cart")}
              className="relative flex size-9 items-center justify-center rounded-md text-neutral-700 hover:bg-neutral-100"
            >
              <ShoppingBag className="size-5" aria-hidden />
              {count > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-store-primary px-1 text-[10px] font-semibold text-store-on-primary tabular-nums"
                  aria-hidden
                >
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu
        open={panel === "menu" && hasNav}
        onClose={closePanel}
        settings={settings}
        storeName={name}
      />
      <SearchDrawer open={panel === "search"} onClose={closePanel} />
      <CartDrawer open={panel === "cart"} onClose={closePanel} />
    </>
  );
});

/** Slide-in navigation for small frames. */
function MobileMenu({
  open,
  onClose,
  settings,
  storeName,
}: {
  open: boolean;
  onClose: () => void;
  settings: HeaderSettings;
  storeName: string;
}) {
  return (
    <StoreDrawer
      open={open}
      onClose={onClose}
      side="left"
      title={storeName}
      closeLabel="Close menu"
    >
      <nav aria-label="Mobile">
        <ul className="flex flex-col p-2">
          {settings.navItems.map((item) => (
            <li key={item.id}>
              <StoreLink
                href={item.href}
                onClick={onClose}
                className="block rounded-md px-3 py-3 text-base font-medium hover:bg-store-primary-soft"
              >
                {item.label || "Untitled"}
              </StoreLink>
            </li>
          ))}
        </ul>
      </nav>
    </StoreDrawer>
  );
}
