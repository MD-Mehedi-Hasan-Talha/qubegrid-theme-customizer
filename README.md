# QubeGrid Theme Customizer

[![CI](https://github.com/MD-Mehedi-Hasan-Talha/qubegrid-theme-customizer/actions/workflows/ci.yml/badge.svg)](https://github.com/MD-Mehedi-Hasan-Talha/qubegrid-theme-customizer/actions/workflows/ci.yml)

A client-side theme editor for a QubeGrid storefront: a settings panel on the left and a live storefront preview on the right. Each change shows up in the preview as you make it, in desktop and mobile layouts.

**Live demo:** <https://qubegrid-theme-customizer-fawn.vercel.app/>

![Editing the hero heading, brand colour and font, then switching to the mobile preview](docs/demo.gif)

## Features

### Core

- [x] Two-pane dashboard: settings panel left, live preview right (stacks with an Edit/Preview switch below `lg`)
- [x] Tabs for **General, Header, Hero, Featured Products, Footer**
- [x] General: store name, primary and secondary colour, font family
- [x] Header: logo URL, navigation items, announcement bar toggle and text
- [x] Hero: heading, subheading, background image, button text and link, enable/disable
- [x] Featured Products: heading, number of products, product picker, enable/disable
- [x] Footer: description, social links, copyright text
- [x] Preview updates instantly, with no submit step and no page refresh
- [x] Desktop / Mobile preview modes
- [x] Disabled sections disappear from the preview
- [x] Colours drive the storefront through CSS variables

### Bonus

- [x] **Undo / redo** with toolbar buttons and `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` (typing is merged into one step per word burst)
- [x] **Drag-and-drop** for page sections, nav items, social links and featured products, including keyboard dragging
- [x] **Local image upload** for the logo and hero background, with a 1 MB cap
- [x] **Dynamic form renderer**: every tab is generated from a schema
- [x] **Smooth preview-mode transitions** between desktop and mobile
- [x] **Confirm before discarding** changes, plus a browser warning when leaving with unsaved changes

### Extras

- Draft autosave plus an explicit **Save**, with a "Saved 2 minutes ago" status and `Ctrl/Cmd+S`
- **Export / import** the theme as JSON, and **Reset to defaults** (both undoable)
- **Automatic text contrast**: text on brand colours flips between light and dark, and pale brand colours are darkened for links on white
- `{year}` and `{store}` tokens in the copyright text
- Inline URL validation that keeps the preview on the last valid value
- Empty states, broken-image fallbacks and long-text handling
- **Accessibility**: zero axe violations with the default theme; tabs, dialogs, sliders and drag-and-drop all work by keyboard; respects `prefers-reduced-motion`

| Desktop                                         | Mobile                                        |
| ----------------------------------------------- | --------------------------------------------- |
| ![Desktop preview](docs/screenshot-desktop.png) | ![Mobile preview](docs/screenshot-mobile.png) |

## Beyond the brief

The five brief tabs work exactly as specified. A sixth **Pages** tab turns the customizer into a small multi-page store builder on top of the same state, history, forms and preview.

- **Custom content sections.** Add, reorder, hide, duplicate and delete sections built from typed **heading, text and button blocks**, with background, spacing and width settings. Every change is live and undoable; deleting shows an undo toast.
- **Six store pages from three templates.** Home; Shop, Audio, Power and Desk Setup share one collection template (banner, product count, sort, category chips on Shop, "Load more" with an announced count); Support has a banner, an FAQ accordion and contact details with a client-side form. Nav links in the preview open these pages, and unknown internal links show a store 404.
- **Public `/store` routes.** `/store`, `/store/shop`, `/store/collections/audio` and so on render the **last saved** theme as a real site, prerendered at build time. Draft changes appear there only after Save, and an open store tab updates when the editor saves. "View store" in the toolbar opens it.

| Pages tab: custom section with blocks                                | Public store: Shop sorted and filtered via the URL |
| -------------------------------------------------------------------- | -------------------------------------------------- |
| ![Pages tab editing a custom section](docs/screenshot-pages-tab.png) | ![Public store page](docs/screenshot-store.png)    |

The contact form is a mock, as the brief asks for no backend: it validates with zod and shows a success state. On `/store` the message is kept in localStorage (`qubegrid:support-messages`) so the demo visibly works; in the editor preview nothing is stored.

The cart and search are mocks in the same spirit. Add to cart shows a toast and updates the header badge; the cart panel has quantity steppers and a subtotal, with checkout disabled. On `/store` the cart is kept in localStorage (`qubegrid:cart`); in the preview it lives in memory. Search filters the catalogue by name and category.

Empty sections (Featured with no products, a custom section with no blocks, an FAQ with no questions) keep their empty state in the editor so they can be filled in, but are left out of `/store`.

## Tech stack

| Package                                           | Why                                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Next.js 16 (App Router), React 19                 | Required by the brief. `page.tsx` is a Server Component; only the customizer ships as client JavaScript |
| TypeScript (`strict`, `noUncheckedIndexedAccess`) | Mapped types tie every action's section, key and value together                                         |
| Tailwind CSS 4                                    | Theme tokens read CSS variables; container queries drive the mobile preview                             |
| shadcn/ui (Radix)                                 | Accessible primitives (tabs, switch, slider, select, dialogs) as owned code                             |
| @dnd-kit                                          | Sortable lists with keyboard support and screen-reader announcements                                    |
| Framer Motion                                     | Device-frame transition and section enter/exit animations                                               |
| zod                                               | Validates anything read from localStorage or imported from a file                                       |
| sonner, lucide-react                              | Toasts and icons                                                                                        |
| Vitest + Testing Library                          | Reducer, utility, component and integration tests                                                       |

State uses plain React (`useReducer` + Context); there is no Redux or Zustand. The brief asks for React Hooks, and a reducer makes undo/redo a small pure wrapper.

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # unit, component and integration tests
pnpm lint && pnpm typecheck
pnpm build && pnpm start
```

One optional environment variable, `NEXT_PUBLIC_SITE_URL` (see `.env.example`), sets the origin shown in the preview's address bar. It defaults to `http://localhost:3000`.

## Project structure

```
src/
  app/                    layout (fonts, toaster), editor page, global CSS tokens
    store/                public /store routes (catch-all + store 404)
  components/
    customizer/           editor UI: shell, toolbar, tabs, layout list, dialogs, menus
      form-renderer/      schema → fields: FieldList, registry, field components
      pages-tab/          Pages tab: page settings, section list, section and block editors
    preview/              storefront: device frame, theme scope, page renderer, sections, blocks
    public-store/         /store client: saved theme, URL-driven sort and filter
    ui/                   shadcn/ui primitives
  config/                 section schemas, block/section registries, default theme and pages, limits
  data/                   12 mock products
  hooks/                  typed state hooks and editor side effects
  lib/                    colour contrast, URL validation, zod schemas, route table, catalog
  state/                  reducers (theme, page, history, editor), context, persistence
  types/                  ThemeSettings and the typed action helpers
  __tests__/              Vitest suites mirroring src/
```

## Architecture

Data flows one way. The panel dispatches actions, the provider reduces them, and the preview only reads. The two sides never import each other.

```
 Settings panel ──dispatch──▶ EditorProvider (useReducer) ──state──▶ Live preview
 (forms, toolbar)             editorReducer                         (ThemeScope + sections)
                              └─ withHistory(themeReducer)
                                             │
                                  localStorage (draft / saved)
```

### One serialisable state object

`ThemeSettings` (`src/types/theme.ts`) is the single source of truth. Saving, undo, discard, export and the tests all work on the same object, and nothing in the preview keeps its own copy.

### Three reducer layers

1. **`themeReducer`** is pure and handles domain changes: field updates, list add/edit/remove/move, and section reorder. Updates use structural sharing, so untouched sections keep their identity and their memoised components skip re-rendering.
2. **`withHistory(reducer)`** is a generic higher-order reducer that adds `{ past, present, future }`.
   - Past is capped at 100 steps.
   - Edits to the same field within 600 ms merge into one step. The timestamp travels in the action, so the reducer stays pure.
   - Any new edit clears the redo stack.
3. **`editorReducer`** adds the last saved theme, the save time and UI state.
   - The active tab and device sit **outside** history on purpose: undo reverts content, not where you are.
   - `isDirty` is derived with a structural comparison, so undoing back to the saved state clears the badge.
   - Discard is an ordinary undoable edit back to the saved theme.

### Pages, sections and blocks reuse all of it

The multi-page extension added no new state system:

- **One model.** `ThemeSettings` simply gained `pages` and `collectionTemplate`. Each page owns an ordered list of sections; Hero and Featured Products are _references_ (`{ id: "hero", type: "hero" }`) whose settings and visibility stay at the root, so the brief tabs keep exactly one source of truth.
- **One reducer path.** A `pageReducer` slice handles section and block actions and is delegated from `themeReducer`, so `withHistory`, autosave, discard and dirty tracking cover every new action for free. Ids for new sections and blocks are created by the action creators, keeping the reducers pure.
- **One form engine.** `FieldList` renders typed field definitions for _any_ values object, so block forms (`BLOCK_REGISTRY`) and section settings are plain config, not new UI.
- **One renderer, two modes.** `Storefront` and `PageRenderer` take the theme as props. A small `StoreNavigation` context decides what links do: in the editor, `StoreLink` switches the previewed page; on `/store` it is a real Next.js link. Sort and filter state is local in the preview and lives in the URL on `/store`.
- **UI state stays outside history.** The previewed path and the Pages-tab selection are editor UI, like the active tab. If undo removes the selected section or block, the selection falls back to its parent.

### Typed actions

`FieldUpdate` is a mapped type, so `{ section: 'hero', key: 'enabled', value: 'yes' }` does not compile. A test checks this with `@ts-expect-error`. List actions use the same pattern, so a social link can't be added to the nav items.

### Context split and hooks

State and dispatch live in separate contexts. `dispatch` is stable, so components that only dispatch never re-render on state changes. Components never touch context directly; they use hooks:

- `useThemeSection('hero')` returns that slice, typed as `HeroSettings`.
- `useThemeActions()` returns memoised, typed action creators: `updateField`, `addListItem`, `undo`, `save` and others. Impure values (ids, timestamps) are created here, never in a reducer.
- `useEditorStatus()` returns `{ canUndo, canRedo, isDirty, lastSavedAt, hydrated }`.

## Schema-driven forms

Every tab is data in `src/config/section-schemas.ts`. `FormRenderer` looks up `FIELD_REGISTRY[field.type]` and wires the value and one stable change handler to it. Adding a field is one line:

```ts
{ type: "text", key: "buttonText", label: "Button text", maxLength: 30 },
```

`FieldDef<S>` only accepts a `key` whose type matches the field. A colour picker can't be bound to a boolean, and a typo in a key is a compile error. Fields support `description`, a computed `hint` (e.g. "2 of 4 selected") and `visibleWhen` (the announcement text only shows while the bar is on).

## Theming and the mobile preview

- **CSS variables.** `ThemeScope` writes `--store-primary`, `--store-on-primary`, `--store-primary-ink`, `--store-secondary`, `--store-font` and more on one element. Tailwind tokens (`bg-store-primary`, `text-store-on-primary`, …) read them, so a colour change is one style update and no section knows which colour was picked.
- **Contrast.** `readableTextOn()` picks white or near-black text with APCA, the perceptual contrast model planned for WCAG 3. The WCAG 2 ratio would put black text on the default teal (5.0:1 vs 3.7:1), although white reads far better (APCA Lc 70 vs 39). `inkOn()` darkens a pale brand colour just enough (WCAG 4.5:1) for links and outlined buttons on white.
- **Fonts.** Five Google fonts load once through `next/font`, each as a CSS variable. Switching font only changes `--store-font`: no network request and no layout jump.
- **Container queries, not an iframe.** In a desktop browser, media queries see the whole window, so a 390 px "phone" would still get the desktop layout. The storefront uses container queries (`@2xl:grid-cols-3`, `@3xl:block`), so Mobile mode is a real responsive render that shares React state with the editor. An iframe would also give true media queries, but needs a portal or `postMessage` bridge and duplicated styles.

## Persistence

- **Two keys.** `qubegrid:theme:draft` autosaves 400 ms after the last change. `qubegrid:theme:saved` changes only on Save, and is what `/store` shows. Each is stored as `{ savedAt, theme }`.
- **Validation.** On load, both are checked with zod. Corrupt, hand-edited or differently shaped data falls back to the defaults with a toast instead of crashing.
- **Hydration.** The server renders defaults, and storage is read after mount behind a short skeleton, so there is no hydration mismatch.
- **Uploads.** Images are stored as data URLs because object URLs die on reload. A full storage quota is caught and reported, and the in-memory state is kept.

## Testing

`pnpm test` runs 99 tests:

- reducers: every action, history coalescing and the cap, save, discard, dirty state
- page reducer: every section and block action, limits, moves at the edges, Hero/Featured protection, undo restoring a deleted section, selection falling back to its parent
- preview sync: opening Hero or Featured, or editing the Home layout from another page, brings Home into the preview; edits to the page on screen do not navigate
- route table (trailing slash, query string, unknown paths) and catalog (each sort order, category filter, empty result)
- colour contrast, URL validation, persistence (corrupt data, wrong shape, full quota), and theme file import/export
- `FormRenderer`: the right control per field type, typed dispatches, invalid URLs keeping the last valid value, list limits
- integration: typing a hero heading updates the preview; switching Hero off removes it and `Ctrl+Z` brings it back; colours become CSS variables with readable text; only selected products render; nav links open collection and support pages; a custom section is added, edited, deleted and restored with undo; Shop filters and loads more; unknown links show the store 404; empty sections are left out of the public store; Add to cart updates the badge and cart; search filters the catalogue; new social links take an unused platform; a blank page title shows an error and keeps the last valid one

CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, tests and a production build on every push.

## Trade-offs and next steps

- **Pages come from a fixed route table** (Home, Shop, three collections, Support), on purpose. User-created pages would need slug management and a page create/rename/delete flow; that is the natural next step.
- **Unknown `/store` paths** render the store 404 page, but with streaming enabled the HTTP status can be 200 (Next.js still adds `noindex`).

- **Images in localStorage** are capped at 1 MB; IndexedDB or an upload API is the production answer.
- **Server persistence** with optimistic updates, and per-store multi-user editing.
- **Section templates and a block library** beyond the fixed hero and product grid.
- **Playwright end-to-end tests** in CI (the flows were checked manually with a scripted browser).
- **i18n** for store copy, including Bangla.
