"use client";

import {
  Check,
  ExternalLink,
  Monitor,
  Redo2,
  Save,
  Smartphone,
  Undo2,
} from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useEditorStatus,
  useEditorUi,
  useThemeActions,
} from "@/hooks/use-theme";
import { useRelativeTime } from "@/hooks/use-relative-time";
import { notifySaved } from "@/lib/notify";
import type { Device } from "@/state/editor-reducer";
import { DiscardDialog } from "./discard-dialog";
import { MoreMenu } from "./more-menu";

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="ml-1.5 rounded bg-background/20 px-1 font-sans text-[10px]">
      {children}
    </kbd>
  );
}

function IconAction({
  label,
  shortcut,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* Wrapper keeps the tooltip working while the button is disabled. */}
        <span className="inline-flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-keyshortcuts={shortcut.replace("Ctrl", "Control")}
            disabled={disabled}
            onClick={onClick}
          >
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {label}
        <Kbd>{shortcut}</Kbd>
      </TooltipContent>
    </Tooltip>
  );
}

export function Toolbar() {
  const { canUndo, canRedo, isDirty, lastSavedAt, hydrated } =
    useEditorStatus();
  const { device } = useEditorUi();
  const { undo, redo, save, setDevice } = useThemeActions();
  const savedAgo = useRelativeTime(lastSavedAt);

  function handleSave() {
    save();
    notifySaved();
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 lg:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
          aria-hidden
        >
          Q
        </span>
        <div className="hidden min-w-0 flex-col leading-tight sm:flex">
          <span className="truncate text-sm font-semibold">
            Theme Customizer
          </span>
          <span className="truncate text-xs text-muted-foreground">
            QubeGrid storefront
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1 md:ml-0 md:flex-1 md:justify-center">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={device}
          onValueChange={(next) => next && setDevice(next as Device)}
          aria-label="Preview device"
        >
          <ToggleGroupItem
            value="desktop"
            aria-label="Desktop preview"
            className="px-2.5 data-[state=on]:bg-foreground data-[state=on]:text-background"
          >
            <Monitor aria-hidden />
            <span className="hidden xl:inline">Desktop</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="mobile"
            aria-label="Mobile preview"
            className="px-2.5 data-[state=on]:bg-foreground data-[state=on]:text-background"
          >
            <Smartphone aria-hidden />
            <span className="hidden xl:inline">Mobile</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex items-center gap-1">
        <IconAction
          label="Undo"
          shortcut="Ctrl+Z"
          disabled={!canUndo}
          onClick={undo}
        >
          <Undo2 aria-hidden />
        </IconAction>
        <IconAction
          label="Redo"
          shortcut="Ctrl+Shift+Z"
          disabled={!canRedo}
          onClick={redo}
        >
          <Redo2 aria-hidden />
        </IconAction>

        <div
          className="mx-1 hidden items-center md:flex"
          role="status"
          aria-live="polite"
        >
          {!hydrated ? null : isDirty ? (
            <Badge variant="secondary" className="gap-1.5">
              <span
                className="size-1.5 rounded-full bg-amber-500"
                aria-hidden
              />
              Unsaved changes
            </Badge>
          ) : (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Check className="size-3.5" aria-hidden />
              {savedAgo ? `Saved ${savedAgo}` : "All changes saved"}
            </span>
          )}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="sm" asChild>
              <a href="/store" target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden />
                <span className="hidden sm:inline">View store</span>
                <span className="sr-only sm:hidden">View store</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Opens the last saved version of your store
          </TooltipContent>
        </Tooltip>
        <DiscardDialog disabled={!isDirty} />
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!isDirty}
          aria-keyshortcuts="Control+S"
        >
          <Save aria-hidden />
          Save
        </Button>
        <MoreMenu />
      </div>
    </header>
  );
}
