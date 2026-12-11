# Slice 1 architecture: content core

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Baseline: [baseline.md](../baseline.md). Matching [test-spec.md](test-spec.md). Architecture revision: 1.

Covers AC-3, AC-6, AC-9. Sets up Starlight, MDX and Vitest. Ships no browsing UI.

## Proposed design

**Review question.** How do files in `WORKBOOK_CONTENT_ROOT` become validated problems and progress numbers, and where does an error name the failing problem ID?

```mermaid
flowchart TD
    accTitle: Content to progress
    accDescr: Files under the content root are read by the loader, validated against schemas and registries, and exposed as a Workbook. Progress functions derive stats from the Workbook. The validate script and the Astro collection both call the loader.
    Files[("Content root · YAML, problem.md, solution files")] --> Src["Loader · readContentRoot"]
    Src --> Reg["Registries · parseRegistries"]
    Src --> Prob["Problems · parseProblem"]
    Src --> Lst["Lists · parseList"]
    Reg --> Wb["Domain · buildWorkbook"]
    Prob --> Wb
    Lst --> Wb
    Wb --> Col["Astro · content.config.ts collection"]
    Wb --> Val["CLI · scripts/validate-content.ts"]
    Wb --> Prog["Domain · computeProgress"]
    Prog --> Pages["Slices 2 and 3 pages"]
    Col --> Pages
    Prob -.->|invalid · ContentError with problem ID| Val
    classDef ui fill:#e0f2fe,stroke:#0369a1,color:#0c2d48
    classDef logic fill:#ede9fe,stroke:#6d28d9,color:#2e1065
    classDef data fill:#dcfce7,stroke:#15803d,color:#143621
    class Pages,Col ui
    class Src,Reg,Prob,Lst,Wb,Prog,Val logic
    class Files data
```

| Symbol | Path and status | What to inspect |
| --- | --- | --- |
| `readContentRoot` | `src/lib/content/read.ts` (proposed) | Resolves root from `WORKBOOK_CONTENT_ROOT` or the repo root. Skips `_`-prefixed directories. The only module that touches the filesystem. |
| `parseRegistries` | `src/lib/content/registries.ts` (proposed) | Zod schemas for `platforms.yml`, `languages.yml`, `topics.yml`. Strict keys. |
| `parseProblem` | `src/lib/content/problem.ts` (proposed) | Strict frontmatter, platform-aware difficulty, solution filename rules. Wraps errors in `ContentError`. |
| `parseList` | `src/lib/content/list.ts` (proposed) | Manifest with at least one titled section. Rejects unknown problem IDs. |
| `buildWorkbook` | `src/lib/content/workbook.ts` (proposed) | Pure function from raw parsed inputs to the `Workbook` type. Sorts, derives list backlinks, difficulty. |
| `ContentError` | `src/lib/content/errors.ts` (proposed) | Carries `problemId`, `file`, and the Zod issue list. Message starts with the ID. |
| `computeProgress` | `src/lib/progress.ts`, `src/lib/date.ts` (proposed) | Pure. Takes problems plus a `now: Date`. Implements all CONTEXT progress rules. |
| `paths` | `src/lib/paths.ts` (proposed) | `withBase()` producing trailing-slash links under `/WorkbookV2`. |
| Astro collection | `src/content.config.ts` (proposed) | A custom loader that calls `readContentRoot`. Slice 2 consumes it. |
| Validator | `scripts/validate-content.ts` (proposed) | Runs with `node scripts/validate-content.ts` (Node 26 strips types). Exits non-zero and prints the error. |
| Content root | `platforms.yml`, `languages.yml`, `topics.yml`, `problems/_template/`, `lists/.gitkeep` (proposed) | Ported from V1 with the same keys, labels and 18 topics. |
| Fixture | `tests/fixtures/populated-workbook/` (proposed) | Two Sum (2 TypeScript, 1 Python), Watermelon (rating 800), Practice Set with a Foundations section. |
| Authoring docs | `src/content/docs/authoring/*.mdx` (proposed) and `README.md` (existing, rewritten) | See Documentation below. |

- **Verification.** AC-3: a problem with a bad field fails `validateContent` and the CLI with the message `problems/leetcode/two-sum: ...`. AC-6: Vitest on `computeProgress`. AC-9: a docs checklist walked by the reviewer.
- **Decisions.**
  - Schemas live in TypeScript with `zod` and `yaml`, so docs, tests and the loader share one source.
  - `computeProgress` takes `now` explicitly. This makes São Paulo day boundaries testable without fake timers. Uses `Intl.DateTimeFormat` with `America/Sao_Paulo`.
  - The loader is plain Node code with no Astro import, so Vitest and the CLI run it directly.
  - D5: no new duplicate-ordinal rule. Duplicates are already impossible because the filename is the key.
  - Chart library (delegated): proposed shadcn Chart (Recharts) to match the shadcn stack. Slice 3 architecture confirms it.

## Starlight, MDX, Vitest setup

- Add `@astrojs/starlight`, `@astrojs/mdx`, `zod`, `yaml`, `vitest`. Peer ranges accept Astro 7.
- `astro.config.mjs`: `site: "https://dudurpp.github.io"`, `base: "/WorkbookV2"`, `trailingSlash: "always"`, Starlight with title, GitHub social link to `https://github.com/DuduRPP/WorkbookV2`, `customCss: ["./src/styles/global.css"]`, nav entries for the later slices guarded to avoid dead links (Home and Authoring only in slice 1).
- Starlight's docs collection requires `src/content/docs/`. The current blank `src/pages/index.astro` is removed. A splash `src/content/docs/index.mdx` shows the placeholder home until slice 3 replaces it.
- `package.json` scripts: `test` (`vitest run`), `validate` (`node scripts/validate-content.ts`), `build:fixture` (`WORKBOOK_CONTENT_ROOT=tests/fixtures/populated-workbook astro build` via a cross-platform script).
- Existing Tailwind CSS and shadcn setup keep working. Tailwind's layer order must be declared so Starlight's styles do not fight utilities. Implementer follows the Starlight Tailwind guide.

## Documentation (AC-9)

Source of truth is `src/content/docs/authoring/`, published on the site and linked from the README:

- `overview.mdx`: content layout, ID rules, what is skipped, the `WORKBOOK_CONTENT_ROOT` fixture mechanism.
- `problems.mdx`: `problem.md` frontmatter table, difficulty by platform kind, solution filenames with examples and a copyable template.
- `registries.mdx`: add a platform (label and rating thresholds), language, topic.
- `lists.mdx`: manifest format and example.
- `checks.mdx`: `npm run validate`, `test`, `build:fixture`, the common error messages and fixes.
- `README.md` gets quick start, content map and a "Add content as an agent" checklist pointing at those pages.

## Application-wide impact

- Adds the `content` collection and the `Workbook` type consumed by slices 2 and 3. These interfaces are the shared contract and are frozen after this slice merges.
- Replaces `src/pages/index.astro`. Slice 3 owns the final home page.
- Adds the base path. Every later link uses `withBase()`.
- No change to [docs/architecture.md](../../architecture.md) beyond a short pointer to this folder.

## Implementation order

1. Tooling: Starlight, MDX, Vitest, scripts, empty content root. Check: build passes with empty states.
2. Registries and schemas with tests, then problem and list parsing, then `buildWorkbook`.
3. Progress and date rules with tests.
4. Validator CLI and fixture build.
5. Authoring docs and README.

See [test-spec.md](test-spec.md#test-first-sequence).
