# Slice 2 test specification: browsing pages and catalog

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Architecture: [architecture.md](architecture.md), revision 1. Test spec revision: 1.

## Scenarios

Fixture `F` is `tests/fixtures/populated-workbook/` built with `WORKBOOK_CONTENT_ROOT`. Unit tests: Vitest. Browser tests: Playwright (`tests/e2e/`), Chromium, served from the fixture build at `/WorkbookV2/`.

| Criterion | Scenario and setup | Action | Expected result | Level and owning test |
| --- | --- | --- | --- | --- |
| AC-2 | `F` build | Open `/WorkbookV2/problems/leetcode/two-sum/` | Heading Two Sum, Easy badge, LeetCode, source ID, solved date, "3 solutions", original link, topic labels, link to Practice Set. | E2E, `tests/e2e/problem-page.spec.ts` |
| AC-2 | `F` build | Open Watermelon | Rating 800 shown and difficulty Easy. | E2E, same file |
| AC-2 | `F` build | Open `/lists/practice-set/` | Foundations section lists problems in manifest order. Totals and section counts are correct. Cards link to canonical problem URLs. | E2E, `tests/e2e/lists.spec.ts` |
| AC-2 | `F` build | Open every internal link on the pages above | All resolve under `/WorkbookV2/` with trailing slashes. | E2E, `tests/e2e/links.spec.ts` |
| AC-2 | `F` build | Open `/platforms/` and `/platforms/codeforces/` and an empty registered platform | Cards sorted by label including zero counts. Platform page shows count, homepage link and its table without filters. Empty platform shows the catalog empty state. | E2E, `tests/e2e/platforms.spec.ts` |
| AC-1 | Production build, empty content | Open `/problems/`, `/platforms/`, `/lists/` | Empty states render. Platform pages exist for each registered platform. | E2E against production build, `tests/e2e/empty.spec.ts` |
| AC-4 | Rows array and options | `filterProblems` with query "two" | Matches title. Case-insensitive and trimmed. | Unit, `tests/catalog.test.ts` |
| AC-4 | Same | Query "800", "python", "foundations", "practice set" | Matches rating, language label, list slug and list title. | Unit, same file |
| AC-4 | Same | Query plus platform plus difficulty plus topic | AND of all. Selecting each alone narrows correctly. | Unit, same file |
| AC-4 | Same | Query with no match | Empty result. | Unit, same file |
| AC-4 | `F` catalog in browser | Type a query, then choose platform, difficulty and topic | Visible rows and live count ("N of M problems") update after each change. | E2E, `tests/e2e/catalog.spec.ts` |
| AC-4 | Same | Filter to no matches | A "No problems match" message with a clear-filters action appears, distinct from the empty-catalog message. Clearing restores all rows. | E2E, same file |
| AC-4 | Catalog with no JS | Load with JavaScript disabled | All rows visible. | E2E, same file |
| AC-5 | Problem page with 3 solutions | Click each tab | Selected tab and panel update. First tab selected on load. | E2E, `tests/e2e/solution-tabs.spec.ts` |
| AC-5 | Focus on a tab | ArrowRight on last, ArrowLeft on first, Home, End | Wraps. Home and End jump. Only the selected tab has `tabindex=0`. Focus follows selection. | E2E, same file |
| AC-5 | JavaScript disabled | Load the page | All panels visible, each under its language label, with code. | E2E, same file |
| AC-5 | Code panel | Click copy | The clipboard holds the exact solution source. | E2E, same file |
| AC-5 | `F` build, built `dist` | Inspect Pagefind index with its query API | A query for a unique code token from Two Sum returns no hit. A query for "Two Sum" and for an explanation word return hits. | Integration, `tests/e2e/pagefind.spec.ts` |
| AC-5 | Single-language problem | Open Watermelon | Label is the language alone without an ordinal. Multi-solution languages show ordinals. | E2E, `tests/e2e/problem-page.spec.ts` |
| AC-10 | Paper artboards listed in architecture | Compare each screen in light, dark and 390px mobile | Layout, hierarchy, badge colors and spacing match. No horizontal scroll at 390px. | Visual, screenshots saved by the implementer and `tests/e2e/visual.spec.ts` for no-overflow and theme smoke |
| A11y | Each page type | Run axe through `@axe-core/playwright` | No serious or critical violations in light and dark. | E2E, `tests/e2e/a11y.spec.ts` |
| Keyboard | Catalog | Tab through search, selects, rows | Visible focus ring everywhere. Rows reachable. | E2E, `tests/e2e/catalog.spec.ts` |

State that must stay intact: the global Starlight search, theme switcher, and sidebar still work on every new page, checked in `tests/e2e/shell.spec.ts`.

## Boundaries and fixtures

- Real boundaries: browser, built static output, Pagefind index. No network. Only `F` content. Clipboard permission is granted in Playwright's context.
- Empty-content test uses a separate production-like build directory (`dist`) from the fixture's output directory.
- No doubles. The catalog island is tested through the browser and the pure filter through Vitest.

## Test-first sequence

1. `filterProblems` unit tests. First failure: module missing.
2. Path helper `sourceUrl`.
3. Playwright config plus a failing catalog test. Then the catalog page.
4. Problem page, then tabs (failing keyboard cases first), then no-JS, copy, Pagefind.
5. Platforms, lists, empty-state specs.
6. Axe, visual and link checks.

## Exploratory and automated verification

- Commands: `npm run lint`, `check`, `test`, `validate`, `build`, `build:fixture`, `test:e2e`.
- Exploratory pass at 390 and 1440px in light and dark, with the frontend skills `impeccable` (polish), `web-design-guidelines` and `webapp-testing`. Record screenshot paths and the tested head in the PR.
- CI runs the e2e step in `verify`.
