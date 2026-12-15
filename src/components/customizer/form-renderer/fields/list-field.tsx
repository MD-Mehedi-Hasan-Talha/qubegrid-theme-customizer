"use client";

import { Plus, Trash2 } from "lucide-react";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SortableList } from "@/components/customizer/sortable-list";
import { useThemeActions } from "@/hooks/use-theme";
import type { ItemListMap, MovableList } from "@/state/theme-reducer";
import type { FieldProps, ListItemField } from "../types";
import { UrlInput } from "./url-field";

type ListSection = keyof ItemListMap;
type Item = { id: string } & Record<string, unknown>;

export const ListField = memo(function ListField({
  id,
  def,
  value,
}: FieldProps<"list">) {
  const actions = useThemeActions();
  const items = value as Item[];
  const section = def.listSection;
  // `def.key` is checked against the section by FieldDef; the list actions take the
  // narrower ItemListMap keys, which a widened FieldConfig can't express.
  const key = def.key as keyof ItemListMap[ListSection];
  const newItem =
    typeof def.newItem === "function" ? def.newItem(items) : def.newItem;
  const full = items.length >= def.maxItems || newItem === null;
  const titleFor = (item: Item) =>
    String(item[def.itemFields[0]?.key ?? "id"] || def.itemNoun);

  function update(itemId: string, field: string, next: string) {
    actions.updateListItem(section, key as never, itemId, {
      [field]: next,
    } as never);
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 flex w-full items-center justify-between text-sm font-medium">
        {def.label}
        <span className="text-xs font-normal text-muted-foreground tabular-nums">
          {items.length}/{def.maxItems}
        </span>
      </legend>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
          No {def.itemNoun}s yet. This part of the store stays hidden until you
          add one.
        </p>
      ) : (
        <SortableList
          items={items}
          getItemLabel={titleFor}
          handleClassName="mt-6"
          onMove={(from, to) =>
            actions.moveListItem({ section, key } as MovableList, from, to)
          }
          renderItem={(item, handle, index) => (
            <div className="flex items-start gap-1.5 rounded-lg border bg-card p-2">
              {handle}
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-2">
                {def.itemFields.map((field) => (
                  <ItemInput
                    key={field.key}
                    id={`${id}-${item.id}-${field.key}`}
                    field={field}
                    index={index}
                    value={String(item[field.key] ?? "")}
                    taken={
                      def.uniqueBy === field.key
                        ? items
                            .filter((other) => other.id !== item.id)
                            .map((other) => String(other[field.key]))
                        : undefined
                    }
                    onChange={(next) => update(item.id, field.key, next)}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="mt-6 text-muted-foreground hover:text-destructive"
                aria-label={`Remove ${def.itemNoun} ${titleFor(item)}`}
                onClick={() =>
                  actions.removeListItem(section, key as never, item.id)
                }
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          )}
        />
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={full}
        className="self-start"
        onClick={() =>
          newItem &&
          actions.addListItem(section, key as never, newItem as never)
        }
      >
        <Plus aria-hidden />{" "}
        {full
          ? newItem === null && items.length < def.maxItems
            ? `All ${def.itemNoun}s added`
            : `Maximum ${def.maxItems} ${def.itemNoun}s`
          : `Add ${def.itemNoun}`}
      </Button>
    </fieldset>
  );
});

function ItemInput({
  id,
  field,
  index,
  value,
  taken,
  onChange,
}: {
  id: string;
  field: ListItemField;
  index: number;
  value: string;
  /** Option values other items already use (disabled in a select). */
  taken?: string[];
  onChange: (value: string) => void;
}) {
  const label = (
    <Label htmlFor={id} className="text-xs font-normal text-muted-foreground">
      {field.label}
      <span className="sr-only"> for item {index + 1}</span>
    </Label>
  );

  if (field.type === "select") {
    return (
      <div className="flex flex-col gap-1">
        {label}
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger id={id} size="sm" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={taken?.includes(option.value)}
              >
                {option.label}
                {taken?.includes(option.value) && " (in use)"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (field.type === "url") {
    return (
      <div className="flex flex-col gap-1">
        {label}
        <UrlInput
          id={id}
          value={value}
          rules={field.rules ?? {}}
          placeholder={field.placeholder}
          onCommit={onChange}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {label}
      <Input
        id={id}
        value={value}
        maxLength={field.maxLength}
        placeholder={field.placeholder}
        className="h-8"
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
