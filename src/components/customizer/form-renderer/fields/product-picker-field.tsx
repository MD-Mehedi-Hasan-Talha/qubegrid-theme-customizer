"use client";

import { Check, Search, X } from "lucide-react";
import Image from "next/image";
import { memo, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SortableList } from "@/components/customizer/sortable-list";
import { PRODUCTS, PRODUCTS_BY_ID, formatPrice } from "@/data/products";
import { useThemeActions } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/theme";
import type { FieldProps } from "../types";

export const ProductPickerField = memo(function ProductPickerField({
  id,
  def,
  value,
  onFieldChange,
}: FieldProps<"product-picker">) {
  const { moveListItem } = useThemeActions();
  const [query, setQuery] = useState("");
  const searchId = useId();
  const full = value.length >= def.max;

  const selected = useMemo(
    () =>
      value
        .map((productId) => PRODUCTS_BY_ID.get(productId))
        .filter((product): product is Product => product !== undefined),
    [value],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter(
      (product) =>
        product.title.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q),
    );
  }, [query]);

  function toggle(productId: string) {
    if (value.includes(productId)) {
      onFieldChange(
        def.key,
        value.filter((v) => v !== productId),
      );
    } else if (!full) {
      onFieldChange(def.key, [...value, productId]);
    }
  }

  return (
    <div className="flex flex-col gap-3" id={id}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">{def.label}</h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {value.length}/{def.max} selected
        </span>
      </div>

      {selected.length > 0 ? (
        <>
          {def.description && (
            <p className="-mt-2 text-xs text-muted-foreground">
              {def.description}
            </p>
          )}
          <SortableList
            items={selected}
            getItemLabel={(product) => product.title}
            onMove={(from, to) =>
              moveListItem(
                { section: "featuredProducts", key: "productIds" },
                from,
                to,
              )
            }
            className="gap-1.5"
            renderItem={(product, handle, index) => (
              <div className="flex items-center gap-2 rounded-lg border bg-card p-1.5 pr-2">
                {handle}
                <span className="w-4 text-center text-xs text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <Image
                  src={product.imageUrl}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 rounded object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {product.title}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${product.title}`}
                  onClick={() => toggle(product.id)}
                >
                  <X aria-hidden />
                </Button>
              </div>
            )}
          />
        </>
      ) : (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          No products selected yet. Pick some below.
        </p>
      )}

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <label htmlFor={searchId} className="sr-only">
          Search products
        </label>
        <Input
          id={searchId}
          type="search"
          placeholder="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-8"
        />
      </div>

      <ul
        className="flex max-h-72 flex-col gap-1 overflow-y-auto rounded-lg border p-1"
        aria-label="All products"
      >
        {results.length === 0 && (
          <li className="px-2 py-6 text-center text-xs text-muted-foreground">
            No products match “{query}”.
          </li>
        )}
        {results.map((product) => {
          const isSelected = value.includes(product.id);
          const disabled = !isSelected && full;
          return (
            <li key={product.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => toggle(product.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md p-1.5 text-left outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                  isSelected && "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-sm border",
                    isSelected &&
                      "border-primary bg-primary text-primary-foreground",
                  )}
                  aria-hidden
                >
                  {isSelected && <Check className="size-3" />}
                </span>
                <Image
                  src={product.imageUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="size-9 rounded object-cover"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm">{product.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {product.category} · {formatPrice(product.price)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {full && (
        <p className="text-xs text-muted-foreground" role="status">
          Maximum of {def.max} products selected. Remove one to pick another.
        </p>
      )}
    </div>
  );
});
