import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FormRenderer } from "@/components/customizer/form-renderer/form-renderer";
import type { SectionSchema } from "@/components/customizer/form-renderer/types";
import { SECTION_SCHEMAS } from "@/config/section-schemas";
import { useEditorState } from "@/state/theme-context";
import { EditorProvider } from "@/state/theme-context";
import type { SectionId } from "@/types/theme";

function schemaFor<S extends SectionId>(id: S) {
  const schema = SECTION_SCHEMAS.find((candidate) => candidate.id === id);
  if (!schema) throw new Error(`No schema for ${id}`);
  return schema as unknown as SectionSchema<S>;
}

/** Exposes the draft so tests can assert on what the form dispatched. */
function DraftProbe() {
  const draft = useEditorState().history.present;
  return <output data-testid="draft">{JSON.stringify(draft)}</output>;
}

const draft = () => JSON.parse(screen.getByTestId("draft").textContent ?? "{}");

describe("FormRenderer", () => {
  it("renders the right control for each field type", () => {
    render(
      <EditorProvider>
        <FormRenderer schema={schemaFor("hero")} />
      </EditorProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Heading" })).toHaveValue(
      "Smart accessories for everyday tech",
    );
    expect(screen.getByRole("textbox", { name: "Subheading" }).tagName).toBe(
      "TEXTAREA",
    );
    expect(
      screen.getByRole("radio", { name: "Upload image" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Button link" })).toHaveValue(
      "/shop",
    );
  });

  it("dispatches typed updates for text, toggle and slider fields", async () => {
    const user = userEvent.setup();
    render(
      <EditorProvider>
        <FormRenderer schema={schemaFor("header")} />
        <FormRenderer schema={schemaFor("featuredProducts")} />
        <DraftProbe />
      </EditorProvider>,
    );

    await user.click(
      screen.getByRole("switch", { name: "Show announcement bar" }),
    );
    expect(draft().header.showAnnouncement).toBe(false);
    // The announcement text field is hidden when the bar is off (visibleWhen).
    expect(
      screen.queryByRole("textbox", { name: "Announcement text" }),
    ).toBeNull();

    const slider = screen.getByRole("slider", { name: "Products to show" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(draft().featuredProducts.productCount).toBe(5);
    expect(screen.getByText(/4 of 5 selected/)).toBeInTheDocument();
  });

  it("keeps the last valid URL when the input is invalid", async () => {
    const user = userEvent.setup();
    render(
      <EditorProvider>
        <FormRenderer schema={schemaFor("hero")} />
        <DraftProbe />
      </EditorProvider>,
    );
    const input = screen.getByRole("textbox", { name: "Button link" });
    await user.clear(input);
    await user.type(input, "nope");
    expect(screen.getByRole("alert")).toHaveTextContent(/full URL/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(draft().hero.buttonUrl).toBe("/shop");

    await user.clear(input);
    await user.type(input, "/sale");
    expect(draft().hero.buttonUrl).toBe("/sale");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("adds and removes list items", async () => {
    const user = userEvent.setup();
    render(
      <EditorProvider>
        <FormRenderer schema={schemaFor("header")} />
        <DraftProbe />
      </EditorProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Add link" }));
    expect(draft().header.navItems).toHaveLength(6);
    expect(
      screen.getByRole("button", { name: /Maximum 6 links/ }),
    ).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Remove link Shop" }));
    expect(
      draft().header.navItems.map((i: { label: string }) => i.label),
    ).not.toContain("Shop");
  });
});
