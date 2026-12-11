<!-- Copied from the git-ignored CONTEXT.md (V1 baseline at Workbook fd0b703). Authoritative baseline for the rewrite; changes are recorded in issue #1. -->

# Workbook V1 to V2 rewrite context

This is the feature and data baseline for rewriting Workbook in WorkbookV2. It describes the V1 source at `fd0b703bce1c97d4c88d6eb950341e620d5922f2` in the sibling `Workbook` checkout. Paths labeled V1 are relative to that checkout. V2 already has a blank Astro app with React, strict TypeScript, Oxlint, Tailwind CSS, and shadcn/ui. V1 behavior can be carried forward using that foundation.

## Product

Workbook is a public, single-author record of solved coding problems. Git holds the problem metadata, authored solutions, optional explanations, and curated lists. A static build turns those files into a browsable site and a progress dashboard. A **Solved Problem** has at least one **Solution**. A **Topic** comes from the controlled registry. A **Curated List** is an ordered view of solved problems, optionally grouped into sections. A **Source Platform** is the original website.

V1 links to original problem statements and publishes the author's own code and explanations. Its scope is manual authoring and static browsing. The V1 specification defers unsolved tracking, authoritative list completion, platform imports, an authoring CLI or admin UI, accounts, collaboration, a backend or database, analytics, in-browser code execution, and additional gamification or chart dimensions.

V1 sources: `CONTEXT.md`, `docs/product-spec.md`, `docs/adr/0001-*` through `0004-*`, and `README.md`.

## Routes and visible behavior

Routes below are relative to the configured deploy base. V1 uses `/Workbook` on GitHub Pages and generates trailing-slash links.

| Route | V1 behavior |
| --- | --- |
| `/` | Dashboard with level, total XP, XP remaining and progress bar, solved count, current and longest streaks, number of registered platforms, two charts, and up to five recent solves. Recents sort by solved date descending, then title. Includes a catalog shortcut, a “View all” link when recents exist, and first-solve guidance otherwise. |
| `/problems/` | All solved problems in stable ID order. The table shows title and source ID, platform, normalized difficulty, solved date, and solution count. Instant search and platform, difficulty, and topic filters update the visible rows and live result count. Empty content and zero matches have separate messages. |
| `/problems/<source>/<slug>/` | Canonical problem page. Shows title, normalized difficulty, platform, source ID, optional native rating, solved date, solution count, original link, topic labels, and derived curated-list links. Displays solution tabs, optional rendered Markdown explanation, and a GitHub link to the problem directory. |
| `/platforms/` | One card per registered platform, sorted by display label, including zero-count platforms. |
| `/platforms/<source>/` | Generated for every registered platform. Shows its count and external homepage link, then that platform’s problem table with filters hidden. Empty platforms use the catalog empty state. |
| `/lists/` | Cards in manifest filename order with list title, membership count, and section count. An empty state explains how to publish a manifest. |
| `/lists/<slug>/` | Uses manifest section and member order, with total and per-section counts. Cards link to the same canonical problem pages used elsewhere. Counts sum manifest entries. Cards show difficulty, platform and source ID, title, topics, solved date, and solution count. |

V1 sources: `src/pages/`, `src/components/ProblemCatalog.astro`, `ProblemCard.astro`, `EmptyState.astro`, and `src/lib/paths.ts`.

### Navigation, search, and code presentation

- The documentation shell provides Home, Problems, Platforms, and Lists navigation, the project GitHub link, global search, and light and dark themes with system preference. V1 uses Starlight and custom CSS for its responsive layout.
- Catalog search is a trimmed, case-insensitive substring match across title, source key and label, source ID, difficulty, native rating, solved date, topic keys and labels, solution languages and labels, and list slugs and titles. The three dropdowns combine with the text query using AND. Platform and topic options come from the displayed catalog. Difficulty options are Easy, Medium, and Hard.
- Global search is separate. V1 enables Pagefind through Starlight, with a keyboard launcher. Problem metadata and explanation are indexed. Solution code is excluded using `data-pagefind-ignore`.
- Solutions display syntax-highlighted code under a filename heading with a copy control from Starlight's code renderer. Tabs support click, wrapping Left and Right Arrow, Home, and End, with roving focus and selected state. The first solution is active after enhancement. With JavaScript disabled, all panels remain readable under their language labels.
- Charts show cumulative solves as a line and solves by platform as horizontal bars. They include accessible chart labels and expandable data tables. Empty datasets display explanatory copy.

V1 sources: `astro.config.mjs`, `navigation.mjs`, `src/styles/custom.css`, `src/components/SitePage.astro`, `ProblemCatalog.astro`, `SolutionTabs.astro`, `ProgressCharts.astro`, and `src/lib/markdown.ts`.

## Git content contract

