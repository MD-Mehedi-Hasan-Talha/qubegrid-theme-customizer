"use client";

import { PackageSearch } from "lucide-react";
import { memo, useMemo } from "react";
import { PRODUCTS_BY_ID } from "@/data/products";
import type { FeaturedProductsSettings, Product } from "@/types/theme";
import { ProductCard } from "../product-card";
import { StoreLink } from "../store-navigation";

interface FeaturedProductsProps {
  settings: FeaturedProductsSettings;
  /** Opens the product picker in the editor (used by the empty state). */
  onChooseProducts?: () => void;
}

export const FeaturedProducts = memo(function FeaturedProducts({
  settings,
  onChooseProducts,
}: FeaturedProductsProps) {
  const { heading, productCount, productIds } = settings;

  // Show only selected products, never empty slots, even if the count is larger.
  const products = useMemo(
    () =>
      productIds
        .slice(0, productCount)
        .map((id) => PRODUCTS_BY_ID.get(id))
        .filter((product): product is Product => product !== undefined),
    [productIds, productCount],
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 @2xl:px-8 @2xl:py-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold wrap-anywhere @2xl:text-3xl">
          {heading.trim() || "Featured products"}
        </h2>
        {products.length > 0 && (
          <StoreLink
            href="/shop"
            className="shrink-0 text-sm font-semibold text-store-primary-ink hover:underline"
          >
            View all
          </StoreLink>
        )}
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 px-6 py-12 text-center">
          <PackageSearch className="size-8 text-neutral-400" aria-hidden />
          <p className="text-sm text-neutral-600">No products selected.</p>
          {onChooseProducts && (
            <button
              type="button"
              onClick={onChooseProducts}
              className="rounded-full bg-store-primary px-4 py-2 text-xs font-semibold text-store-on-primary"
            >
              Choose products
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-3 @4xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
});
