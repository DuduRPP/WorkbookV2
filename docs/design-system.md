# Workbook design guide

Night Shift revision 1 was approved in the feature chat with the plans at `e993fbe`. The [Paper designs](https://app.paper.design/file/01M98QFKC8PCJRQZEJ6E79JK79/Pa2) cover desktop and mobile in both themes. See the [design brief](features/night-shift/architecture.md) and [verification plan](features/night-shift/test-spec.md) for screen-specific decisions.

## References

| Reference under `inspirations/` | Design decision |
| --- | --- |
| `vibes/360_F_303254286_X3tXqqmRHAJnrdYfala1YLvuWkunvgII.jpg` | Dark indigo panels with cyan and pink accents from the neon reflections. |
| `vibes/images.jfif` | Bold XP numerals and a high-contrast browse action. |
| `ai-references/minimal-bookmark-list.webp` | Compact catalog rows with quiet source IDs and aligned metadata. |
| `ai-references/nuxt-code-reference.webp` | Code panels keep the filename and copy control together. |
| `ai-references/localcan-docs.webp` | A constrained reading column and consistent sidebar navigation. |

## Tokens

The [stylesheet](../src/styles/global.css) defines the Workbook colors and maps them to Starlight. The theme selector supports light, dark, and system. Headings and XP figures use self-hosted Chakra Petch 700. Geist is the reading face. Geist Mono is for code, IDs, and compact numeric labels.

| Token | Dark | Light |
| --- | --- | --- |
| Canvas | `#0D0D16` | `#F4F2FA` |
| Panel | `#19182A` | `#FFFFFF` |
| Border | `#393354` | `#CEC5E2` |
| Control border | `#8B7FA9` | `#867899` |
| Text | `#F4F0FF` | `#201833` |
| Muted text | `#B8B2CE` | `#57506D` |
| XP and Easy | `#70F4F3` | `#006770` |
| Links and focus | `#AC96FF` | `#5530AA` |
| Streak and Hard | `#FF88BC` | `#9B275C` |
| Medium | `#FFCF88` | `#795200` |

## Components

- The training log puts XP and the streak above the charts. The native progress element has ten visible segments and a text label for the XP remaining. The Magic UI grid is decorative SVG rendered at build time.
- Each chart has a data disclosure that works without JavaScript. The platform bars give the count alongside each label. Recent solves use full-width rows.
- The catalog keeps the live count above search. Desktop shows a filter row and comparison table. Mobile keeps search visible and puts the other filters in a native disclosure.
- Problem pages put the approach and solutions in separate panels. The Starlight code block includes the file name and copy control. Long lines wrap to fit the viewport, and the copy control preserves the original code. Without JavaScript, every solution panel remains readable.
- Platforms and lists share the same card borders, type, and count treatment. Focus uses a visible outline in both themes. The XP grid and charts have no activation animation.
