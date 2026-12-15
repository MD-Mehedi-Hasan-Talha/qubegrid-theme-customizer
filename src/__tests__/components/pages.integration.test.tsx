import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LivePreview } from "@/components/customizer/live-preview";
import { SectionTabs } from "@/components/customizer/section-tabs";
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
        <LivePreview hydrated />
      </div>
    </EditorProvider>,
  );
  return within(screen.getByTestId("preview"));
}

describe("pages and custom sections", () => {
  it("nav links open store pages inside the preview", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(preview.getAllByRole("link", { name: "Audio" })[0]!);
    expect(
      preview.getByRole("heading", { level: 1, name: "Audio" }),
    ).toBeInTheDocument();
    // Only audio products are listed.
    expect(preview.getAllByRole("article").length).toBeGreaterThan(0);
    for (const card of preview.getAllByRole("article")) {
      expect(card).toHaveTextContent("Audio");
    }

    await user.click(preview.getAllByRole("link", { name: "Support" })[0]!);
    expect(
      preview.getByRole("heading", { name: "How can we help?" }),
    ).toBeInTheDocument();
    expect(
      preview.getByRole("button", { name: "How long does delivery take?" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("adds a custom section with blocks, edits it live, and undo removes it", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(screen.getByRole("tab", { name: "Pages" }));
    await user.click(screen.getByRole("button", { name: "Add section" }));
    await user.click(
      await screen.findByRole("menuitem", { name: /Custom content/ }),
    );

    // The new section opens in its editor with two starter blocks.
    expect(
      await screen.findByRole("heading", { name: "Custom content", level: 2 }),
    ).toBeInTheDocument();
    expect(
      preview.getByRole("heading", { name: "New section" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Heading.*New section/ }),
    );
    const text = screen.getByRole("textbox", { name: "Text" });
    await user.clear(text);
    await user.type(text, "Why buy from us");
    expect(
      preview.getByRole("heading", { name: "Why buy from us" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add block" }));
    await user.click(await screen.findByRole("menuitem", { name: "Button" }));
    // The hero button and the new button block both say "Shop now".
    expect(preview.getAllByRole("link", { name: /Shop now/ })).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Delete section" }));
    await waitFor(() =>
      expect(
        preview.queryByRole("heading", { name: "Why buy from us" }),
      ).toBeNull(),
    );
    await user.keyboard("{Control>}z{/Control}");
    expect(
      await preview.findByRole("heading", { name: "Why buy from us" }),
    ).toBeInTheDocument();
  });

  it("opens the collection banner and product grid to edit them", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(preview.getAllByRole("link", { name: "Audio" })[0]!);
    await user.click(screen.getByRole("tab", { name: "Pages" }));

    await user.click(screen.getByRole("button", { name: "Collection banner" }));
    expect(
      screen.getByRole("heading", { name: "Collection banner", level: 2 }),
    ).toBeInTheDocument();
    // Fixed sections can be hidden but not deleted.
    expect(screen.queryByRole("button", { name: "Delete section" })).toBeNull();
    const title = screen.getByRole("textbox", { name: "Collection title" });
    await user.clear(title);
    await user.type(title, "Sound");
    expect(
      preview.getByRole("heading", { level: 1, name: "Sound" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back to Audio" }));
    await user.click(screen.getByRole("button", { name: "Product grid" }));
    expect(
      screen.getByRole("heading", { name: "Product grid", level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Columns on desktop")).toBeInTheDocument();
  });

  it("filters and sorts the Shop grid without touching undo history", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(preview.getAllByRole("link", { name: "Shop" })[0]!);
    expect(preview.getByText("Showing 8 of 12")).toBeInTheDocument();
    await user.click(preview.getByRole("button", { name: "Load more" }));
    expect(preview.getByText("Showing 12 of 12")).toBeInTheDocument();

    await user.click(preview.getByRole("button", { name: "Desk" }));
    expect(preview.getByRole("button", { name: "Desk" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    for (const card of preview.getAllByRole("article")) {
      expect(card).toHaveTextContent("Desk");
    }
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("shows a store 404 for unknown internal links, with a way home", async () => {
    const user = userEvent.setup();
    const preview = renderEditor();

    await user.click(screen.getByRole("tab", { name: "Hero" }));
    const link = screen.getByRole("textbox", { name: "Button link" });
    await user.clear(link);
    await user.type(link, "/nowhere");
    await user.click(preview.getByRole("link", { name: /Shop now/ }));

    expect(
      preview.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    await user.click(preview.getByRole("link", { name: "Back to home" }));
    expect(preview.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Smart accessories for everyday tech",
    );
  });
});
