import { ArrowRight } from "lucide-react";
import { memo } from "react";
import { cn } from "@/lib/utils";
import type { HeroSettings } from "@/types/theme";
import { SafeImage } from "../safe-image";
import { StoreLink } from "../store-navigation";

export const HeroSection = memo(function HeroSection({
  settings,
}: {
  settings: HeroSettings;
}) {
  const { heading, subheading, backgroundImageUrl, buttonText, buttonUrl } =
    settings;
  const solidBackground = (
    <div className="absolute inset-0 bg-gradient-to-br from-store-secondary to-store-primary" />
  );

  return (
    <section className="relative isolate flex min-h-[26rem] items-center overflow-hidden @2xl:min-h-[32rem]">
      {backgroundImageUrl ? (
        <SafeImage
          src={backgroundImageUrl}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover"
          fallback={
            <div className="absolute inset-0 -z-10">{solidBackground}</div>
          }
        />
      ) : (
        <div className="absolute inset-0 -z-10">{solidBackground}</div>
      )}
      {/* Scrim keeps white text readable on any image, bright or dark. */}
      <div
        className="absolute inset-0 -z-10 bg-black/45 @2xl:bg-transparent @2xl:bg-gradient-to-r @2xl:from-black/70 @2xl:via-black/40 @2xl:to-transparent"
        aria-hidden
      />

      <div className="mx-auto w-full max-w-6xl px-6 py-16 @2xl:px-12">
        <div className="flex max-w-xl flex-col items-start gap-5 text-white">
          <h1
            className={cn(
              "line-clamp-4 text-3xl leading-tight font-bold wrap-anywhere @2xl:text-5xl",
              !heading.trim() && "italic opacity-60",
            )}
          >
            {heading.trim() || "Add a heading"}
          </h1>
          {subheading.trim() && (
            <p className="line-clamp-4 text-base wrap-anywhere text-white/85 @2xl:text-lg">
              {subheading}
            </p>
          )}
          {buttonText.trim() && (
            <StoreLink
              href={buttonUrl || "#"}
              className="inline-flex items-center gap-2 rounded-full bg-store-primary px-6 py-3 text-sm font-semibold text-store-on-primary shadow-lg transition hover:brightness-110"
            >
              <span className="max-w-60 truncate">{buttonText}</span>
              <ArrowRight className="size-4" aria-hidden />
            </StoreLink>
          )}
        </div>
      </div>
    </section>
  );
});
