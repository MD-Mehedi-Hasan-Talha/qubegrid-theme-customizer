"use client";

import { ArrowLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useCallback } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MAX_FAQ_ITEMS } from "@/config/limits";
import {
  CONTACT_SECTION_FIELDS,
  CUSTOM_SECTION_FIELDS,
  FAQ_SECTION_FIELDS,
  SECTION_META,
} from "@/config/section-registry";
import { useThemeActions } from "@/hooks/use-theme";
import type { SectionPatch } from "@/state/page-reducer";
import type {
  FaqItem,
  FaqSection,
  HeroSectionRef,
  FeaturedSectionRef,
  PageConfig,
  PageSection,
} from "@/types/theme";
import {
  FieldList,
  type FieldChangeHandler,
} from "../form-renderer/form-renderer";
import type { FieldDefFor } from "../form-renderer/types";
import { SortableList } from "../sortable-list";
import { BlockList } from "./block-list";
import {
  CollectionBannerSettings,
  ProductGridSettings,
} from "./collection-section-settings";

/** Sections edited in the Pages tab; Hero and Featured have their own tabs. */
export type EditableSection = Exclude<
  PageSection,
  HeroSectionRef | FeaturedSectionRef
>;

export function isEditableSection(
  section: PageSection,
): section is EditableSection {
  return section.type !== "hero" && section.type !== "featuredProducts";
}

/** Level 2: one section's settings (and its blocks or FAQ items). */
export function SectionEditor({
  page,
  section,
}: {
  page: PageConfig;
  section: EditableSection;
}) {
  const actions = useThemeActions();
  const { updateSection } = actions;
  const meta = SECTION_META[section.type];
  const back = () => actions.select({ pageId: page.id });

  const onFieldChange = useCallback<FieldChangeHandler>(
    (key, value) =>
      updateSection(page.id, section.id, { [key]: value } as SectionPatch),
    [page.id, section.id, updateSection],
  );

  function remove() {
    actions.removeSection(page.id, section.id);
    back();
    toast(`${meta.label} deleted`, {
      action: { label: "Undo", onClick: actions.undo },
    });
  }

  const idPrefix = `section-${section.id}`;

  return (
    <div className="flex flex-col gap-5 p-4 pb-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs">
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={back}
          aria-label={`Back to ${page.title}`}
        >
          <ArrowLeft aria-hidden />
        </Button>
        <ol className="flex min-w-0 items-center gap-1 text-muted-foreground">
          <li>
            <button
              type="button"
              onClick={back}
              className="hover:text-foreground hover:underline"
            >
              Pages
            </button>
          </li>
          <ChevronRight className="size-3 shrink-0" aria-hidden />
          <li>
            <button
              type="button"
              onClick={back}
              className="truncate hover:text-foreground hover:underline"
            >
              {page.title}
            </button>
          </li>
          <ChevronRight className="size-3 shrink-0" aria-hidden />
          <li
            aria-current="page"
            className="truncate font-medium text-foreground"
          >
            {meta.label}
          </li>
        </ol>
      </nav>

      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{meta.label}</h2>
          <p className="text-xs text-muted-foreground">
            On the {page.title} page
            {!meta.removable && " · can be hidden, not deleted"}
          </p>
        </div>
        <div className="flex items-center gap-2 pt-0.5">
          <label
            htmlFor={`${idPrefix}-enabled`}
            className="text-xs text-muted-foreground"
          >
            {section.enabled ? "Visible" : "Hidden"}
          </label>
          <Switch
            id={`${idPrefix}-enabled`}
            checked={section.enabled}
            onCheckedChange={() => actions.toggleSection(page.id, section.id)}
            aria-label={`Show ${meta.label}`}
          />
        </div>
      </header>

      {section.type === "custom" && (
        <>
          <FieldList
            fields={CUSTOM_SECTION_FIELDS}
            values={section}
            onFieldChange={onFieldChange}
            idPrefix={idPrefix}
          />
          <BlockList pageId={page.id} section={section} />
        </>
      )}
      {section.type === "faq" && (
        <>
          <FieldList
            fields={FAQ_SECTION_FIELDS}
            values={section}
            onFieldChange={onFieldChange}
            idPrefix={idPrefix}
          />
          <FaqItemsEditor pageId={page.id} section={section} />
        </>
      )}
      {section.type === "collectionBanner" && (
        <CollectionBannerSettings page={page} />
      )}
      {section.type === "productGrid" && <ProductGridSettings />}
      {section.type === "contact" && (
        <FieldList
          fields={CONTACT_SECTION_FIELDS as FieldDefFor<typeof section>[]}
          values={section}
          onFieldChange={onFieldChange}
          idPrefix={idPrefix}
        />
      )}

      {meta.removable && (
        <div className="border-t pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={remove}
            className="text-red-700 hover:bg-red-50 hover:text-red-800"
          >
            <Trash2 aria-hidden /> Delete section
          </Button>
        </div>
      )}
    </div>
  );
}

/** Questions and answers: add, edit, reorder and delete, up to MAX_FAQ_ITEMS. */
function FaqItemsEditor({
  pageId,
  section,
}: {
  pageId: PageConfig["id"];
  section: FaqSection;
}) {
  const { updateSection } = useThemeActions();
  const { items } = section;
  const full = items.length >= MAX_FAQ_ITEMS;
  const setItems = (next: FaqItem[]) =>
    updateSection(pageId, section.id, { items: next });

  function updateItem(id: string, patch: Partial<Omit<FaqItem, "id">>) {
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 flex w-full items-center justify-between text-sm font-medium">
        Questions
        <span className="text-xs font-normal text-muted-foreground tabular-nums">
          {items.length}/{MAX_FAQ_ITEMS}
        </span>
      </legend>
      <SortableList
        items={items}
        handleClassName="mt-6"
        getItemLabel={(item) => item.question || "question"}
        onMove={(from, to) => {
          const next = items.slice();
          const [moved] = next.splice(from, 1) as [FaqItem];
          next.splice(to, 0, moved);
          setItems(next);
        }}
        renderItem={(item, handle, index) => {
          const id = `faq-${item.id}`;
          return (
            <div className="flex items-start gap-1.5 rounded-lg border bg-card p-2">
              {handle}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor={`${id}-q`}
                    className="text-xs font-normal text-muted-foreground"
                  >
                    Question {index + 1}
                  </Label>
                  <Input
                    id={`${id}-q`}
                    className="h-8"
                    value={item.question}
                    maxLength={120}
                    onChange={(e) =>
                      updateItem(item.id, { question: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor={`${id}-a`}
                    className="text-xs font-normal text-muted-foreground"
                  >
                    Answer
                  </Label>
                  <Textarea
                    id={`${id}-a`}
                    rows={3}
                    className="resize-none"
                    value={item.answer}
                    maxLength={600}
                    onChange={(e) =>
                      updateItem(item.id, { answer: e.target.value })
                    }
                  />
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className="mt-6 text-muted-foreground hover:text-destructive"
                aria-label={`Remove question ${index + 1}`}
                onClick={() => setItems(items.filter((i) => i.id !== item.id))}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          );
        }}
      />
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={full}
        onClick={() =>
          setItems([
            ...items,
            { id: crypto.randomUUID(), question: "New question", answer: "" },
          ])
        }
      >
        <Plus aria-hidden />
        {full ? `Limit of ${MAX_FAQ_ITEMS} questions reached` : "Add question"}
      </Button>
    </fieldset>
  );
}
