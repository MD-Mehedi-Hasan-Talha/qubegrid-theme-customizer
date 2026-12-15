"use client";

import { useCallback } from "react";
import { MAX_IMAGE_BYTES } from "@/config/limits";
import { useDraftTheme, useThemeActions } from "@/hooks/use-theme";
import type {
  CollectionConfig,
  CollectionTemplateSettings,
  PageConfig,
} from "@/types/theme";
import {
  FieldList,
  type FieldChangeHandler,
} from "../form-renderer/form-renderer";
import type { FieldDefFor } from "../form-renderer/types";

const BANNER_FIELDS: FieldDefFor<CollectionConfig>[] = [
  { type: "text", key: "title", label: "Collection title", maxLength: 60 },
  {
    type: "textarea",
    key: "description",
    label: "Description",
    maxLength: 200,
    rows: 2,
  },
  {
    type: "image",
    key: "bannerImageUrl",
    label: "Banner image",
    description:
      "Optional. Without one, the banner uses a soft tint of your primary colour.",
    maxBytes: MAX_IMAGE_BYTES,
    placeholder: "https://example.com/banner.jpg",
  },
];

/** The collection banner shows the page's collection title, description and image. */
export function CollectionBannerSettings({ page }: { page: PageConfig }) {
  const { updateCollection } = useThemeActions();
  const pageId = page.id;
  const onChange = useCallback<FieldChangeHandler>(
    (key, value) => updateCollection(pageId, { [key]: value }),
    [pageId, updateCollection],
  );
  if (!page.collection) return null;

  return (
    <FieldList
      fields={BANNER_FIELDS}
      values={page.collection}
      onFieldChange={onChange}
      idPrefix={`collection-${pageId}`}
    />
  );
}

/** Template settings as form strings; numbers are converted back on change. */
interface GridForm {
  columnsDesktop: string;
  pageSize: string;
  showSort: boolean;
  showCategoryFilter: boolean;
}

const GRID_FIELDS: FieldDefFor<GridForm>[] = [
  {
    type: "segmented",
    key: "columnsDesktop",
    label: "Columns on desktop",
    options: [
      { value: "3", label: "3" },
      { value: "4", label: "4" },
    ],
  },
  {
    type: "segmented",
    key: "pageSize",
    label: "Products per “Load more”",
    options: [
      { value: "8", label: "8" },
      { value: "12", label: "12" },
      { value: "16", label: "16" },
    ],
  },
  { type: "toggle", key: "showSort", label: "Show sort menu" },
  {
    type: "toggle",
    key: "showCategoryFilter",
    label: "Show category filter",
    description: "Only on the Shop page, which lists every category.",
  },
];

/** Product grid settings are shared by every collection page (one template). */
export function ProductGridSettings() {
  const template = useDraftTheme().collectionTemplate;
  const { updateCollectionTemplate } = useThemeActions();
  const values: GridForm = {
    columnsDesktop: String(template.columnsDesktop),
    pageSize: String(template.pageSize),
    showSort: template.showSort,
    showCategoryFilter: template.showCategoryFilter,
  };
  const onChange = useCallback<FieldChangeHandler>(
    (key, value) => {
      const numeric = key === "columnsDesktop" || key === "pageSize";
      updateCollectionTemplate({
        [key]: numeric ? Number(value) : value,
      } as Partial<CollectionTemplateSettings>);
    },
    [updateCollectionTemplate],
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        These settings apply to the product grid on every collection page.
      </p>
      <FieldList
        fields={GRID_FIELDS}
        values={values}
        onFieldChange={onChange}
        idPrefix="collection-template"
      />
    </div>
  );
}
