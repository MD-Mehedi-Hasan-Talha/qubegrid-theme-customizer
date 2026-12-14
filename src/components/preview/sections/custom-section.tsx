import { Plus } from "lucide-react";
import { memo, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type {
  Block,
  ButtonBlock as ButtonBlockData,
  CustomSection as CustomSectionData,
} from "@/types/theme";
import {
  ALIGN_ROW,
  ButtonBlock,
  HeadingBlock,
  TextBlock,
} from "../blocks/blocks";

const BACKGROUND: Record<CustomSectionData["background"], string> = {
  none: "bg-white text-neutral-900",
  soft: "bg-store-primary-soft text-neutral-900",
  primary: "bg-store-primary text-store-on-primary",
  secondary: "bg-store-secondary text-store-on-secondary",
};

const SPACING: Record<CustomSectionData["spacing"], string> = {
  sm: "py-8",
  md: "py-12 @2xl:py-16",
  lg: "py-16 @2xl:py-24",
};

type Group =
  | { kind: "block"; block: Exclude<Block, ButtonBlockData> }
  | { kind: "buttons"; buttons: ButtonBlockData[] };

/** Consecutive buttons with the same alignment share one row. */
function groupBlocks(blocks: readonly Block[]): Group[] {
  const groups: Group[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (block.type !== "button") {
      groups.push({ kind: "block", block });
    } else if (
      last?.kind === "buttons" &&
      last.buttons[0]?.align === block.align
    ) {
      last.buttons.push(block);
    } else {
      groups.push({ kind: "buttons", buttons: [block] });
    }
  }
  return groups;
}

export const CustomSection = memo(function CustomSection({
  section,
  editor,
}: {
  section: CustomSectionData;
  /** In the editor an empty section shows a placeholder; on the public site it collapses. */
  editor: boolean;
}) {
  const { background, spacing, width, blocks } = section;
  if (blocks.length === 0 && !editor) return null;

  let content: ReactNode;
  if (blocks.length === 0) {
    content = (
      <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-current/30 px-6 py-10 text-center text-sm opacity-70">
        <Plus className="size-5" aria-hidden />
        Add a block to this section
      </div>
    );
  } else {
    content = groupBlocks(blocks).map((group) =>
      group.kind === "buttons" ? (
        <div
          key={group.buttons[0]!.id}
          className={cn(
            "flex flex-wrap gap-3",
            ALIGN_ROW[group.buttons[0]!.align],
          )}
        >
          {group.buttons.map((button) => (
            <ButtonBlock
              key={button.id}
              block={button}
              background={background}
            />
          ))}
        </div>
      ) : group.block.type === "heading" ? (
        <HeadingBlock key={group.block.id} block={group.block} />
      ) : (
        <TextBlock key={group.block.id} block={group.block} />
      ),
    );
  }

  return (
    <section className={cn(BACKGROUND[background], SPACING[spacing])}>
      <div
        className={cn(
          "mx-auto flex flex-col gap-5 px-4 @2xl:px-8",
          width === "narrow" ? "max-w-[680px]" : "max-w-6xl",
        )}
      >
        {content}
      </div>
    </section>
  );
});
