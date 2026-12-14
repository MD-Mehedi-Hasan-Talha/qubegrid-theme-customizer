import type {
  AddableSection,
  AddableSectionType,
  Block,
  BlockType,
} from "@/types/theme";

// Pure constructors: callers pass the ids, so reducers that use these stay deterministic.

export function createBlock(type: BlockType, id: string): Block {
  switch (type) {
    case "heading":
      return { id, type, text: "New heading", level: "h2", align: "left" };
    case "text":
      return {
        id,
        type,
        text: "Tell customers something useful here.",
        size: "md",
        align: "left",
      };
    case "button":
      return {
        id,
        type,
        label: "Shop now",
        href: "/shop",
        variant: "primary",
        align: "left",
      };
  }
}

export function createSection(
  type: AddableSectionType,
  id: string,
): AddableSection {
  switch (type) {
    case "custom":
      return {
        id,
        type,
        enabled: true,
        background: "none",
        spacing: "md",
        width: "narrow",
        blocks: [
          {
            id: `${id}-b1`,
            type: "heading",
            text: "New section",
            level: "h2",
            align: "left",
          },
          createBlock("text", `${id}-b2`),
        ],
      };
    case "faq":
      return {
        id,
        type,
        enabled: true,
        heading: "Frequently asked questions",
        items: [
          {
            id: `${id}-q1`,
            question: "New question",
            answer: "Write the answer here.",
          },
        ],
      };
    case "contact":
      return {
        id,
        type,
        enabled: true,
        heading: "Contact us",
        email: "support@example.com",
        phone: "+880 1700-000000",
        hours: "Sat–Thu, 10 AM–7 PM",
        showForm: true,
      };
  }
}

/** A deep copy with fresh ids for the section and everything inside it. */
export function cloneSection(
  section: AddableSection,
  id: string,
): AddableSection {
  switch (section.type) {
    case "custom":
      return {
        ...section,
        id,
        blocks: section.blocks.map((block, i) => ({
          ...block,
          id: `${id}-b${i + 1}`,
        })),
      };
    case "faq":
      return {
        ...section,
        id,
        items: section.items.map((item, i) => ({
          ...item,
          id: `${id}-q${i + 1}`,
        })),
      };
    case "contact":
      return { ...section, id };
  }
}
