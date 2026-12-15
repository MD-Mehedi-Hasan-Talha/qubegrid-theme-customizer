"use client";

import Image from "next/image";
import { Minus, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import {
  useDeferredValue,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PRODUCTS, formatPrice } from "@/data/products";
import { MAX_QUANTITY, useStoreCart } from "./store-cart";
import { StoreDrawer } from "./store-drawer";
import { StoreLink } from "./store-navigation";

const SHOP_LINK_CLASS =
  "rounded-full bg-store-primary px-6 py-3 text-center text-sm font-semibold text-store-on-primary";

/** The cart: lines with quantity steppers, a subtotal and a (demo) checkout. */
export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { lines, count, subtotal, setQuantity, remove } = useStoreCart();
  const noteId = useId();

  return (
    <StoreDrawer
      open={open}
      onClose={onClose}
      side="right"
      closeLabel="Close cart"
      title={count > 0 ? `Your cart (${count})` : "Your cart"}
    >
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <ShoppingBag className="size-8 text-neutral-400" aria-hidden />
          <p className="font-medium">Your cart is empty</p>
          <StoreLink href="/shop" onClick={onClose} className={SHOP_LINK_CLASS}>
            Continue shopping
          </StoreLink>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-neutral-200 overflow-y-auto px-4">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3 py-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                  <Image
                    src={product.imageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-sm font-medium wrap-anywhere">
                      {product.title}
                    </p>
                    <p className="shrink-0 text-sm font-semibold">
                      {formatPrice(product.price * quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <StepButton
                      label={`Decrease quantity of ${product.title}`}
                      onClick={() => setQuantity(product.id, quantity - 1)}
                    >
                      <Minus className="size-3.5" aria-hidden />
                    </StepButton>
                    <span
                      className="w-8 text-center text-sm tabular-nums"
                      aria-label={`Quantity ${quantity}`}
                    >
                      {quantity}
                    </span>
                    <StepButton
                      label={`Increase quantity of ${product.title}`}
                      disabled={quantity >= MAX_QUANTITY}
                      onClick={() => setQuantity(product.id, quantity + 1)}
                    >
                      <Plus className="size-3.5" aria-hidden />
                    </StepButton>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      aria-label={`Remove ${product.title}`}
                      className="ml-auto flex size-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-red-700"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-neutral-200 p-4">
            <div className="flex items-center justify-between font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <button
              type="button"
              disabled
              aria-describedby={noteId}
              className="rounded-full bg-store-primary px-6 py-3 text-sm font-semibold text-store-on-primary opacity-60"
            >
              Checkout
            </button>
            <p id={noteId} className="text-center text-xs text-neutral-600">
              This is a demo store: checkout is not available.
            </p>
          </div>
        </>
      )}
    </StoreDrawer>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-md border border-neutral-300 hover:bg-neutral-100 disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** Product search over the catalogue, with Add to cart on each result. */
export function SearchDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const { add } = useStoreCart();
  const statusId = useId();

  const results = deferred
    ? PRODUCTS.filter((product) =>
        `${product.title} ${product.category}`.toLowerCase().includes(deferred),
      )
    : [];

  function close() {
    setQuery("");
    onClose();
  }

  return (
    <StoreDrawer
      open={open}
      onClose={close}
      side="top"
      closeLabel="Close search"
      title="Search products"
      initialFocusRef={inputRef}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 overflow-y-auto p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search headphones, chargers, stands…"
            aria-label="Search products"
            aria-describedby={statusId}
            className="h-11 w-full rounded-full border border-neutral-300 pr-4 pl-9 text-sm outline-none focus:border-store-primary-ink focus:ring-2 focus:ring-store-primary/30"
          />
        </div>
        <p id={statusId} role="status" className="text-xs text-neutral-600">
          {!deferred
            ? `${PRODUCTS.length} products in the store`
            : results.length === 0
              ? `No products match “${query.trim()}”`
              : `${results.length} ${results.length === 1 ? "product" : "products"} found`}
        </p>
        {results.length > 0 && (
          <ul className="flex flex-col divide-y divide-neutral-200">
            {results.map((product) => (
              <li key={product.id} className="flex items-center gap-3 py-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                  <Image
                    src={product.imageUrl}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {product.title}
                  </p>
                  <p className="text-xs text-neutral-600">
                    {product.category} · {formatPrice(product.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => add(product)}
                  className="shrink-0 rounded-full border border-store-primary-ink px-3 py-1.5 text-xs font-semibold text-store-primary-ink hover:bg-store-primary hover:text-store-on-primary"
                >
                  Add<span className="sr-only">: {product.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {deferred && results.length === 0 && (
          <StoreLink
            href="/shop"
            onClick={close}
            className={`${SHOP_LINK_CLASS} self-center`}
          >
            Browse all products
          </StoreLink>
        )}
      </div>
    </StoreDrawer>
  );
}
