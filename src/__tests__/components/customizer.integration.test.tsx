import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SectionTabs } from "@/components/customizer/section-tabs";
import { Storefront } from "@/components/preview/storefront";
import { ThemeScope } from "@/components/preview/theme-scope";
import { useHistoryShortcuts } from "@/hooks/use-history-shortcuts";
import { EditorProvider } from "@/state/theme-context";

function Shortcuts() {
  useHistoryShortcuts();
  return null;
}

function renderEditor() {
  render(
    <EditorProvider>
      <Shortcuts />
      <SectionTabs />
      <div data-testid="preview">
        <ThemeScope>
          <Storefront />
        </ThemeScope>
      </div>
    </EditorProvider>,
  );
  return within(screen.getByTestId("preview"));
}

describe("customizer (panel + preview)", () => {
  it("updates the preview as the hero heading is typed", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(screen.getByRole("tab", { name: "Hero" }));
    const heading = screen.getByRole("textbox", { name: "Heading" });
    await user.clear(heading);
    await user.type(heading, "Summer Sale");

    expect(preview.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Summer Sale",
    );
  });

  it("removes the hero when it is switched off, and undo brings it back", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(screen.getByRole("tab", { name: "Hero" }));
    await user.click(screen.getByRole("switch", { name: "Show hero section" }));
    await waitFor(() =>
      expect(preview.queryByRole("heading", { level: 1 })).toBeNull(),
    );

    await user.keyboard("{Control>}z{/Control}");
    expect(
      await preview.findByRole("heading", { level: 1 }),
    ).toBeInTheDocument();
  });

  it("applies colours as CSS variables with readable text", async () => {
    const user = userEvent.setup();
    renderEditor();

    const primary = screen.getByRole("textbox", { name: "Primary colour" });
    await user.clear(primary);
    await user.type(primary, "#FDE047");

    const scope = screen
      .getByTestId("preview")
      .querySelector<HTMLElement>(".font-store");
    if (!scope) throw new Error("ThemeScope not rendered");
    expect(scope.style.getPropertyValue("--store-primary")).toBe("#FDE047");
    expect(scope.style.getPropertyValue("--store-on-primary")).toBe("#111111");
  });

  it("shows only the selected products, never empty slots", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(screen.getByRole("tab", { name: "Featured" }));
    await user.click(
      screen.getByRole("button", {
        name: "Remove Pulse ANC Wireless Headphones",
      }),
    );

    expect(preview.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByText(/3 of 4 selected/)).toBeInTheDocument();
  });
});
