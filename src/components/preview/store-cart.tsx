"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { z } from "zod";
import { PRODUCTS_BY_ID } from "@/data/products";
import type { Product } from "@/types/theme";

export const CART_KEY = "qubegrid:cart";
export const MAX_QUANTITY = 10;

export interface CartLine {
  product: Product;
  quantity: number;
}

interface StoreCart {
  lines: CartLine[];
  /** Total number of items, for the header badge. */
  count: number;
  subtotal: number;
  add: (product: Product) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
}

const StoredCartSchema = z.record(
  z.string(),
  z.number().int().min(1).max(MAX_QUANTITY),
);
type Quantities = z.infer<typeof StoredCartSchema>;

/** Reads the public store's cart; anything invalid or unknown is dropped. */
function readCart(): Quantities {
  try {
    const parsed = StoredCartSchema.safeParse(
      JSON.parse(localStorage.getItem(CART_KEY) ?? "{}"),
    );
    if (!parsed.success) return {};
    return Object.fromEntries(
      Object.entries(parsed.data).filter(([id]) => PRODUCTS_BY_ID.has(id)),
    );
  } catch {
    return {};
  }
}

const CartContext = createContext<StoreCart | null>(null);

/**
 * A mock cart (there is no checkout). On /store it is kept in localStorage so it
 * survives navigation and reloads; in the editor preview it lives in memory only, like
 * the contact form, so trying the store never leaves data behind.
 */
export function StoreCartProvider({
  persist,
  children,
}: {
  persist: boolean;
  children: ReactNode;
}) {
  // The store only renders on the client (after the saved theme is read), so reading
  // storage in the initializer cannot cause a hydration mismatch.
  const [quantities, setQuantities] = useState<Quantities>(() =>
    persist ? readCart() : {},
  );

  useEffect(() => {
    if (!persist) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(quantities));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }, [persist, quantities]);

  const add = useCallback((product: Product) => {
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min((current[product.id] ?? 0) + 1, MAX_QUANTITY),
    }));
    toast.success(`Added ${product.title} to your cart`);
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (quantity < 1) delete next[productId];
      else next[productId] = Math.min(quantity, MAX_QUANTITY);
      return next;
    });
  }, []);

  const remove = useCallback(
    (productId: string) => setQuantity(productId, 0),
    [setQuantity],
  );

  const value = useMemo<StoreCart>(() => {
    const lines = Object.entries(quantities).flatMap(([id, quantity]) => {
      const product = PRODUCTS_BY_ID.get(id);
      return product ? [{ product, quantity }] : [];
    });
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce(
        (sum, line) => sum + line.product.price * line.quantity,
        0,
      ),
      add,
      setQuantity,
      remove,
    };
  }, [quantities, add, setQuantity, remove]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useStoreCart(): StoreCart {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useStoreCart needs a <StoreCartProvider>");
  return cart;
}
