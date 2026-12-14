"use client";

import { ImageUp, Link2, Trash2 } from "lucide-react";
import { memo, useId, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SafeImage } from "@/components/preview/safe-image";
import { IMAGE_RULES } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { FieldProps } from "../types";
import { FieldShell } from "../field-shell";
import { UrlInput } from "./url-field";

type Mode = "url" | "upload";

const isDataUrl = (value: string) => value.startsWith("data:");

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

/** Reads a file as a data URL, which (unlike an object URL) survives a reload. */
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export const ImageField = memo(function ImageField({
  id,
  def,
  value,
  hint,
  onFieldChange,
}: FieldProps<"image">) {
  const [mode, setMode] = useState<Mode>(isDataUrl(value) ? "upload" : "url");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadHelpId = useId();

  async function acceptFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(
        "That file isn't an image. Choose a PNG, JPG, WebP, GIF or SVG.",
      );
      return;
    }
    if (file.size > def.maxBytes) {
      toast.error(
        `Image is too large (${formatBytes(file.size)}). The limit is ${formatBytes(def.maxBytes)}.`,
      );
      return;
    }
    try {
      onFieldChange(def.key, await readAsDataUrl(file));
    } catch {
      toast.error("The image couldn't be read. Try another file.");
    }
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    void acceptFile(event.dataTransfer.files[0]);
  }

  return (
    <FieldShell
      id={id}
      label={def.label}
      description={def.description}
      hint={hint}
      aside={
        <ToggleGroup
          type="single"
          size="sm"
          variant="outline"
          value={mode}
          onValueChange={(next) => next && setMode(next as Mode)}
          aria-label={`${def.label} source`}
        >
          <ToggleGroupItem value="url" aria-label="Image link" className="px-2">
            <Link2 aria-hidden /> Link
          </ToggleGroupItem>
          <ToggleGroupItem
            value="upload"
            aria-label="Upload image"
            className="px-2"
          >
            <ImageUp aria-hidden /> Upload
          </ToggleGroupItem>
        </ToggleGroup>
      }
    >
      {value && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-2">
          <SafeImage
            src={value}
            alt=""
            className="size-14 shrink-0 rounded-md border bg-muted object-cover"
          />
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            {isDataUrl(value) ? "Uploaded image" : value}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onFieldChange(def.key, "")}
            aria-label={`Remove ${def.label.toLowerCase()}`}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      )}

      {mode === "url" ? (
        <UrlInput
          id={id}
          value={isDataUrl(value) ? "" : value}
          rules={IMAGE_RULES}
          placeholder={def.placeholder}
          onCommit={(next) => onFieldChange(def.key, next.trim())}
        />
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-5 text-center transition-colors",
            dragging && "border-primary bg-muted",
          )}
        >
          <ImageUp className="size-5 text-muted-foreground" aria-hidden />
          <p id={uploadHelpId} className="text-xs text-muted-foreground">
            Drop an image here, or choose a file. Max{" "}
            {formatBytes(def.maxBytes)}.
          </p>
          <Button
            id={id}
            type="button"
            variant="outline"
            size="sm"
            aria-describedby={uploadHelpId}
            onClick={() => fileInput.current?.click()}
          >
            Choose image
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(event) => {
              void acceptFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      )}
    </FieldShell>
  );
});
