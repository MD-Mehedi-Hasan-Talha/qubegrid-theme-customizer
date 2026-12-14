import { memo } from "react";
import { cn } from "@/lib/utils";
import type {
  Align,
  ButtonBlock as ButtonBlockData,
  CustomSection,
  HeadingBlock as HeadingBlockData,
  TextBlock as TextBlockData,
} from "@/types/theme";
import { StoreLink } from "../store-navigation";

export const ALIGN_TEXT: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export const ALIGN_ROW: Record<Align, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

export const HeadingBlock = memo(function HeadingBlock({
  block,
}: {
  block: HeadingBlockData;
}) {
  const Tag = block.level;
  return (
    <Tag
      className={cn(
        "font-bold wrap-anywhere",
        block.level === "h2"
          ? "text-2xl @2xl:text-4xl"
          : "text-xl @2xl:text-2xl",
        ALIGN_TEXT[block.align],
        !block.text.trim() && "italic opacity-50",
      )}
    >
      {block.text.trim() || "Empty heading"}
    </Tag>
  );
});

const TEXT_SIZE: Record<TextBlockData["size"], string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg @2xl:text-xl",
};

/** Plain text only: line breaks are kept with CSS, and nothing is parsed as HTML. */
export const TextBlock = memo(function TextBlock({
  block,
}: {
  block: TextBlockData;
}) {
  if (!block.text.trim()) return null;
  return (
    <p
      className={cn(
        "leading-relaxed wrap-anywhere whitespace-pre-line",
        TEXT_SIZE[block.size],
        ALIGN_TEXT[block.align],
      )}
    >
      {block.text}
    </p>
  );
});

/**
 * A store button. On a section that is already filled with the same colour, the
 * primary/secondary styles invert so the button never disappears into the background.
 */
export const ButtonBlock = memo(function ButtonBlock({
  block,
  background,
}: {
  block: ButtonBlockData;
  background: CustomSection["background"];
}) {
  const style =
    block.variant === "outline"
      ? "border-2 border-current bg-transparent"
      : block.variant === "primary"
        ? background === "primary"
          ? "bg-store-on-primary text-store-primary-ink"
          : "bg-store-primary text-store-on-primary"
        : background === "secondary"
          ? "bg-store-on-secondary text-store-secondary"
          : "bg-store-secondary text-store-on-secondary";

  return (
    <StoreLink
      href={block.href || "#"}
      className={cn(
        "inline-flex max-w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition hover:brightness-110",
        style,
      )}
    >
      <span className="truncate">{block.label.trim() || "Button"}</span>
    </StoreLink>
  );
});
