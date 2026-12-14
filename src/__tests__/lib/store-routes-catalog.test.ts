import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/data/products";
import { categoriesOf, filterProducts, sortProducts } from "@/lib/catalog";
import {
  isInternalHref,
  matchStoreRoute,
  normalizeStorePath,
  publicStoreHref,
} from "@/lib/store-routes";

describe("store routes", () => {
  it("matches every page path", () => {
    expect(matchStoreRoute("/")?.pageId).toBe("home");
    expect(matchStoreRoute("/shop")?.pageId).toBe("shop");
    expect(matchStoreRoute("/collections/audio")?.pageId).toBe("audio");
    expect(matchStoreRoute("/collections/power")?.pageId).toBe("power");
    expect(matchStoreRoute("/collections/desk")?.pageId).toBe("desk");
    expect(matchStoreRoute("/support")?.pageId).toBe("support");
  });

  it("ignores trailing slashes, query strings and hashes", () => {
    expect(normalizeStorePath("/shop/?sort=name#top")).toBe("/shop");
    expect(normalizeStorePath("/")).toBe("/");
    expect(matchStoreRoute("/collections/audio/")?.path).toBe(
      "/collections/audio",
    );
  });

  it("returns null for unknown paths and external links", () => {
    expect(matchStoreRoute("/collections/wearables")).toBeNull();
    expect(matchStoreRoute("https://example.com/shop")).toBeNull();
    expect(isInternalHref("//cdn.example.com/x")).toBe(false);
    expect(isInternalHref("#sale")).toBe(false);
  });

  it("maps store paths to public URLs", () => {
    expect(publicStoreHref("/")).toBe("/store");
    expect(publicStoreHref("/support")).toBe("/store/support");
  });
});

describe("catalog", () => {
  it("filters by collection categories and by chip", () => {
    const audio = filterProducts(PRODUCTS, ["Audio"]);
    expect(audio.length).toBeGreaterThan(0);
    expect(audio.every((p) => p.category === "Audio")).toBe(true);

    expect(filterProducts(PRODUCTS, [])).toHaveLength(PRODUCTS.length);
    const desk = filterProducts(PRODUCTS, [], "Desk");
    expect(desk.every((p) => p.category === "Desk")).toBe(true);
    expect(filterProducts(PRODUCTS, ["Audio"], "Desk")).toEqual([]);
  });

  it("sorts by each order without mutating the input", () => {
    const input = PRODUCTS.slice();
    const prices = (sort: Parameters<typeof sortProducts>[1]) =>
      sortProducts(input, sort).map((p) => p.price);

    expect(sortProducts(input, "featured")).toEqual(input);
    const asc = prices("price-asc");
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(prices("price-desc")).toEqual([...asc].reverse());
    const names = sortProducts(input, "name").map((p) => p.title);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(input).toEqual(PRODUCTS);
  });

  it("lists categories in catalogue order", () => {
    expect(categoriesOf(PRODUCTS)).toEqual([
      "Audio",
      "Power",
      "Wearables",
      "Desk",
      "Mobile",
    ]);
  });
});
