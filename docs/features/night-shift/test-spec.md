# Workbook Night Shift verification plan

Revision 1. Review with [the design brief](architecture.md) and its Paper artboards. Use production and populated fixture builds.

| View | Check |
| --- | --- |
| Training log | Compare at 1440 and 390 px in both themes. Confirm XP, next level, streak, chart tables, and recent solves retain real values. Confirm no horizontal overflow. |
| Catalog | Compare at both widths and themes. Search and all desktop filters share one row at 1440 px. At 390 px the disclosure starts closed, works by keyboard, and keeps its selected value after reopening. Test the no-match and empty states. |
| Problem and discovery | Verify filename, code, copy, keyboard tabs and backlinks. Compare platform and list cards against Paper in both themes. |
| Theme and motion | Check contrast and visible focus. The decorative grid is hidden from assistive technology, never intercepts events, and contains no necessary information. If activation is animated, confirm reduced-motion mode skips it. |
| Deployment | Run lint, check, unit tests, both builds and the existing Playwright suite. Capture matching fixture screenshots. Require fresh review and CI before the redesigned head is ready. |

First verify the existing browser behavior, then add focused assertions where the redesign changes a contract. Use the rendered fixture for visual review. Keep the no-JavaScript chart and solution checks.
