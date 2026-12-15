"use client";

import Image from "next/image";
import { memo } from "react";
import { formatPrice } from "@/data/products";
import type { Product } from "@/types/theme";
import { useStoreCart } from "./store-cart";

export const ProductCard = memo(function ProductCard({
  product,
}: {
  product: Product;
}) {
  const { add } = useStoreCart();
  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
        <Image
          src={product.imageUrl}
          alt={product.title}
          fill
          sizes="(min-width: 1024px) 20vw, 45vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-2 left-2 rounded-full bg-store-secondary px-2.5 py-1 text-[11px] font-semibold text-store-on-secondary">
            {product.badge}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-neutral-500">{product.category}</p>
        <h3 className="line-clamp-2 text-sm font-medium wrap-anywhere">
          {product.title}
        </h3>
        <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
      </div>
      <button
        type="button"
        onClick={() => add(product)}
        className="mt-auto rounded-full border border-store-primary-ink px-4 py-2 text-xs font-semibold text-store-primary-ink transition-colors hover:bg-store-primary hover:text-store-on-primary"
      >
        Add to cart<span className="sr-only">: {product.title}</span>
      </button>
    </article>
  );
});
