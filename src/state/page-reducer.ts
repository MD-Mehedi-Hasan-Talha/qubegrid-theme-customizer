import { MAX_ADDABLE_SECTIONS, MAX_BLOCKS } from "@/config/limits";
import type {
  AddableSection,
  AddableSectionType,
  Block,
  BlockType,
  CollectionConfig,
  CollectionTemplateSettings,
  ContactSection,
  CustomSection,
  FaqSection,
  PageConfig,
  PageId,
  PageSection,
  ThemeSettings,
} from "@/types/theme";
import { cloneSection, createBlock, createSection } from "./page-factories";

type Editable<T> = Partial<Omit<T, "id" | "type">>;

/** Settings a section update may change, per addable section type. */
export type SectionPatch =
  | Editable<Omit<CustomSection, "blocks">>
  | Editable<FaqSection>
  | Editable<ContactSection>;

/** Fields a block update may change, per block type. */
export type BlockPatch = {
  [T in BlockType]: Editable<Extract<Block, { type: T }>>;
}[BlockType];

type SectionTarget = { pageId: PageId; sectionId: string };
type BlockTarget = SectionTarget & { blockId: string };

/** Ids for new items are created by the action creator, keeping this reducer pure. */
export type PageAction =
  | {
      type: "section/add";
      pageId: PageId;
      sectionType: AddableSectionType;
      id: string;
      index?: number;
    }
  | ({ type: "section/update"; patch: SectionPatch } & SectionTarget)
  | ({ type: "section/remove" } & SectionTarget)
  | ({ type: "section/toggle" } & SectionTarget)
  | ({ type: "section/duplicate"; id: string } & SectionTarget)
  | { type: "section/move"; pageId: PageId; from: number; to: number }
  | ({
      type: "block/add";
      blockType: BlockType;
      id: string;
      index?: number;
    } & SectionTarget)
  | ({ type: "block/update"; patch: BlockPatch } & BlockTarget)
  | ({ type: "block/remove" } & BlockTarget)
  | ({ type: "block/duplicate"; id: string } & BlockTarget)
  | ({ type: "block/move"; from: number; to: number } & SectionTarget)
  | {
      type: "page/update";
      pageId: PageId;
      patch: Partial<Pick<PageConfig, "title">>;
    }
  | {
      type: "collection/update";
      pageId: PageId;
      patch: Partial<
        Pick<CollectionConfig, "title" | "description" | "bannerImageUrl">
      >;
    }
  | {
      type: "collectionTemplate/update";
      patch: Partial<CollectionTemplateSettings>;
    };

export const PAGE_ACTION_TYPES = new Set<string>([
  "section/add",
  "section/update",
  "section/remove",
  "section/toggle",
  "section/duplicate",
  "section/move",
  "block/add",
  "block/update",
  "block/remove",
  "block/duplicate",
  "block/move",
  "page/update",
  "collection/update",
  "collectionTemplate/update",
]);

export function isAddableSection(
  section: PageSection,
): section is AddableSection {
  return (
    section.type === "custom" ||
    section.type === "faq" ||
    section.type === "contact"
  );
}

export function countAddableSections(page: PageConfig): number {
  return page.sections.filter(isAddableSection).length;
}

function insertAt<T>(items: readonly T[], item: T, index = items.length): T[] {
  const at = Math.max(0, Math.min(index, items.length));
  return [...items.slice(0, at), item, ...items.slice(at)];
}

/** Moves an item; returns null when either index is out of range or nothing moves. */
function move<T>(items: readonly T[], from: number, to: number): T[] | null {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= items.length ||
    to >= items.length
  ) {
    return null;
  }
  const next = items.slice();
  const [moved] = next.splice(from, 1) as [T];
  next.splice(to, 0, moved);
  return next;
}

/** Replaces one page, or returns the theme untouched when `update` changes nothing. */
function updatePage(
  theme: ThemeSettings,
  pageId: PageId,
  update: (page: PageConfig) => PageConfig,
): ThemeSettings {
  const page = theme.pages[pageId];
  const next = update(page);
  return next === page
    ? theme
    : { ...theme, pages: { ...theme.pages, [pageId]: next } };
}

function updateSections(
  page: PageConfig,
  update: (sections: PageSection[]) => PageSection[] | null,
): PageConfig {
  const sections = update(page.sections);
  return sections ? { ...page, sections } : page;
}

/** Updates one addable section in place; other sections keep their identity. */
function updateAddable(
  page: PageConfig,
  sectionId: string,
  update: (section: AddableSection) => AddableSection | null,
): PageConfig {
  const index = page.sections.findIndex((s) => s.id === sectionId);
  const section = page.sections[index];
  if (!section || !isAddableSection(section)) return page;
  const next = update(section);
  if (!next || next === section) return page;
  const sections = page.sections.slice();
  sections[index] = next;
  return { ...page, sections };
}

