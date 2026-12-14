import { describe, expect, it } from "vitest";
import { DEFAULT_THEME } from "@/config/defaults";
import { themeReducer } from "@/state/theme-reducer";

const theme = DEFAULT_THEME;

describe("themeReducer", () => {
  describe("field/update", () => {
    it("updates one field and keeps other sections' identity", () => {
      const next = themeReducer(theme, {
        type: "field/update",
        section: "hero",
        key: "heading",
        value: "Summer Sale",
      });
      expect(next.hero.heading).toBe("Summer Sale");
      expect(next.hero).not.toBe(theme.hero);
      expect(next.general).toBe(theme.general);
      expect(next.footer).toBe(theme.footer);
    });

    it("returns the same object when the value does not change", () => {
      const next = themeReducer(theme, {
        type: "field/update",
        section: "hero",
        key: "enabled",
        value: theme.hero.enabled,
      });
      expect(next).toBe(theme);
    });

    it("rejects a value of the wrong type at compile time", () => {
      themeReducer(theme, {
        type: "field/update",
        section: "hero",
        key: "enabled",
        // @ts-expect-error `enabled` is a boolean, not a string
        value: "yes",
      });
    });
  });

  describe("item lists", () => {
    it("adds an item to the end of a list", () => {
      const item = { id: "nav-new", label: "Deals", href: "/deals" };
      const next = themeReducer(theme, {
        type: "list/add",
        section: "header",
        key: "navItems",
        item,
      });
      expect(next.header.navItems.at(-1)).toEqual(item);
      expect(next.header.navItems).toHaveLength(
        theme.header.navItems.length + 1,
      );
    });

    it("updates one item by id", () => {
      const next = themeReducer(theme, {
        type: "list/update-item",
        section: "footer",
        key: "socialLinks",
        id: "social-instagram",
        patch: { url: "https://instagram.com/qubegrid" },
      });
      const updated = next.footer.socialLinks.find(
        (l) => l.id === "social-instagram",
      );
      expect(updated).toEqual({
        id: "social-instagram",
        platform: "instagram",
        url: "https://instagram.com/qubegrid",
      });
      expect(next.footer.socialLinks[0]).toBe(theme.footer.socialLinks[0]);
    });

    it("removes an item by id", () => {
      const next = themeReducer(theme, {
        type: "list/remove",
        section: "header",
        key: "navItems",
        id: "nav-shop",
      });
      expect(next.header.navItems.map((i) => i.id)).not.toContain("nav-shop");
    });

    it("moves an item, including in the product id list", () => {
      const next = themeReducer(theme, {
        type: "list/move",
        section: "featuredProducts",
        key: "productIds",
        from: 0,
        to: 2,
      });
      expect(next.featuredProducts.productIds).toEqual([
        "p-gan-charger",
        "p-smartwatch",
        "p-anc-headphones",
        "p-keyboard",
      ]);
    });

    it("ignores a move to the same index", () => {
      const next = themeReducer(theme, {
        type: "list/move",
        section: "header",
        key: "navItems",
        from: 1,
        to: 1,
      });
      expect(next).toBe(theme);
    });
  });

  it("reorders body sections", () => {
    const next = themeReducer(theme, {
      type: "sections/reorder",
      from: 0,
      to: 1,
    });
    expect(next.sectionOrder).toEqual(["featuredProducts", "hero"]);
  });

  it("replaces the whole theme", () => {
    const replacement = {
      ...theme,
      sectionOrder: ["featuredProducts", "hero"] as const,
    };
    const next = themeReducer(theme, {
      type: "theme/replace",
      theme: { ...replacement, sectionOrder: [...replacement.sectionOrder] },
    });
    expect(next.sectionOrder).toEqual(["featuredProducts", "hero"]);
  });
});
