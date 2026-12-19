# Project architecture

Workbook is a static Astro and Starlight site. `src/lib/content/` reads and validates Git-authored registries, problems, solutions and lists into a workbook. `src/lib/progress.ts` derives XP, streaks and chart data. Astro routes render pages under `/WorkbookV2/`; React islands provide catalog filtering, tabs, streak refresh and charts. Starlight provides the documentation shell, Pagefind search, themes and code presentation. See the feature plans in `docs/features/` and [the design guide](design-system.md).
