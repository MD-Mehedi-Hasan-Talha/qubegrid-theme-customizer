"use client";

/* eslint-disable @next/next/no-img-element -- user-supplied URLs from any host and
   data URLs can't go through next/image without a remotePatterns allow-list. */

import { ImageOff } from "lucide-react";
import { useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src"
> {
  src: string;
  alt: string;
  /** Rendered instead of the image when it is empty or fails to load. */
  fallback?: ReactNode;
}

/** An <img> for user-provided URLs that degrades to a placeholder when the URL is broken. */
export function SafeImage({
  src,
  alt,
  fallback,
  className,
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (!src || failed) {
    return (
      fallback ?? (
        <span
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          className={cn(
            "flex items-center justify-center bg-muted text-muted-foreground",
            className,
          )}
        >
          <ImageOff className="size-1/3 max-h-6 max-w-6" aria-hidden />
        </span>
      )
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={className}
      {...props}
    />
  );
}