| File or directory | Format and behavior |
| --- | --- |
| `platforms.yml` | Registry keyed by platform. Each entry has a display label, homepage URL, and difficulty configuration. V1 ships LeetCode and HackerRank with direct labels, plus Codeforces with rating thresholds. |
| `languages.yml` | Registry keyed by language with a label, extension, and highlighter. V1 ships TypeScript, JavaScript, Python, Java, C++, C#, Go, and Rust. |
| `topics.yml` | Controlled key-to-label registry with 18 topics. Carry forward the original keys and labels where existing content depends on them. |
| `problems/<source>/<slug>/problem.md` | Strict YAML frontmatter at the beginning, with optional Markdown explanation below. Required fields are `title`, `source`, string `sourceId`, `url`, nonempty `topics`, `solvedAt` as an ISO date, and exactly one platform-appropriate native difficulty field. Source must match the directory. The stable ID is `<source>/<slug>`. Underscore-prefixed source and problem directories are skipped. |
| `problems/<source>/<slug>/<language>-<ordinal>.<extension>` | At least one solution is required. Every regular file beside `problem.md` is interpreted as a solution. The filename must use a registered language, its matching extension, and a positive ordinal without leading zeroes. Sort by display label and then ordinal. A single solution for a language displays its language label alone, while multiple solutions add ordinals. |
| `lists/<slug>.yml` | Strict manifest with a title and at least one named section. Each section has an ordered array of known problem IDs, which may be empty. Filenames supply slugs. The manifest owns membership, and problem pages derive backlinks from it. |

Label-based platforms require `difficulty: easy | medium | hard`. Rating-based platforms require a positive integer `rating`. Codeforces maps ratings below 1200 to Easy, 1200 through 1799 to Medium, and 1800 or higher to Hard. The thresholds come from the registry.

The loader reads YAML and solution files, validates schemas and references, wraps invalid problem errors with their directory IDs, and feeds Astro's problem collection. V1 reads from the repository root by default. `WORKBOOK_CONTENT_ROOT` points the same loader at fixture content for populated builds. Keep content, templates, and fixtures distinct. At this revision production tracks only `problems/_template/` and `lists/.gitkeep`. The populated fixture contains LeetCode Two Sum with two TypeScript files and one Python file, Codeforces Watermelon, and the Practice Set list with a Foundations section.

V1 sources: `src/lib/content.ts`, `workbook-source.ts`, `workbook.ts`, `src/content.config.ts`, the three YAML registries, and `tests/fixtures/populated-workbook/`.

## Progress rules

- A problem awards 10 XP once, regardless of difficulty or number of solutions. The explicit `solvedAt` marks the first solve. Subsequent solutions leave it intact.
- Level is `floor(totalXp / 100) + 1`. Progress within that level is `totalXp % 100` and XP remaining is `100 - levelXp`. An empty workbook starts at level 1 with zero XP, solves, and streaks.
- Streaks count consecutive distinct São Paulo calendar dates with solves. The current streak is the most recent run if its last date is today or yesterday. It is zero after a gap or when the latest date is in the future. Longest streak is calculated from all recorded dates. V1 renders the initial current streak at build time and recalculates it when the page loads.
- Cumulative history has one point per solved date, with all solves on that day included. Platform totals count solved problems by source, include only platforms with solves, and sort by source key. The dashboard's supported-platform statistic counts every registered platform.

V1 sources: `src/lib/date.ts`, `src/lib/progress.ts`, `src/pages/index.astro`, and `tests/progress.test.ts`.

## Delivery and parity checks

V1 builds statically with Astro, Starlight, Pagefind, and Chart.js. Its workflow runs Vitest, content validation, type checking, a production build, and a separate populated fixture build. GitHub Pages publishes after quality checks for pushes to `main` and manual workflow runs. GitHub Pages setup, V2's deploy base, and the repository used by “View source” links still need V2 decisions.

Use the empty and populated data sets when checking parity. V1 unit tests cover valid ingestion, error context for invalid problem metadata, São Paulo day boundaries, XP and streak rules, cumulative history, platform totals, and empty progress. A V2 parity pass should also exercise canonical routes and links under the deploy base, combined filtering and zero matches, list order and backlinks, Pagefind code exclusion, keyboard tabs and copying, no-JavaScript content, and chart data tables. The fixture build is a compilation check. Browser interactions need their own verification.

V1 sources: `package.json`, `scripts/validate-content.ts`, `scripts/build-fixture.ts`, `tests/content.test.ts`, `tests/progress.test.ts`, and `.github/workflows/deploy.yml`.

## Specification and implementation differences to resolve

- The product spec calls for explicit duplicate solution ordinal rejection. The loader validates filenames, but has no separate uniqueness check. Exact duplicates within one language are constrained by the single registered extension and filename uniqueness. Confirm the desired validation rule before widening the format.
- The domain description allows lists with optional grouping. Actual V1 manifests require at least one titled section. Preserve that format for compatibility.
- The product spec describes deployment on successful pushes to `main`. The workflow also permits manual deployment. Decide whether to carry that trigger forward.
- The documentation shell, global search, and code controls come from Starlight. Retaining or replacing that integration is a V2 design decision. Preserve the observable behaviors above whichever implementation is chosen.
