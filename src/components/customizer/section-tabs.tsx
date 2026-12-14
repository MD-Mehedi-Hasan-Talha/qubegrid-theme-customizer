"use client";

import { EyeOff, Files } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SECTION_SCHEMAS } from "@/config/section-schemas";
import {
  useEditorUi,
  useThemeActions,
  useThemeSection,
} from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import type { TabId } from "@/state/editor-reducer";
import { FormRenderer } from "./form-renderer/form-renderer";
import type { AnySectionSchema } from "./form-renderer/types";
import { PagesTab } from "./pages-tab/pages-tab";

const TRIGGER_CLASS =
  // Tabs activate on focus, so the focused tab is always the highlighted one;
  // the extra focus outline (also drawn after a mouse click) is redundant.
  "flex h-auto flex-col gap-1 px-0.5 py-1.5 text-[11px] focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-none";
const CONTENT_CLASS =
  "min-h-0 flex-1 overflow-y-auto focus-visible:outline-none";

/**
 * One tab per entry in SECTION_SCHEMAS (the five brief sections, generated from data),
 * plus the Pages tab for store pages and custom sections.
 */
export function SectionTabs() {
  const { activeTab } = useEditorUi();
  const { setTab } = useThemeActions();

  return (
    <Tabs
      value={activeTab}
      onValueChange={(tab) => setTab(tab as TabId)}
      className="flex min-h-0 flex-1 flex-col gap-0"
    >
      <div className="border-b p-3">
        <TabsList className="grid h-auto w-full grid-cols-6 group-data-horizontal/tabs:h-auto">
          {SECTION_SCHEMAS.map((schema) => (
            <TabsTrigger
              key={schema.id}
              value={schema.id}
              className={TRIGGER_CLASS}
            >
              <schema.icon className="size-4" aria-hidden />
              {schema.tabLabel}
            </TabsTrigger>
          ))}
          <TabsTrigger value="pages" className={TRIGGER_CLASS}>
            <Files className="size-4" aria-hidden />
            Pages
          </TabsTrigger>
        </TabsList>
      </div>

      {SECTION_SCHEMAS.map((schema) => (
        <TabsContent
          key={schema.id}
          value={schema.id}
          className={CONTENT_CLASS}
        >
          <SectionPanel schema={schema} />
        </TabsContent>
      ))}
      <TabsContent value="pages" className={CONTENT_CLASS}>
        <PagesTab />
      </TabsContent>
    </Tabs>
  );
}

function SectionPanel({ schema }: { schema: AnySectionSchema }) {
  const Addon = schema.addon;
  return (
    <div className="flex flex-col gap-5 p-4 pb-10">
      <SectionHeader schema={schema} />
      {/* `schema` is a union of SectionSchema<S>; each member renders its own S. */}
      <FormRenderer
        schema={schema as Parameters<typeof FormRenderer>[0]["schema"]}
      />
      {Addon && <Addon />}
    </div>
  );
}

function SectionHeader({ schema }: { schema: AnySectionSchema }) {
  const values = useThemeSection(schema.id) as unknown as Record<
    string,
    unknown
  >;
  const { updateField } = useThemeActions();
  const toggleKey = schema.toggleKey as string | undefined;
  const enabled = toggleKey ? values[toggleKey] === true : true;
  const switchId = `section-${schema.id}-enabled`;

  return (
    <header className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{schema.label}</h2>
          <p className="text-xs text-muted-foreground">{schema.description}</p>
        </div>
        {toggleKey && (
          <div className="flex items-center gap-2 pt-0.5">
            <label htmlFor={switchId} className="text-xs text-muted-foreground">
              {enabled ? "Visible" : "Hidden"}
            </label>
            <Switch
              id={switchId}
              checked={enabled}
              aria-label={`Show ${schema.label.toLowerCase()} section`}
              onCheckedChange={(checked) =>
                updateField(schema.id, toggleKey as never, checked as never)
              }
            />
          </div>
        )}
      </div>
      <p
        className={cn(
          "items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground",
          enabled ? "hidden" : "flex",
        )}
        role="status"
      >
        <EyeOff className="size-3.5 shrink-0" aria-hidden />
        This section is hidden in the store. You can still edit it.
      </p>
    </header>
  );
}
