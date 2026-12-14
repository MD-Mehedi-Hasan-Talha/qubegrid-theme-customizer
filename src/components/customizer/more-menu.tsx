"use client";

import { Download, EllipsisVertical, RefreshCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_THEME } from "@/config/defaults";
import { useDraftTheme, useThemeActions } from "@/hooks/use-theme";
import {
  parseThemeFile,
  serializeTheme,
  themeFileName,
} from "@/lib/theme-file";

/** Reset to defaults, export the theme as JSON, and import one back. All undoable. */
export function MoreMenu() {
  const theme = useDraftTheme();
  const { replaceTheme, undo } = useThemeActions();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function undoToast(message: string) {
    toast(message, { action: { label: "Undo", onClick: undo } });
  }

  function exportTheme() {
    const blob = new Blob([serializeTheme(theme)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = themeFileName(theme.general.storeName);
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importTheme(file: File | undefined) {
    if (!file) return;
    const result = parseThemeFile(await file.text());
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    replaceTheme(result.theme);
    undoToast(`Imported ${file.name}`);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="More actions">
            <EllipsisVertical aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onSelect={exportTheme}>
            <Download aria-hidden /> Export theme (JSON)
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
            <Upload aria-hidden /> Import theme…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setConfirmReset(true)}
          >
            <RefreshCcw aria-hidden /> Reset to defaults…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          void importTheme(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Reset the theme to its defaults?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Every section goes back to the starting theme. Your last save is
              kept until you save again, and you can undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                replaceTheme(DEFAULT_THEME);
                undoToast("Theme reset to defaults");
              }}
            >
              Reset theme
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
