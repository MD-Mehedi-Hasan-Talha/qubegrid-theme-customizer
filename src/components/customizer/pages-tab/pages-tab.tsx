"use client";

import { ExternalLink } from "lucide-react";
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
import {
  useDraftTheme,
  useSelection,
  useThemeActions,
} from "@/hooks/use-theme";
import { useValidatedText } from "@/hooks/use-validated-text";
import { PageTitleSchema } from "@/lib/schemas";
import { publicStoreHref } from "@/lib/store-routes";
import type { PageConfig, PageId } from "@/types/theme";
import { SectionEditor, isEditableSection } from "./section-editor";
import { SectionList } from "./section-list";

/** The Pages tab: page (level 1) → section (level 2) → block (level 3). */
export function PagesTab() {
  const theme = useDraftTheme();
  const selection = useSelection();
  const page = theme.pages[selection.pageId];
  const section = page.sections.find((s) => s.id === selection.sectionId);

  return section && isEditableSection(section) ? (
    <SectionEditor page={page} section={section} />
  ) : (
    <PageOverview page={page} />
  );
}

function PageOverview({ page }: { page: PageConfig }) {
  const theme = useDraftTheme();
  const actions = useThemeActions();
  const pageId = page.id;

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
        <PageTitleField
          key={pageId}
          value={page.title}
          onCommit={(title) => actions.updatePage(pageId, { title })}
        />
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
      </section>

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

/** Required page title: an empty value shows an error and keeps the last valid title. */
function PageTitleField({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (title: string) => void;
}) {
  const { text, error, onTextChange } = useValidatedText(
    value,
    (next) => {
      const result = PageTitleSchema.safeParse(next);
      return result.success ? null : (result.error.issues[0]?.message ?? null);
    },
    onCommit,
  );
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="page-title">Page title</Label>
      <Input
        id="page-title"
        value={text}
        maxLength={40}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "page-title-error" : "page-title-help"}
        onChange={(event) => onTextChange(event.target.value)}
      />
      {error ? (
        <p
          id="page-title-error"
          className="text-xs text-destructive"
          role="alert"
        >
          {error}
        </p>
      ) : (
        <p id="page-title-help" className="text-xs text-muted-foreground">
          Shown in the browser tab and the page switcher. The nav label (Header
          tab) and the banner title are edited separately.
        </p>
      )}
    </div>
  );
}
