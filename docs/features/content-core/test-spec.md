# Slice 1 test specification: content core

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Architecture: [architecture.md](architecture.md), revision 1. Test spec revision: 1.

## Scenarios

Owning tests sit in `tests/` (Vitest, Node environment). `F` is the populated fixture.

| Criterion | Scenario and setup | Action | Expected result | Level and owning test |
| --- | --- | --- | --- | --- |
| AC-3 | `F` copy with Two Sum `solvedAt: "yesterday"` | `loadWorkbook(root)` | Throws `ContentError`. Message starts with `leetcode/two-sum` and names `solvedAt`. | Unit, `tests/content/problem.test.ts` |
| AC-3 | Problem missing `topics` or with empty `topics` | Load | Error names the problem ID and `topics`. | Unit, same file |
| AC-3 | Unknown topic key, unknown `source`, `source` not matching directory | Load | Each error names the ID and the offending value. | Unit, same file |
| AC-3 | Label platform with `rating`, rating platform with `difficulty`, both fields, neither | Load | Each rejected naming the ID. | Unit, same file |
| AC-3 | Extra unknown frontmatter key | Load | Rejected (strict). | Unit, same file |
| AC-3 | No solution file next to `problem.md` | Load | Rejected. Message names the ID. | Unit, same file |
| AC-3 | Solution `ruby-1.rb`, `python-01.py`, `python-1.js`, `python.py` | Load | Each rejected for unregistered language, leading zero, wrong extension, missing ordinal. | Unit, `tests/content/solutions.test.ts` |
| AC-3 | `F` with an invalid problem | Run `node scripts/validate-content.ts` against it | Exit code 1. Stderr contains the problem ID. | Integration, `tests/content/validate-cli.test.ts` |
| AC-3 | Valid `F` | Run CLI | Exit code 0. | Integration, same file |
| AC-3 | Production root, only `_template` and `.gitkeep` | Load and CLI | Zero problems, zero lists, exit 0. `_template` skipped. | Integration, same file |
| AC-2 (data) | `F` | Load | Two Sum has 3 solutions ordered `Python 1`, `TypeScript 1`, `TypeScript 2`, label rules per CONTEXT. Watermelon rating 800 maps to Easy. Practice Set lists IDs in order. | Unit, `tests/content/workbook.test.ts` |
| AC-2 (data) | `F` | Load | Two Sum lists backlink to Practice Set. A list naming an unknown ID is rejected naming the list file. | Unit, same file |
| D4 | List with zero sections or an untitled section | Load | Rejected. A section with an empty array is accepted. | Unit, `tests/content/list.test.ts` |
| D5 | Two files that normalize to the same language and ordinal | Load | Not applicable by filename. Test asserts that two differing ordinals both load. | Unit, `tests/content/solutions.test.ts` |
| Codeforces | Ratings 1199, 1200, 1799, 1800 with registry thresholds | Derive difficulty | Easy, Medium, Medium, Hard. Thresholds read from the registry, not constants. | Unit, `tests/content/workbook.test.ts` |
| Registry | Duplicate or invalid registry entries, unknown keys | Load | Rejected with the file name. | Unit, `tests/content/registries.test.ts` |
| AC-6 | Zero problems | `computeProgress` | Level 1, XP 0, level XP 0, remaining 100, solved 0, current and longest streak 0, empty history and platform totals. | Unit, `tests/progress.test.ts` |
| AC-6 | 1, 9, 10 and 11 problems | Compute | 1 gives 10 XP at level 1. 9 gives 90 XP at level 1 with 10 remaining. 10 gives 100 XP, level 2, level XP 0, remaining 100. 11 gives level 2 with 10 level XP. | Unit, same file |
| AC-6 | Problem with three solutions | Compute | Awards 10 XP once. | Unit, same file |
| AC-6 | Solves on 2026-01-01 and 2026-01-02, `now` 2026-01-02T12:00-03:00 | Compute | Current 2, longest 2. | Unit, same file |
| AC-6 | Last solve two days before today | Compute | Current 0. Longest preserved. | Unit, same file |
| AC-6 | Last solve yesterday | Compute | Current counts it. | Unit, same file |
| AC-6 | Latest date in the future | Compute | Current 0. | Unit, same file |
| AC-6 | `now` is 2026-03-01T02:30Z (23:30 on 02-28 in São Paulo) | Compute | "Today" is 02-28. Boundary on the zone, not UTC. | Unit, same file |
| AC-6 | Two solves on one date | Compute | One history point whose cumulative count includes both. History ordered by date. | Unit, same file |
| AC-6 | Solves on leetcode and codeforces, a platform with none | Compute | Totals include only platforms with solves, sorted by key. | Unit, same file |
| AC-1 (data) | Empty registered platforms | Read registry size | Equals the registry entry count, independent of solves. | Unit, `tests/progress.test.ts` |
| Paths | Route `problems/leetcode/two-sum` | `withBase` | `/WorkbookV2/problems/leetcode/two-sum/`. Root gives `/WorkbookV2/`. | Unit, `tests/paths.test.ts` |
| AC-9 | Docs only | A reviewer follows `authoring/*` to add one problem, solution, list, platform and topic in a scratch copy without reading `src/` | `npm run validate` passes. Failures link to a page that explains the fix. | Manual, recorded in review evidence |
| AC-9 | Authoring pages | Build | Pages exist at `/WorkbookV2/authoring/...` and README links resolve. | Integration, `tests/docs.test.ts` checks the files exist and README links to them |

## Boundaries and fixtures

- Real boundaries: filesystem and YAML parsing run unmocked against temp directories created from the fixture in each test. No mocks of the loader.
- `tests/fixtures/populated-workbook/` is read-only. Invalid cases copy it with `fs.cp` into `os.tmpdir()` and mutate one file.
- Time: `computeProgress(problems, now)` takes an explicit `Date`. No fake timers.
- No E2E in this slice. The CLI test spawns the process because exit code and stderr are the public contract.

## Test-first sequence

1. `withBase`. First failure: module missing. Passes when the base and trailing-slash cases hold.
2. Registry schemas. First failure: `parseRegistries` missing.
3. Problem parsing and `ContentError`. Failure shows no error message with an ID. Passes when every AC-3 row names the ID.
4. Solutions, difficulty derivation, `buildWorkbook`, list parsing, backlinks.
5. Progress and date rules, rows in the order above.
6. Validator CLI. Failure: file missing.
7. Starlight and `build:fixture`. Failure: build has no docs collection. Passes when both builds exit 0.
8. Authoring docs and the docs existence test.

## Exploratory and automated verification

Commands, all from the repository root with Node 26:

- `npm ci`, `npm run lint`, `npm run check`, `npm test`, `npm run validate`, `npm run build`, `npm run build:fixture`.
- `npm run build` and `npm run build:fixture` also run in CI in slice 4. Until then they run in the worktree and are recorded in the PR.
- Exploratory: open `npm run preview` and confirm `/WorkbookV2/` and `/WorkbookV2/authoring/overview/` render with Starlight search, theme switch and code copy.
- CI: the existing `ci.yml` is extended in slice 4. Slice 1 adds no workflow changes.
