"use client";

import { createContext, useContext, useState } from "react";
import type { SortKey } from "@/lib/catalog";

/** How a product grid is being viewed. A viewing choice, never part of the theme. */
export interface CatalogQuery {
  sort: SortKey;
  /** Category name from the filter chips, or null for all. */
  category: string | null;
  setSort: (sort: SortKey) => void;
  setCategory: (category: string | null) => void;
}

/**
 * Provided on the public site, where sort and filter live in the URL so links are
 * shareable and Back works. Without a provider (the editor preview), each grid keeps
 * local state that resets when the previewed page changes.
 */
export const CatalogQueryContext = createContext<CatalogQuery | null>(null);

export function useCatalogQuery(): CatalogQuery {
  const fromUrl = useContext(CatalogQueryContext);
  const [sort, setSort] = useState<SortKey>("featured");
  const [category, setCategory] = useState<string | null>(null);
  return fromUrl ?? { sort, category, setSort, setCategory };
}
