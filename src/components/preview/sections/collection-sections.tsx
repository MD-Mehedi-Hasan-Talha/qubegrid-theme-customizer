"use client";

import { PackageSearch } from "lucide-react";
import { memo, useId, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import {
  SORT_OPTIONS,
  categoriesOf,
  filterProducts,
  isSortKey,
  sortProducts,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type {
  CollectionConfig,
  CollectionTemplateSettings,
} from "@/types/theme";
import { useCatalogQuery } from "../catalog-query";
import { ProductCard } from "../product-card";
import { SafeImage } from "../safe-image";
import { StoreLink } from "../store-navigation";

const ALL_CATEGORIES = categoriesOf(PRODUCTS);

export const CollectionBanner = memo(function CollectionBanner({
  collection,
}: {
  collection: CollectionConfig;
}) {
  const { title, description, bannerImageUrl } = collection;
  const hasImage = Boolean(bannerImageUrl);

  return (
    <section
      className={cn(
        "relative isolate flex min-h-36 items-center overflow-hidden @2xl:min-h-52",
        hasImage ? "text-white" : "bg-store-primary-soft text-neutral-900",
      )}
    >
      {hasImage && (
        <>
          <SafeImage
            src={bannerImageUrl}
            alt=""
            className="absolute inset-0 -z-10 size-full object-cover"
            fallback={
              <div className="absolute inset-0 -z-10 bg-store-secondary" />
            }
          />
          <div className="absolute inset-0 -z-10 bg-black/50" aria-hidden />
        </>
      )}
      <div className="mx-auto w-full max-w-6xl px-4 py-8 @2xl:px-8">
        <h1 className="text-3xl font-bold wrap-anywhere @2xl:text-4xl">
          {title.trim() || "Collection"}
        </h1>
        {description.trim() && (
          <p className="mt-2 max-w-2xl wrap-anywhere opacity-80">
            {description}
          </p>
        )}
      </div>
    </section>
  );
});

export const ProductGrid = memo(function ProductGrid({
  collection,
  template,
}: {
  collection: CollectionConfig;
  template: CollectionTemplateSettings;
}) {
  const query = useCatalogQuery();
  const showChips = collection.handle === "all" && template.showCategoryFilter;
  const category = showChips ? query.category : null;

  const products = useMemo(
    () =>
      sortProducts(
        filterProducts(PRODUCTS, collection.categories, category),
        template.showSort ? query.sort : "featured",
      ),
    [collection.categories, category, query.sort, template.showSort],
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 @2xl:px-8 @2xl:py-12">
      {/* Keeps the outline h1 (banner) → h2 → h3 (product names). */}
      <h2 className="sr-only">Products</h2>
      <div className="mb-6 flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <p className="text-sm text-neutral-600" aria-live="polite">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
        {template.showSort && (
          <SortSelect value={query.sort} onChange={query.setSort} />
        )}
      </div>

      {showChips && (
        <div
          className="mb-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by category"
        >
          {[null, ...ALL_CATEGORIES].map((name) => {
            const active = category === name;
            return (
              <button
                key={name ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => query.setCategory(name)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? // The ink shade keeps white text readable (4.5:1) at chip size.
                      "border-transparent bg-store-primary-ink text-white"
                    : "border-neutral-300 text-neutral-700 hover:border-neutral-500",
                )}
              >
                {name ?? "All"}
              </button>
            );
          })}
        </div>
      )}

      {/* Remounts (resetting "Load more") whenever the result set changes. */}
      <PagedGrid
        key={`${category ?? "all"}-${query.sort}`}
        products={products}
        pageSize={template.pageSize}
        columns={template.columnsDesktop}
      />
    </section>
  );
});

function SortSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: (typeof SORT_OPTIONS)[number]["value"]) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="text-neutral-600">
        Sort by
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          if (isSortKey(event.target.value)) onChange(event.target.value);
        }}
        className="rounded-md border border-neutral-300 bg-white px-2 py-1.5"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function PagedGrid({
  products,
  pageSize,
  columns,
}: {
  products: ReturnType<typeof sortProducts>;
  pageSize: number;
  columns: 3 | 4;
}) {
  const [visible, setVisible] = useState(pageSize);
  const shown = products.slice(0, visible);

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 px-6 py-12 text-center">
        <PackageSearch className="size-8 text-neutral-400" aria-hidden />
        <p className="text-sm text-neutral-600">
          No products in this collection yet.
        </p>
        <StoreLink
          href="/shop"
          className="text-sm font-semibold text-store-primary-ink hover:underline"
        >
          Browse all products
        </StoreLink>
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "grid grid-cols-2 gap-x-4 gap-y-8 @2xl:grid-cols-3",
          columns === 4 && "@4xl:grid-cols-4",
        )}
      >
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        <p className="text-sm text-neutral-600" role="status">
          Showing {shown.length} of {products.length}
        </p>
        {shown.length < products.length && (
          <button
            type="button"
            onClick={() => setVisible((count) => count + pageSize)}
            className="rounded-full border border-store-primary-ink px-6 py-2.5 text-sm font-semibold text-store-primary-ink transition-colors hover:bg-store-primary hover:text-store-on-primary"
          >
            Load more
          </button>
        )}
      </div>
    </>
  );
}
