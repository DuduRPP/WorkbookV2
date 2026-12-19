# Workbook design guide

Night Shift revision 1 was approved in the feature chat with the plans at `e993fbe`. The [Paper designs](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79/Pa2) cover desktop and mobile in both themes. The [Paper design system](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79/Pa3) contains the icon, token swatches, component examples, effects, and shipped screen captures. See the [design brief](features/night-shift/architecture.md) and [verification plan](features/night-shift/test-spec.md) for screen-specific decisions.

## References

| Reference under `inspirations/` | Design decision |
| --- | --- |
| `vibes/360_F_303254286_X3tXqqmRHAJnrdYfala1YLvuWkunvgII.jpg` | Dark indigo panels with cyan and pink accents from the neon reflections. |
| `vibes/images.jfif` | Bold XP numerals and a high-contrast browse action. |
| `ai-references/minimal-bookmark-list.webp` | Compact catalog rows with quiet source IDs and aligned metadata. |
| `ai-references/nuxt-code-reference.webp` | Code panels keep the filename and copy control together. |
| `ai-references/localcan-docs.webp` | A constrained reading column and consistent sidebar navigation. |

## Color

The [stylesheet](../src/styles/global.css) defines the semantic tokens and maps them to Starlight. The site supports light, dark, and system themes. In Paper, the paired tokens use `--wb-dark-*` and `--wb-light-*`.

| Role | CSS token | Dark | Light |
| --- | --- | --- | --- |
| Canvas | `--wb-bg` | `#0D0D16` | `#F4F2FA` |
| Panel | `--wb-surface` | `#19182A` | `#FFFFFF` |
| Border | `--wb-border` | `#393354` | `#CEC5E2` |
| Control border | `--wb-outline` | `#8B7FA9` | `#867899` |
| Text | `--wb-text` | `#F4F0FF` | `#201833` |
| Muted text | `--wb-muted` | `#B8B2CE` | `#57506D` |
| Link and focus | `--wb-accent` | `#AC96FF` | `#5530AA` |
| XP | `--wb-xp` | `#70F4F3` | `#006770` |
| On XP | `--wb-on-xp` | `#0D0D16` | `#FFFFFF` |
| Streak | `--wb-streak` | `#FF88BC` | `#9B275C` |
| Grid | `--wb-grid` | `#74668D` | `#9D8CB8` |
| Easy | `--wb-easy` | `#70F4F3` | `#006770` |
| Medium | `--wb-medium` | `#FFCF88` | `#795200` |
| Hard | `--wb-hard` | `#FF88BC` | `#9B275C` |

## Typography

| Role | Family | Web implementation |
| --- | --- | --- |
| Display | Chakra Petch 700 | Page titles scale from 32 to 52 px. Dashboard level numerals reach 64 px on desktop. Card headings use 22 px. |
| Body and controls | Geist Variable | Body defaults to 16 px. Catalog fields, the XP action, and desktop table values use 14 px. |
| Code and data | Geist Mono Variable | Metric labels, source IDs, and dates use 12–13 px. Starlight sets the code font size. |

The [Workbook icon](../public/favicon.svg) uses the dark panel, XP, accent, and streak colors. Its open book and highlighted square appear in the browser tab and README.

## Components

| Component | Appearance and behavior |
| --- | --- |
| Training log | XP and streak cards sit above the charts. The XP card includes the remaining XP and a 44 px browse action. |
| Charts and recent solves | A violet stepped area chart shows cumulative solves with calendar spacing and a zero baseline. Platform bars alternate cyan and violet. Each chart has a native data disclosure. Recent solves use full-width rows. |
| Catalog | A live count, search, and one desktop filter row. Mobile shows search and a native filter disclosure. Results stack into cards with difficulty labels and dates. |
| Difficulty badges | 12 px bold labels, a 5 px radius, and a semantic color with a subtle fill. Labels stay visible in both themes. |
| Solutions | Approach and code sit in separate panels. The solution panel has keyboard-accessible tabs, a filename, and copy. Long lines wrap visually. With JavaScript disabled, all solutions stay readable. |
| Discovery cards | Platforms and lists share the 12 px panel radius and monospace counts. Linked cards highlight their borders on hover. |

## Effects

- The native XP meter uses ten 10 px-high segments, separated by 4 px gaps.
- [Magic UI Grid Pattern](../src/components/ui/grid-pattern.tsx) uses 16 px cells, 42% opacity, and a diagonal fade. Its SVG is rendered at build time and hidden from assistive technology.
- The streak card uses a pre-rendered [Magic UI Globe](https://magicui.design/docs/components/globe) illustration with COBE’s map. The [PNG](../src/assets/streak-globe.png) displays without JavaScript or WebGL.
- The focus ring uses the accent color with a 2 px outline and a 2 px offset. The XP grid and chart marks are static. The app respects reduced-motion preferences.
