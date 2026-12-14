import { moveItem } from "@/lib/utils";
import type {
  FieldUpdate,
  NavItem,
  SocialLink,
  ThemeSettings,
} from "@/types/theme";

/** Lists whose items carry an `id` and can be added, edited and removed. */
export interface ItemListMap {
  header: { navItems: NavItem };
  footer: { socialLinks: SocialLink };
}

type ItemListSection = keyof ItemListMap;

// One variant per (section, key) pair, so the item type always matches the list.
export type ListAddAction = {
  [S in ItemListSection]: {
    [K in keyof ItemListMap[S]]: {
      type: "list/add";
      section: S;
      key: K;
      item: ItemListMap[S][K];
    };
  }[keyof ItemListMap[S]];
}[ItemListSection];

export type ListUpdateItemAction = {
  [S in ItemListSection]: {
    [K in keyof ItemListMap[S]]: {
      type: "list/update-item";
      section: S;
      key: K;
      id: string;
      patch: Partial<Omit<ItemListMap[S][K], "id">>;
    };
  }[keyof ItemListMap[S]];
}[ItemListSection];

export type ListRemoveAction = {
  [S in ItemListSection]: {
    [K in keyof ItemListMap[S]]: {
      type: "list/remove";
      section: S;
      key: K;
      id: string;
    };
  }[keyof ItemListMap[S]];
}[ItemListSection];

/** Any array in the theme that can be reordered by drag and drop. */
export type MovableList =
  | { section: "header"; key: "navItems" }
  | { section: "footer"; key: "socialLinks" }
  | { section: "featuredProducts"; key: "productIds" };

export type ListMoveAction = {
  type: "list/move";
  from: number;
  to: number;
} & MovableList;

export type ThemeAction =
  | FieldUpdate
  | ListAddAction
  | ListUpdateItemAction
  | ListRemoveAction
  | ListMoveAction
  | { type: "sections/reorder"; from: number; to: number }
  | { type: "theme/replace"; theme: ThemeSettings };

/**
 * Applies `update` to one array in the theme, keeping every other section's identity.
 * TypeScript cannot correlate a union of (section, key) pairs on its own, so the cast
 * lives here once instead of in every case below.
 */
function updateList(
  theme: ThemeSettings,
  section: MovableList["section"],
  key: MovableList["key"],
  update: (list: readonly unknown[]) => unknown[],
): ThemeSettings {
  const slice = theme[section] as unknown as Record<string, readonly unknown[]>;
  const current = slice[key];
  if (!current) return theme;
  const next = update(current);
  return { ...theme, [section]: { ...slice, [key]: next } };
}

type WithId = { id: string };

export function themeReducer(
  theme: ThemeSettings,
  action: ThemeAction,
): ThemeSettings {
  switch (action.type) {
    case "field/update": {
      const slice = theme[action.section] as unknown as Record<string, unknown>;
      if (Object.is(slice[action.key], action.value)) return theme;
      return {
        ...theme,
        [action.section]: { ...slice, [action.key]: action.value },
      };
    }

    case "list/add":
      return updateList(theme, action.section, action.key, (list) => [
        ...list,
        action.item,
      ]);

    case "list/update-item": {
      const { id, patch } = action;
      return updateList(theme, action.section, action.key, (list) =>
        list.map((item) =>
          (item as WithId).id === id ? { ...(item as object), ...patch } : item,
        ),
      );
    }

    case "list/remove": {
      const { id } = action;
      return updateList(theme, action.section, action.key, (list) =>
        list.filter((item) => (item as WithId).id !== id),
      );
    }

    case "list/move": {
      const { from, to } = action;
      if (from === to) return theme;
      return updateList(theme, action.section, action.key, (list) =>
        moveItem(list, from, to),
      );
    }

    case "sections/reorder":
      if (action.from === action.to) return theme;
      return {
        ...theme,
        sectionOrder: moveItem(theme.sectionOrder, action.from, action.to),
      };

    case "theme/replace":
      return action.theme;
  }
}
