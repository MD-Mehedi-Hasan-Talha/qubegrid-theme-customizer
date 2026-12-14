"use client";

import { ChevronDown, ExternalLink } from "lucide-react";
import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAGE_IDS } from "@/config/default-pages";
import { MAX_IMAGE_BYTES } from "@/config/limits";
import {
  useDraftTheme,
  useSelection,
  useThemeActions,
} from "@/hooks/use-theme";
import { publicStoreHref } from "@/lib/store-routes";
import { isAddableSection } from "@/state/page-reducer";
import type {
  CollectionConfig,
  CollectionTemplateSettings,
  PageConfig,
  PageId,
} from "@/types/theme";
import {
  FieldList,
  type FieldChangeHandler,
} from "../form-renderer/form-renderer";
import type { FieldDefFor } from "../form-renderer/types";
import { SectionEditor } from "./section-editor";
import { SectionList } from "./section-list";

/** The Pages tab: page (level 1) → section (level 2) → block (level 3). */
export function PagesTab() {
  const theme = useDraftTheme();
  const selection = useSelection();
  const page = theme.pages[selection.pageId];
  const section = page.sections.find((s) => s.id === selection.sectionId);

  return section && isAddableSection(section) ? (
    <SectionEditor page={page} section={section} />
  ) : (
    <PageOverview page={page} />
  );
}

const COLLECTION_FIELDS: FieldDefFor<CollectionConfig>[] = [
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

/** Template settings as form strings; numbers are converted back on change. */
interface TemplateForm {
  columnsDesktop: string;
  pageSize: string;
  showSort: boolean;
  showCategoryFilter: boolean;
}

const TEMPLATE_FIELDS: FieldDefFor<TemplateForm>[] = [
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

function PageOverview({ page }: { page: PageConfig }) {
  const theme = useDraftTheme();
  const actions = useThemeActions();
  const { updateCollection, updateCollectionTemplate } = actions;
  const pageId = page.id;

  const onCollectionChange = useCallback<FieldChangeHandler>(
    (key, value) => updateCollection(pageId, { [key]: value }),
    [pageId, updateCollection],
  );

  const template = theme.collectionTemplate;
  const templateForm: TemplateForm = {
    columnsDesktop: String(template.columnsDesktop),
    pageSize: String(template.pageSize),
    showSort: template.showSort,
    showCategoryFilter: template.showCategoryFilter,
  };
  const onTemplateChange = useCallback<FieldChangeHandler>(
    (key, value) => {
      const numeric = key === "columnsDesktop" || key === "pageSize";
      updateCollectionTemplate({
        [key]: numeric ? Number(value) : value,
      } as Partial<CollectionTemplateSettings>);
    },
    [updateCollectionTemplate],
  );

  return (
    <div className="flex flex-col gap-5 p-4 pb-10">
      <header>
        <h2 className="text-base font-semibold">Pages</h2>
        <p className="text-xs text-muted-foreground">
          Every store page and its sections. Nav links in the preview open these
          pages too.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <Label htmlFor="pages-page-select">Page</Label>
        <Select
          value={pageId}
          onValueChange={(next) => actions.select({ pageId: next as PageId })}
        >
          <SelectTrigger id="pages-page-select" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_IDS.map((id) => (
              <SelectItem key={id} value={id}>
                {theme.pages[id].title || id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <section
        aria-labelledby="page-settings-heading"
        className="flex flex-col gap-4 rounded-lg border p-3"
      >
        <h3 id="page-settings-heading" className="text-sm font-medium">
          Page settings
        </h3>
        <div className="flex flex-col gap-2">
          <Label htmlFor="page-title">Page title</Label>
          <Input
            id="page-title"
            value={page.title}
            maxLength={40}
            onChange={(event) =>
              actions.updatePage(pageId, { title: event.target.value })
            }
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Path</span>
          <a
            href={publicStoreHref(page.path)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:underline"
          >
            {page.path}
            <ExternalLink className="size-3" aria-hidden />
            <span className="sr-only">
              (opens the saved store in a new tab)
            </span>
          </a>
        </div>
        {page.collection && (
          <FieldList
            fields={COLLECTION_FIELDS}
            values={page.collection}
            onFieldChange={onCollectionChange}
            idPrefix={`collection-${pageId}`}
          />
        )}
      </section>

      {page.template === "collection" && (
        <details className="group rounded-lg border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-sm font-medium">
                Collection template
              </span>
              <span className="block text-xs text-muted-foreground">
                Applies to all collection pages
              </span>
            </span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="border-t p-3">
            <FieldList
              fields={TEMPLATE_FIELDS}
              values={templateForm}
              onFieldChange={onTemplateChange}
              idPrefix="collection-template"
            />
          </div>
        </details>
      )}

      <section
        aria-labelledby="page-sections-heading"
        className="flex flex-col gap-3"
      >
        <div>
          <h3 id="page-sections-heading" className="text-sm font-medium">
            Sections
          </h3>
          <p className="text-xs text-muted-foreground">
            Drag to reorder. Open a section to edit it.
          </p>
        </div>
        <SectionList pageId={pageId} />
      </section>
    </div>
  );
}
