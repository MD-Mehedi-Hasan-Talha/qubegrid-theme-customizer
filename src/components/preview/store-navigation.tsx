"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react";
import {
  isInternalHref,
  normalizeStorePath,
  publicStoreHref,
} from "@/lib/store-routes";

export interface StoreNavigation {
  /** "preview" inside the editor, "public" on the /store routes. */
  mode: "preview" | "public";
  /** Current store path, e.g. "/collections/audio". */
  path: string;
  navigate: (href: string) => void;
}

const StoreNavigationContext = createContext<StoreNavigation | null>(null);

export const StoreNavigationProvider = StoreNavigationContext.Provider;

export function useStoreNavigation(): StoreNavigation {
  const navigation = useContext(StoreNavigationContext);
  if (!navigation) {
    throw new Error("useStoreNavigation must be used inside a store renderer");
  }
  return navigation;
}

/** The public URL of a store href, keeping its query string and hash. */
function publicHref(href: string): string {
  const suffix = href.slice(normalizeStorePath(href).length);
  return publicStoreHref(normalizeStorePath(href)) + suffix;
}

type StoreLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

/**
 * Every link inside the storefront. In the editor preview, internal links switch the
 * previewed page and external links do nothing (the editor never navigates away).
 * On the public site, internal links are client-side Next.js links and external
 * links open in a new tab.
 */
export function StoreLink({
  href,
  onClick,
  children,
  ...rest
}: StoreLinkProps) {
  const navigation = useStoreNavigation();
  const internal = isInternalHref(href);

  if (navigation.mode === "public") {
    return internal ? (
      <Link href={publicHref(href)} onClick={onClick} {...rest}>
        {children}
      </Link>
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    onClick?.(event);
    if (internal) navigation.navigate(href);
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
