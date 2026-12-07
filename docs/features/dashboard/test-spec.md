# Slice 3 test specification: dashboard and charts

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. [Architecture](architecture.md) revision 1; test specification revision 1. Use Vitest for domain cases and Playwright with deterministic production and populated builds for browser behavior.

| Criterion and setup | Action | Expected outcome | Owner |
| --- | --- | --- | --- |
| AC-1: empty production content | Open dashboard | Level 1, 0 XP, zero solved and streaks; registered platform count remains correct; first-solve guidance and empty charts appear. | `tests/e2e/dashboard.spec.ts` |
| AC-6: populated fixture | Compute and open dashboard | Ten XP per distinct solved problem, correct level and remaining XP; repeated solutions do not change totals. | `tests/progress.test.ts`, `tests/e2e/dashboard.spec.ts` |
| AC-6: controlled S?o Paulo clock; consecutive dates, gaps and future solve | Calculate and reload | Current and longest streak follow baseline; page load refreshes current streak while no-JS retains build-time value. | `tests/progress.test.ts`, `tests/e2e/dashboard.spec.ts` |
| AC-6: multiple solves on one date and multiple platforms | Read derived chart data | One cumulative point per date; platform counts sorted by key; platform statistic includes zero-count registered platforms. | `tests/progress.test.ts` |
| AC-7: populated fixture | Open both data tables | Cumulative date/count and platform/count agree with underlying solves; charts have accessible labels and tables work with JavaScript disabled. | `tests/e2e/dashboard.spec.ts` |
| Recent solves: six entries including equal dates | Open dashboard and follow links | At most five in date-descending/title order, canonical base-prefixed links, view-all link when populated. | `tests/e2e/dashboard.spec.ts` |
| AC-10: desktop and 390px, both themes | Compare with approved Paper; navigate by keyboard, enable reduced motion | Hierarchy, colors and states match; no page overflow, focus stays visible, animation is suppressed. | `tests/e2e/dashboard.spec.ts` and recorded screenshots |

Test-first order: empty dashboard (first failure: route lacks metrics), populated metrics and recents, date refresh, chart tables and visuals. Keep global navigation, search and theme working. Run `npm ci`, `npm run lint`, `npm run check`, `npm test`, `npm run validate`, `npm run build`, `npm run build:fixture`, and `npm run test:e2e`; add the browser suite to the existing CI verify job. Browser tests run the built site under `/WorkbookV2/`, without external network, with fixture and empty output isolated. Run the frontend polish, accessibility and browser passes at 390px and 1440px in both themes and record the tested commit and screenshots.
