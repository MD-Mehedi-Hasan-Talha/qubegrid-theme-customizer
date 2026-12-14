"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { memo, useEffect, useId, useRef, useState } from "react";
import type { HeaderSettings } from "@/types/theme";
import { SafeImage } from "../safe-image";
import { StoreLink } from "../store-navigation";

interface StoreHeaderProps {
  settings: HeaderSettings;
  storeName: string;
}

export const StoreHeader = memo(function StoreHeader({
  settings,
  storeName,
}: StoreHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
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
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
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
            <span
              className="flex size-9 items-center justify-center rounded-md text-neutral-700"
              aria-hidden
            >
              <Search className="size-5" />
            </span>
            <span
              className="relative flex size-9 items-center justify-center rounded-md text-neutral-700"
              aria-hidden
            >
              <ShoppingBag className="size-5" />
              <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-store-primary text-[10px] font-semibold text-store-on-primary">
                2
              </span>
            </span>
          </div>
        </div>
      </header>
      <MobileMenu
        open={menuOpen && hasNav}
        onClose={() => setMenuOpen(false)}
        settings={settings}
        storeName={name}
      />
    </>
  );
});

/**
 * Slide-in drawer for small frames. It is `fixed`, and <ThemeScope> is its
 * containing block, so the drawer covers the phone frame, not the window.
 */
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
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-30 @3xl:hidden">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-white shadow-xl"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
          >
            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-4">
              <span id={titleId} className="truncate font-semibold">
                {storeName}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex size-9 items-center justify-center rounded-md hover:bg-neutral-100"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
