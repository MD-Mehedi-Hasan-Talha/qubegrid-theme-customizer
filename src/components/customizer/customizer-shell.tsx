"use client";

import { Eye, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { PreviewFrame } from "@/components/preview/preview-frame";
import { Storefront } from "@/components/preview/storefront";
import { ThemeScope } from "@/components/preview/theme-scope";
import {
  useEditorStatus,
  useEditorUi,
  useThemeSection,
} from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { SectionTabs } from "./section-tabs";
import { Toolbar } from "./toolbar";

type Pane = "edit" | "preview";

/**
 * Two-pane layout: settings on the left, live preview on the right. Below `lg`
 * the panes stack and a segmented control switches between them.
 */
export function CustomizerShell() {
  const [pane, setPane] = useState<Pane>("edit");
  const { hydrated } = useEditorStatus();

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Toolbar />

      <div
        className="flex gap-1 border-b bg-muted/40 p-1.5 lg:hidden"
        role="tablist"
        aria-label="Editor view"
      >
        {(
          [
            { id: "edit", label: "Edit", icon: SlidersHorizontal },
            { id: "preview", label: "Preview", icon: Eye },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={pane === id}
            aria-controls={`pane-${id}`}
            onClick={() => setPane(id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium text-muted-foreground",
              pane === id && "bg-background text-foreground shadow-sm",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)]">
        <aside
          id="pane-edit"
          aria-label="Theme settings"
          className={cn(
            "min-h-0 flex-col border-r bg-background lg:flex",
            pane === "edit" ? "flex" : "hidden",
          )}
        >
          {hydrated ? <SectionTabs /> : <PanelSkeleton />}
        </aside>
        <section
          id="pane-preview"
          aria-label="Live preview"
          className={cn(
            "min-h-0 bg-muted lg:block",
            pane === "preview" ? "block" : "hidden",
          )}
        >
          <LivePreview hydrated={hydrated} />
        </section>
      </main>
    </div>
  );
}

function LivePreview({ hydrated }: { hydrated: boolean }) {
  const { device } = useEditorUi();
  const { storeName } = useThemeSection("general");
  return (
    <PreviewFrame device={device} storeName={storeName}>
      {hydrated ? (
        <ThemeScope>
          <Storefront />
        </ThemeScope>
      ) : (
        <PreviewSkeleton />
      )}
    </PreviewFrame>
  );
}

function PanelSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 p-4"
      aria-busy="true"
      aria-label="Loading settings"
    >
      <div className="h-14 animate-pulse rounded-lg bg-muted" />
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-8 animate-pulse rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}

function PreviewSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 p-4"
      aria-busy="true"
      aria-label="Loading preview"
    >
      <div className="h-16 animate-pulse rounded bg-neutral-100" />
      <div className="h-80 animate-pulse rounded bg-neutral-100" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded bg-neutral-100"
          />
        ))}
      </div>
    </div>
  );
}
