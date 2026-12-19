# Workbook Night Shift design brief

Revision 1. Visual follow-up to [Workbook V2](https://github.com/DuduRPP/WorkbookV2/pull/6) at 51ef181 and a proposed update to the [shared design guide](../../design-system.md). Review the Night Shift page in [Paper](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79/Pa2) together with this brief and the [test plan](test-spec.md).

```mermaid
flowchart LR
  Data[(Workbook content and progress)] --> Pages[Astro and Starlight pages]
  Pages --> Views[Dashboard, catalog and problem detail]
  Views --> Tokens[Shared theme and typography]
  Views --> Charts[Existing charts and native data tables]
  Views --> Grid[Decorative XP grid]
```

- Use Chakra Petch 700 for display headings, Geist for reading, and Geist Mono for code and numeric labels. Preserve the existing text hierarchy and supported themes.
- Dark uses #0D0D16 canvas, #19182A surfaces, #393354 borders, #F4F0FF text, #B8B2CE muted text, #70F4F3 XP, #AC96FF secondary, and #FF88BC streaks. Light uses #F4F2FA canvas, white surfaces, #CEC5E2 borders, #201833 text, #57506D muted text, #006770 XP, #5530AA secondary, and #9B275C streaks.
- The dashboard leads with the training log and ten XP segments. The streak and totals sit beside XP on desktop and below it on mobile. The cumulative line and platform bars retain their data disclosures. Recent solves remain full-width.
- Keep the desktop catalog filter row and use a semantic table for comparison. Use compact result cards on mobile, with the filters collapsed initially. Keep the Starlight navigation aids. Paper counts, dates and charts are sample data.
- Problem detail prioritizes the explanation, language tabs, filename and copy control. Platforms and lists use the same card family on their own routes, shown together in Paper for comparison.
- Install [Magic UI Grid Pattern](https://magicui.design/r/grid-pattern.json) through the existing shadcn registry. Use it in the XP panel as decorative SVG without hydration. Keep any activation effect brief and honor reduced motion. Preserve the XP rules, data, routes and authoring workflow.

| Reference under `inspirations/` | Design decision |
| --- | --- |
| `vibes/360_F_303254286_X3tXqqmRHAJnrdYfala1YLvuWkunvgII.jpg` | Cyan and pink accents reflect the street lighting against the dark background. |
| `ai-references/minimal-bookmark-list.webp` | Short metadata lines and consistent alignment keep catalog results easy to scan. |
| `ai-references/nuxt-code-reference.webp` | Keep the filename and copy control next to each code block. |

Discord's archived landing capture informed the dark indigo panels. UI/UX Pro Max suggested Chakra Petch for gaming display typography.
