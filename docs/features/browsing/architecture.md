# Slice 2 architecture: browsing pages and catalog

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Matching [test-spec.md](test-spec.md). Architecture revision: 1. Depends on [slice 1](../content-core/architecture.md). Covers AC-2, AC-4, AC-5, AC-10 (these pages), part of AC-1.
Design guide: [design-system.md](../../design-system.md). Paper artboards (file [WorkbookV2](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79)): Catalog, problem detail, and platforms and lists each have desktop and mobile artboards in light and dark. `S2 Catalog states / Desktop 1440 / Light` shows empty and no-match states.

## Visual direction

Quiet dense tables inside a playful frame. Catalog rows follow the compact bookmark hierarchy (title with muted mono ID, right-aligned date) from `inspirations/ai-references/minimal-bookmark-list.webp`. Difficulty badges carry the color. Solution code follows the filename-strip pattern in `nuxt-code-reference.webp`. The explanation uses a 720px column with a quiet inline-code style from `localcan-docs.webp`. Palette and badge treatment come from the `vibes/` images, as recorded in the design guide. Implementers open those files: `C:\dev\WorkbookV2\inspirations\ai-references\{minimal-bookmark-list,nuxt-code-reference,localcan-docs}.webp` and `C:\dev\WorkbookV2\inspirations\vibes\*`.

## Proposed design

**Review question.** Where does filtering happen, and how does a problem page stay readable and searchable without JavaScript while excluding solution code from Pagefind?

```mermaid
flowchart TD
    accTitle: Browsing pages
    accDescr: Static pages read the Workbook from the content collection at build time. The catalog island filters rows with a pure function. Solution panels are rendered on the server and enhanced into tabs by a React island.
    Wb["Slice 1 · Workbook collection"] --> Routes["Astro · src/pages routes"]
    Routes --> Shell["Starlight · StarlightPage shell"]
    Routes --> Cat["Island · ProblemCatalog.tsx"]
    Cat --> Filt["Logic · filterProblems"]
    Routes --> Sol["Astro · SolutionPanels.astro"]
    Sol --> Tabs["Enhancer · solution-tabs custom element"]
    Sol --> Code["Starlight · Expressive Code"]
    Shell --> Pf["Starlight · Pagefind index"]
    Sol -.->|data-pagefind-ignore| Pf
    classDef ui fill:#e0f2fe,stroke:#0369a1,color:#0c2d48
    classDef logic fill:#ede9fe,stroke:#6d28d9,color:#2e1065
    classDef data fill:#dcfce7,stroke:#15803d,color:#143621
    class Routes,Shell,Cat,Sol,Tabs,Code,Pf ui
    class Filt logic
    class Wb data
```

| Symbol | Path and status | What to inspect |
| --- | --- | --- |
| Routes | `src/pages/problems/index.astro`, `problems/[source]/[slug].astro`, `platforms/index.astro`, `platforms/[source].astro`, `lists/index.astro`, `lists/[slug].astro` (proposed) | `getStaticPaths` from the workbook. One canonical URL per problem. Generated for every registered platform. Uses `StarlightPage`. |
| `ProblemCatalog` | `src/components/catalog/ProblemCatalog.tsx` (proposed) | Props: rows, options, `showFilters`. Server-renders every row, so no-JS shows the full table. Live count with `aria-live="polite"`. |
| `filterProblems` | `src/lib/catalog.ts` (proposed) | Pure. Trimmed case-insensitive substring over the V1 fields plus AND with three selects. Unit tested. |
| `SolutionPanels` | `src/components/problem/SolutionPanels.astro` (proposed) | Renders every panel with language heading, filename strip and `<Code>` (copy built in). Wrapped in `data-pagefind-ignore`. |
| Solution tabs | `src/components/problem/SolutionTabs.tsx` (proposed) | React island enhances server-rendered panels with tablist semantics, click, wrapping arrows, Home, End and roving tabindex. All panels remain readable until hydration; the first panel is selected after enhancement. |
| Cards and badges | `src/components/ui/{DifficultyBadge,EmptyState}.tsx`, `src/components/{ProblemCard,PlatformCard,ListCard}.astro` (proposed) | Match the Paper artboards. Use shadcn primitives from `src/components/ui/`. |
| `paths` | `src/lib/paths.ts` (existing from slice 1) | Adds `sourceUrl(id)` pointing to `https://github.com/DuduRPP/WorkbookV2/tree/main/problems/<id>`. |
| Nav | `astro.config.mjs` (existing) | Adds Problems, Platforms, Lists. |
| Browser tests | `tests/e2e/*.spec.ts`, `playwright.config.ts` (proposed) | Playwright against `build:fixture` output served under `/WorkbookV2/`. |

- **Decisions.**
  - Preserve D1: tabs are a React island. Server-render every solution panel first and hide inactive panels only after hydration, so the no-JavaScript fallback stays readable. Do not duplicate code in the Pagefind index.
  - Catalog filters use native `select` elements styled with Tailwind. shadcn's `Select` is allowed if it keeps a server-rendered option list.
  - Filter state is not persisted in the URL in this slice.
  - Platform pages reuse `ProblemCatalog` with `showFilters={false}`.
  - Page metadata and explanation stay indexable. Only the solutions region is excluded.

## Application-wide impact

- Adds Playwright and an e2e step to `ci.yml`. If slice 4 has merged, that step is added to the existing `verify` job. If not, slice 2 adds the step itself and slice 4 keeps it.
- Home route is unchanged here. Slice 3 owns `/`.
- Shared design guide: proposed in this approval. Implementation updates it with real source links.

## Implementation order

1. `filterProblems` and path helpers, unit tests.
2. Shared UI: badge, empty state, cards, Starlight tokens in `global.css` for light and dark.
3. Problems and platforms pages with `ProblemCatalog`.
4. Problem detail: metadata, backlinks, panels, tabs island, Pagefind exclusion.
5. Lists pages.
6. Playwright scenarios, visual screenshots against the Paper artboards, then the frontend polish passes in [docs/frontend-workflow.md](../../frontend-workflow.md#after-design-approval).

See [test-spec.md](test-spec.md#test-first-sequence).
