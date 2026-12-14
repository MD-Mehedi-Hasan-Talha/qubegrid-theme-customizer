"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SortableListProps<T extends { id: string }> {
  items: readonly T[];
  onMove: (from: number, to: number) => void;
  /** `handle` is the ready-made drag grip; place it anywhere in the row. */
  renderItem: (item: T, handle: ReactNode, index: number) => ReactNode;
  /** Extra classes for the drag grip, e.g. to align it with a label row. */
  handleClassName?: string;
  /** Items that cannot be dragged (rendered in place, e.g. pinned sections). */
  isLocked?: (item: T) => boolean;
  className?: string;
  /** Used in screen-reader announcements, e.g. "Hero". */
  getItemLabel?: (item: T) => string;
}

/**
 * Vertical drag-and-drop list with keyboard support (Space to lift, arrows to move,
 * Space to drop). Reused for section order, nav items, social links and products.
 */
export function SortableList<T extends { id: string }>({
  items,
  onMove,
  renderItem,
  isLocked,
  className,
  handleClassName,
  getItemLabel = (item) => item.id,
}: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => item.id === active.id);
    const to = items.findIndex((item) => item.id === over.id);
    if (from === -1 || to === -1) return;
    const target = items[to];
    if (target && isLocked?.(target)) return;
    onMove(from, to);
  }

  const labelFor = (id: string | number) => {
    const item = items.find((candidate) => candidate.id === id);
    return item ? getItemLabel(item) : String(id);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `Picked up ${labelFor(active.id)}.`,
          onDragOver: ({ active, over }) =>
            over
              ? `${labelFor(active.id)} moved to position ${items.findIndex((i) => i.id === over.id) + 1} of ${items.length}.`
              : `${labelFor(active.id)} is no longer over the list.`,
          onDragEnd: ({ active, over }) =>
            over
              ? `${labelFor(active.id)} dropped at position ${items.findIndex((i) => i.id === over.id) + 1} of ${items.length}.`
              : `${labelFor(active.id)} dropped.`,
          onDragCancel: ({ active }) =>
            `Moving ${labelFor(active.id)} was cancelled.`,
        },
      }}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className={cn("flex flex-col gap-2", className)}>
          {items.map((item, index) => (
            <SortableRow
              key={item.id}
              id={item.id}
              disabled={isLocked?.(item) ?? false}
              label={getItemLabel(item)}
              handleClassName={handleClassName}
            >
              {(handle) => renderItem(item, handle, index)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow({
  id,
  disabled,
  label,
  handleClassName,
  children,
}: {
  id: string;
  disabled: boolean;
  label: string;
  handleClassName?: string;
  children: (handle: ReactNode) => ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  // The grip is the only drag activator, so inputs inside the row stay usable.
  // Keyboard users focus it and press Space, then the arrow keys.
  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Reorder ${label}`}
      className={cn(
        "flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing",
        handleClassName,
      )}
    >
      <GripVertical className="size-4" aria-hidden />
    </button>
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("relative", isDragging && "z-10 opacity-90 shadow-lg")}
    >
      {children(handle)}
    </li>
  );
}
