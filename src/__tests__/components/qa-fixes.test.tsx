import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LivePreview } from "@/components/customizer/live-preview";
import { SectionTabs } from "@/components/customizer/section-tabs";
import {
  PageRenderer,
  isSectionEmpty,
} from "@/components/preview/page-renderer";
import { StoreCartProvider } from "@/components/preview/store-cart";
import { StoreNavigationProvider } from "@/components/preview/store-navigation";
import { DEFAULT_THEME } from "@/config/defaults";
import { EditorProvider } from "@/state/theme-context";
import type { ThemeSettings } from "@/types/theme";

const noProducts: ThemeSettings = {
  ...DEFAULT_THEME,
  featuredProducts: { ...DEFAULT_THEME.featuredProducts, productIds: [] },
};

/** PageRenderer without the editor overlay is what /store renders. */
function renderPublicHome(theme: ThemeSettings) {
  render(
    <StoreNavigationProvider
      value={{ mode: "preview", path: "/", navigate: () => {} }}
    >
      <StoreCartProvider persist={false}>
        <PageRenderer theme={theme} page={theme.pages.home} />
      </StoreCartProvider>
    </StoreNavigationProvider>,
  );
}

describe("empty sections on the public store", () => {
  it("Featured with no products is empty and is left out", () => {
    const featured = noProducts.pages.home.sections[1]!;
    expect(isSectionEmpty(noProducts, noProducts.pages.home, featured)).toBe(
      true,
    );
    renderPublicHome(noProducts);
    expect(screen.queryByText("No products selected.")).toBeNull();
    expect(
      screen.getByRole("heading", { level: 1, name: /Smart accessories/ }),
    ).toBeInTheDocument();
  });

  it("an empty page shows no editor hint publicly", () => {
    renderPublicHome({
      ...noProducts,
      hero: { ...DEFAULT_THEME.hero, enabled: false },
    });
    expect(screen.queryByText(/no visible sections/)).toBeNull();
  });
});

function renderEditor() {
  render(
    <EditorProvider>
      <SectionTabs />
      <div data-testid="preview">
        <LivePreview hydrated />
      </div>
    </EditorProvider>,
  );
  return within(screen.getByTestId("preview"));
}

describe("cart and search", () => {
  it("Add to cart updates the badge and the cart lists the item", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    expect(preview.getByRole("button", { name: "Cart, empty" })).toBeVisible();
    const add = preview.getAllByRole("button", { name: /^Add to cart/ });
    await user.click(add[0]!);
    await user.click(add[0]!);
    await user.click(preview.getByRole("button", { name: "Cart, 2 items" }));

    const cart = await screen.findByRole("dialog", { name: /Your cart/ });
    expect(within(cart).getByText("Subtotal")).toBeInTheDocument();
    await user.click(
      within(cart).getAllByRole("button", { name: /^Remove/ })[0]!,
    );
    expect(within(cart).getByText("Your cart is empty")).toBeInTheDocument();
  });

  it("search filters the catalogue", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(preview.getByRole("button", { name: "Search" }));
    const box = await screen.findByRole("searchbox", {
      name: "Search products",
    });
    expect(box).toHaveFocus();
    await user.type(box, "charger");
    const dialog = screen.getByRole("dialog", { name: "Search products" });
    expect(within(dialog).getByText("65W GaN Fast Charger")).toBeVisible();
    await user.clear(box);
    await user.type(box, "zzz");
    expect(within(dialog).getByRole("status")).toHaveTextContent(
      "No products match",
    );
  });
});

describe("Footer social links", () => {
  it("a new link takes an unused platform", async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole("tab", { name: "Footer" }));
    const platforms = () =>
      screen
        .getAllByRole("combobox", { name: /Platform/ })
        .map((el) => el.textContent);
    const before = platforms();
    await user.click(screen.getByRole("button", { name: "Add social link" }));
    const after = platforms();
    expect(after).toHaveLength(before.length + 1);
    expect(new Set(after).size).toBe(after.length);
  });
});

describe("Page title", () => {
  it("shows an error when cleared and keeps the last valid title", async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole("tab", { name: "Pages" }));
    const title = screen.getByRole("textbox", { name: "Page title" });
    await user.clear(title);
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
    // Both page switchers still show the last valid title.
    for (const select of screen.getAllByRole("combobox", { name: "Page" })) {
      expect(select).toHaveTextContent("Home");
    }
  });
});
