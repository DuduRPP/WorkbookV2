# Slice 3 architecture: dashboard and charts

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Architecture revision 1; [test specification](test-spec.md), revision 1. Depends on the content core and covers AC-1, AC-6, AC-7 and dashboard aspects of AC-10. Visual foundation: [design guide](../../design-system.md); proposed designs: [Paper](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79).

```mermaid
flowchart TD
  Content[(Validated Workbook)] --> Progress[computeProgress and date rules]
  Progress --> Home[Astro dashboard route]
  Home --> Stats[XP, streaks and recent solves]
  Home --> Charts[React chart island]
  Charts --> Tables[Accessible data tables]
  Home --> Refresh[Client streak refresh]
  classDef data fill:#dcfce7,stroke:#15803d,color:#143621
  classDef logic fill:#ede9fe,stroke:#6d28d9,color:#2e1065
  classDef ui fill:#e0f2fe,stroke:#0369a1,color:#0c2d48
  class Content data
  class Progress,Refresh logic
  class Home,Stats,Charts,Tables ui
```

| Boundary | Proposed path | Responsibility |
| --- | --- | --- |
| Dashboard | `src/pages/index.astro` | Read the workbook once at build time; render metrics, up to five recent solves sorted by date descending then title, navigation, and empty guidance. |
| Progress | `src/lib/progress.ts`, `src/lib/date.ts` | Derive XP, level, streaks, cumulative solves and platform totals using the content-core contract. |
| Streak refresh | `src/components/dashboard/streak.ts` | Recompute current streak on page load using S?o Paulo calendar dates; preserve build-time fallback without JavaScript. |
| Charts | `src/components/dashboard/ProgressCharts.tsx` | Render cumulative line and horizontal platform bars from derived data. Use Recharts through shadcn chart conventions; expose labeled expandable HTML data tables and meaningful empty states. |
| Tests | `tests/progress.test.ts`, `tests/e2e/dashboard.spec.ts` | Verify derived values and rendered interaction against empty and populated builds. |

## Decisions and visual direction

The dashboard leads with level and XP, followed by solved count, current and longest streaks, supported platform count, charts and recent solves. The XP card borrows bold sign scale from the local `inspirations/vibes/images.jfif`; chart and table hierarchy follow the dashboard reference in `inspirations/ai-references/README.md`. The Tokyo Night palette, semantic states and responsive layout are defined in the design guide. At narrow widths cards stack, charts remain readable and tables scroll only within their own region. The dashboard retains a server-rendered usable fallback when JavaScript is unavailable; chart tables do not depend on canvas or JS.

## Application-wide impact and delivery

The dashboard owns `/`; browsing owns the catalog route. Chart data uses the shared progress contract and does not independently calculate totals. Add the chart dependency and maintain the existing Starlight theme switcher. Test first: empty metrics and recents, populated progress and links, refresh at date boundaries, then chart tables and browser accessibility. Run the commands in the test specification and the frontend passes in [frontend workflow](../../frontend-workflow.md). Paper designs and both plans require approval before implementation.