function updateBlocks(
  page: PageConfig,
  sectionId: string,
  update: (blocks: Block[]) => Block[] | null,
): PageConfig {
  return updateAddable(page, sectionId, (section) => {
    if (section.type !== "custom") return null;
    const blocks = update(section.blocks);
    return blocks ? { ...section, blocks } : null;
  });
}

export function pageReducer(
  theme: ThemeSettings,
  action: PageAction,
): ThemeSettings {
  switch (action.type) {
    case "section/add":
      return updatePage(theme, action.pageId, (page) => {
        if (countAddableSections(page) >= MAX_ADDABLE_SECTIONS) return page;
        if (page.sections.some((s) => s.id === action.id)) return page;
        const section = createSection(action.sectionType, action.id);
        return {
          ...page,
          sections: insertAt(page.sections, section, action.index),
        };
      });

    case "section/update":
      return updatePage(theme, action.pageId, (page) =>
        updateAddable(
          page,
          action.sectionId,
          (section) =>
            ({
              ...section,
              ...action.patch,
            }) as AddableSection,
        ),
      );

    case "section/remove":
      return updatePage(theme, action.pageId, (page) =>
        updateSections(page, (sections) => {
          const target = sections.find((s) => s.id === action.sectionId);
          // Hero, Featured, banner and grid can only be hidden, never deleted.
          if (!target || !isAddableSection(target)) return null;
          return sections.filter((s) => s !== target);
        }),
      );

    case "section/toggle": {
      const section = theme.pages[action.pageId].sections.find(
        (s) => s.id === action.sectionId,
      );
      if (!section) return theme;
      // Hero and Featured visibility has one source of truth: the root settings.
      if (section.type === "hero" || section.type === "featuredProducts") {
        const slice = theme[section.type];
        return {
          ...theme,
          [section.type]: { ...slice, enabled: !slice.enabled },
        };
      }
      return updatePage(theme, action.pageId, (page) =>
        updateSections(page, (sections) =>
          sections.map((s) =>
            s === section && "enabled" in s ? { ...s, enabled: !s.enabled } : s,
          ),
        ),
      );
    }

    case "section/duplicate":
      return updatePage(theme, action.pageId, (page) => {
        if (countAddableSections(page) >= MAX_ADDABLE_SECTIONS) return page;
        const index = page.sections.findIndex((s) => s.id === action.sectionId);
        const section = page.sections[index];
        if (!section || !isAddableSection(section)) return page;
        const copy = cloneSection(section, action.id);
        return { ...page, sections: insertAt(page.sections, copy, index + 1) };
      });

    case "section/move":
      return updatePage(theme, action.pageId, (page) =>
        updateSections(page, (sections) =>
          move(sections, action.from, action.to),
        ),
      );

    case "block/add":
      return updatePage(theme, action.pageId, (page) =>
        updateBlocks(page, action.sectionId, (blocks) =>
          blocks.length >= MAX_BLOCKS || blocks.some((b) => b.id === action.id)
            ? null
            : insertAt(
                blocks,
                createBlock(action.blockType, action.id),
                action.index,
              ),
        ),
      );

    case "block/update":
      return updatePage(theme, action.pageId, (page) =>
        updateBlocks(page, action.sectionId, (blocks) => {
          const index = blocks.findIndex((b) => b.id === action.blockId);
          const block = blocks[index];
          if (!block) return null;
          const next = blocks.slice();
          next[index] = { ...block, ...action.patch } as Block;
          return next;
        }),
      );

    case "block/remove":
      return updatePage(theme, action.pageId, (page) =>
        updateBlocks(page, action.sectionId, (blocks) =>
          blocks.some((b) => b.id === action.blockId)
            ? blocks.filter((b) => b.id !== action.blockId)
            : null,
        ),
      );

    case "block/duplicate":
      return updatePage(theme, action.pageId, (page) =>
        updateBlocks(page, action.sectionId, (blocks) => {
          if (blocks.length >= MAX_BLOCKS) return null;
          const index = blocks.findIndex((b) => b.id === action.blockId);
          const block = blocks[index];
          return block
            ? insertAt(blocks, { ...block, id: action.id }, index + 1)
            : null;
        }),
      );

    case "block/move":
      return updatePage(theme, action.pageId, (page) =>
        updateBlocks(page, action.sectionId, (blocks) =>
          move(blocks, action.from, action.to),
        ),
      );

    case "page/update":
      return updatePage(theme, action.pageId, (page) => ({
        ...page,
        ...action.patch,
      }));

    case "collection/update":
      return updatePage(theme, action.pageId, (page) =>
        page.collection
          ? { ...page, collection: { ...page.collection, ...action.patch } }
          : page,
      );

    case "collectionTemplate/update":
      return {
        ...theme,
        collectionTemplate: { ...theme.collectionTemplate, ...action.patch },
      };
  }
}
