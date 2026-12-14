"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Copy,
  EllipsisVertical,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { MAX_ADDABLE_SECTIONS } from "@/config/limits";
import {
  ADDABLE_SECTIONS,
  SECTION_META,
  sectionSummary,
} from "@/config/section-registry";
import { useDraftTheme, useThemeActions } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { countAddableSections } from "@/state/page-reducer";
import type { PageId, PageSection, ThemeSettings } from "@/types/theme";
import { SortableList } from "../sortable-list";

function isVisible(theme: ThemeSettings, section: PageSection) {
  if (section.type === "hero") return theme.hero.enabled;
  if (section.type === "featuredProducts")
    return theme.featuredProducts.enabled;
  return section.enabled;
}

/**
 * A page's sections in order: drag to reorder, switch to hide, "…" for more. The same
 * component is the General tab's "Page layout" (Home) and the Pages tab's list.
 */
export function SectionList({
  pageId,
  showPinned = false,
}: {
  pageId: PageId;
  /** Show the fixed header and footer rows around the list (General tab). */
  showPinned?: boolean;
}) {
  const theme = useDraftTheme();
  const actions = useThemeActions();
  const page = theme.pages[pageId];
  const sections = page.sections;
  const canAdd = countAddableSections(page) < MAX_ADDABLE_SECTIONS;

  /** Hero and Featured have their own tabs; other sections open in the Pages tab. */
  function open(section: PageSection) {
    if (section.type === "hero" || section.type === "featuredProducts") {
      actions.setTab(section.type);
      return;
    }
    actions.setTab("pages");
    actions.select(
      SECTION_META[section.type].removable
        ? { pageId, sectionId: section.id }
        : { pageId },
    );
  }

  function remove(section: PageSection) {
    actions.removeSection(pageId, section.id);
    toast(`${SECTION_META[section.type].label} deleted`, {
      action: { label: "Undo", onClick: actions.undo },
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {showPinned && (
        <PinnedRow label="Header" onOpen={() => actions.setTab("header")} />
      )}

      <SortableList
        items={sections}
        getItemLabel={(section) => SECTION_META[section.type].label}
        onMove={(from, to) => actions.moveSection(pageId, from, to)}
        renderItem={(section, handle, index) => {
          const meta = SECTION_META[section.type];
          const visible = isVisible(theme, section);
          const summary = sectionSummary(section);
          const Icon = meta.icon;
          return (
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-lg border bg-card p-1.5",
                !visible && "border-dashed",
              )}
            >
              {handle}
              <button
                type="button"
                onClick={() => open(section)}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-muted"
              >
                <Icon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                <span className="flex min-w-0 flex-col">
                  <span
                    className={cn(
                      "truncate text-sm",
                      !visible && "text-muted-foreground",
                    )}
                  >
                    {meta.label}
                  </span>
                  {summary && (
                    <span className="truncate text-xs text-muted-foreground">
                      {summary}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="ml-auto size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              </button>
              <Switch
                size="sm"
                checked={visible}
                onCheckedChange={() =>
                  actions.toggleSection(pageId, section.id)
                }
                aria-label={`Show ${meta.label}`}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`More actions for ${meta.label}`}
                  >
                    <EllipsisVertical aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    disabled={index === 0}
                    onSelect={() =>
                      actions.moveSection(pageId, index, index - 1)
                    }
                  >
                    <ArrowUp aria-hidden /> Move up
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={index === sections.length - 1}
                    onSelect={() =>
                      actions.moveSection(pageId, index, index + 1)
                    }
                  >
                    <ArrowDown aria-hidden /> Move down
                  </DropdownMenuItem>
                  {meta.removable && (
                    <>
                      <DropdownMenuItem
                        disabled={!canAdd}
                        onSelect={() =>
                          actions.duplicateSection(pageId, section.id)
                        }
                      >
                        <Copy aria-hidden /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => remove(section)}
                      >
                        <Trash2 aria-hidden /> Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        }}
      />

      {showPinned && (
        <PinnedRow label="Footer" onOpen={() => actions.setTab("footer")} />
      )}
      <AddSectionMenu pageId={pageId} />
    </div>
  );
}

/** "Add section": Custom content, FAQ or Contact, up to the per-page limit. */
export function AddSectionMenu({ pageId }: { pageId: PageId }) {
  const theme = useDraftTheme();
  const actions = useThemeActions();
  const full =
    countAddableSections(theme.pages[pageId]) >= MAX_ADDABLE_SECTIONS;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={full}
          className="self-start"
        >
          <Plus aria-hidden />
          {full
            ? `Limit of ${MAX_ADDABLE_SECTIONS} sections reached`
            : "Add section"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Add a section</DropdownMenuLabel>
        {ADDABLE_SECTIONS.map(({ type, description }) => {
          const { label, icon: Icon } = SECTION_META[type];
          return (
            <DropdownMenuItem
              key={type}
              onSelect={() => {
                const sectionId = actions.addSection(pageId, type);
                actions.setTab("pages");
                actions.select({ pageId, sectionId });
              }}
              className="items-start"
            >
              <Icon className="mt-0.5" aria-hidden />
              <span className="flex flex-col">
                <span>{label}</span>
                <span className="text-xs text-muted-foreground">
                  {description}
                </span>
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PinnedRow({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-1.5 pr-3 text-muted-foreground">
      <span className="flex size-7 items-center justify-center" aria-hidden>
        <Lock className="size-3.5" />
      </span>
      <button
        type="button"
        onClick={onOpen}
        className="flex-1 text-left text-sm hover:underline"
      >
        {label}
      </button>
      <span className="text-xs">Pinned</span>
    </div>
  );
}
