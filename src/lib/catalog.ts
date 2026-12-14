import type { Product } from "@/types/theme";

export type SortKey = "featured" | "price-asc" | "price-desc" | "name";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
];

export function isSortKey(value: string | null | undefined): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value);
}

/** Categories in the order they first appear in the catalogue. */
export function categoriesOf(products: readonly Product[]): string[] {
  return [...new Set(products.map((product) => product.category))];
}

/**
 * Products in a collection (`collectionCategories` empty = all products), optionally
 * narrowed to one category chosen with the filter chips.
 */
export function filterProducts(
  products: readonly Product[],
  collectionCategories: readonly string[],
  category: string | null = null,
): Product[] {
  return products.filter(
    (product) =>
      (collectionCategories.length === 0 ||
        collectionCategories.includes(product.category)) &&
      (category === null || product.category === category),
  );
}

/** A sorted copy; "featured" keeps catalogue order. Sorting is stable. */
export function sortProducts(
  products: readonly Product[],
  sort: SortKey,
): Product[] {
  const copy = products.slice();
  switch (sort) {
    case "featured":
      return copy;
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "name":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
}
