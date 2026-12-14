"use client";

import {
  ChevronDown,
  Copy,
  EllipsisVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { useCallback } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BLOCK_REGISTRY,
  BLOCK_TYPES,
  blockSummary,
  type BlockDefinition,
} from "@/config/block-registry";
import { MAX_BLOCKS } from "@/config/limits";
import { useSelection, useThemeActions } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import type { BlockPatch } from "@/state/page-reducer";
import type { Block, BlockType, CustomSection, PageId } from "@/types/theme";
import {
  FieldList,
  type FieldChangeHandler,
} from "../form-renderer/form-renderer";
import { SortableList } from "../sortable-list";

/**
 * Level 3: a custom section's blocks. Rows drag to reorder; a row expands inline to
 * show the block's form from the registry, one block at a time.
 */
export function BlockList({
  pageId,
  section,
}: {
  pageId: PageId;
  section: CustomSection;
}) {
  const actions = useThemeActions();
  const { blockId: openId } = useSelection();
  const full = section.blocks.length >= MAX_BLOCKS;
  const selectBlock = (blockId?: string) =>
    actions.select({ pageId, sectionId: section.id, blockId });

  function remove(block: Block) {
    actions.removeBlock(pageId, section.id, block.id);
    toast(`${BLOCK_REGISTRY[block.type].label} block deleted`, {
      action: { label: "Undo", onClick: actions.undo },
    });
  }

  return (
    <section
      aria-labelledby={`blocks-${section.id}`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-baseline justify-between">
        <h3 id={`blocks-${section.id}`} className="text-sm font-medium">
          Blocks
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {section.blocks.length}/{MAX_BLOCKS}
        </span>
      </div>

      {section.blocks.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          No blocks yet. Add a heading, text or button.
        </p>
      ) : (
        <SortableList
          items={section.blocks}
          getItemLabel={(block) => BLOCK_REGISTRY[block.type].label}
          onMove={(from, to) => actions.moveBlock(pageId, section.id, from, to)}
          renderItem={(block, handle) => {
            const { label, icon: Icon } = BLOCK_REGISTRY[block.type];
            const open = openId === block.id;
            const summary = blockSummary(block);
            const panelId = `block-panel-${block.id}`;
            return (
              <div
                className={cn(
                  "rounded-lg border bg-card",
                  open && "ring-2 ring-ring/40",
                )}
              >
                <div className="flex items-center gap-1 p-1.5">
                  {handle}
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => selectBlock(open ? undefined : block.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-muted"
                  >
                    <Icon
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span className="truncate text-sm">
                      {label}
                      {summary && (
                        <span className="text-muted-foreground">
                          {" "}
                          · {summary}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={cn(
                        "ml-auto size-4 shrink-0 text-muted-foreground transition-transform",
                        open && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for ${label} block`}
                      >
                        <EllipsisVertical aria-hidden />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem
                        disabled={full}
                        onSelect={() =>
                          selectBlock(
                            actions.duplicateBlock(
                              pageId,
                              section.id,
                              block.id,
                            ),
                          )
                        }
                      >
                        <Copy aria-hidden /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => remove(block)}
                      >
                        <Trash2 aria-hidden /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {open && (
                  <div id={panelId} className="border-t p-3">
                    <BlockForm
                      pageId={pageId}
                      sectionId={section.id}
                      block={block}
                    />
                  </div>
                )}
              </div>
            );
          }}
        />
      )}

      <AddBlockMenu
        disabled={full}
        onAdd={(type) =>
          selectBlock(actions.addBlock(pageId, section.id, type))
        }
      />
    </section>
  );
}

function BlockForm({
  pageId,
  sectionId,
  block,
}: {
  pageId: PageId;
  sectionId: string;
  block: Block;
}) {
  const { updateBlock } = useThemeActions();
  const blockId = block.id;
  const onFieldChange = useCallback<FieldChangeHandler>(
    (key, value) =>
      updateBlock(pageId, sectionId, blockId, { [key]: value } as BlockPatch),
    [pageId, sectionId, blockId, updateBlock],
  );
  // The registry entry matches the block's own type, so its fields fit its values.
  const definition = BLOCK_REGISTRY[block.type] as BlockDefinition<BlockType>;
  return (
    <FieldList
      fields={definition.fields as never}
      values={block}
      onFieldChange={onFieldChange}
      idPrefix={`block-${blockId}`}
    />
  );
}

function AddBlockMenu({
  disabled,
  onAdd,
}: {
  disabled: boolean;
  onAdd: (type: BlockType) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className="self-start"
        >
          <Plus aria-hidden />
          {disabled ? `Limit of ${MAX_BLOCKS} blocks reached` : "Add block"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {BLOCK_TYPES.map((type) => {
          const { label, icon: Icon } = BLOCK_REGISTRY[type];
          return (
            <DropdownMenuItem key={type} onSelect={() => onAdd(type)}>
              <Icon aria-hidden /> {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
